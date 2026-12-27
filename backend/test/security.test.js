const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { start, stop, call, randomPassword } = require("./helpers");
const LoginAttempt = require("../models/LoginAttempt");

const email = "user@example.com";
const password = randomPassword();
const login = (options) =>
  call("POST", "/api/auth/login", { ...options, body: { email, password: "wrong", ...options?.body } });
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

before(async () => {
  await start();
  await call("POST", "/api/auth/signup", { body: { fullname: "Test User", email, password } });
});
beforeEach(() => LoginAttempt.deleteMany());
after(stop);

test("one account is limited even when the IP changes", async () => {
  for (let i = 0; i < 10; i += 1) assert.equal((await login({ ip: `10.1.0.${i}` })).status, 401);
  // Changing the letter case is still the same account.
  const res = await login({ ip: "10.1.0.99", body: { email: " USER@example.com " } });
  assert.equal(res.status, 429);
  assert.ok(Number(res.headers.get("retry-after")) > 0);
});

test("one IP is limited across many accounts", async () => {
  for (let i = 0; i < 30; i += 1) {
    assert.equal((await login({ body: { email: `a${i}@example.com` } })).status, 401);
  }
  assert.equal((await login({ body: { email: "last@example.com" } })).status, 429);
  assert.equal((await login({ ip: "10.9.9.9", body: { password } })).status, 200);
});

test("parallel guesses do not slip through", async () => {
  const results = await Promise.all(
    Array.from({ length: 25 }, (_, i) => login({ ip: `10.2.0.${i}` }))
  );
  assert.equal(results.filter((res) => res.status === 401).length, 10);
  assert.equal(results.filter((res) => res.status === 429).length, 15);
});

test("correct logins are not counted", async () => {
  for (let i = 0; i < 15; i += 1) {
    assert.equal((await login({ body: { password } })).status, 200);
    await settle();
  }
});

test("the limit ends after the window", async () => {
  for (let i = 0; i < 11; i += 1) await login();
  assert.equal((await login({ body: { password } })).status, 429);
  await LoginAttempt.updateMany({}, { resetAt: new Date(Date.now() - 1000) });
  assert.equal((await login({ body: { password } })).status, 200);
});

test("counters hold no email or IP", async () => {
  await login();
  const saved = JSON.stringify(await LoginAttempt.find().lean());
  assert.doesNotMatch(saved, /example\.com|10\.0\.0\.1/);
});

test("the admin login has its own limit", async () => {
  const body = { email: "admin@example.com", password: "wrong" };
  for (let i = 0; i < 10; i += 1) {
    assert.equal((await call("POST", "/api/admin/login", { body, ip: `10.3.0.${i}` })).status, 401);
  }
  assert.equal((await call("POST", "/api/admin/login", { body })).status, 429);
});

test("signup and password change both need 8 characters", async () => {
  const signup = (secret, name) =>
    call("POST", "/api/auth/signup", {
      body: { fullname: "Test User", email: `${name}@example.com`, password: secret },
    });
  assert.equal((await signup("1234567", "seven")).status, 400);
  const created = await signup("12345678", "eight");
  assert.equal(created.status, 201);

  const change = (newPassword) =>
    call("PUT", "/api/users/password", {
      token: created.data.token,
      body: { currentPassword: "12345678", newPassword },
    });
  assert.equal((await change("abcdefg")).status, 400);
  assert.equal((await change("abcdefgh")).status, 200);
});

test("security headers and CORS", async () => {
  const allowed = "https://finance-flow-dusky-eta.vercel.app";
  const res = await call("GET", "/", { headers: { Origin: allowed } });
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.ok(res.headers.get("strict-transport-security"));
  assert.ok(res.headers.get("content-security-policy"));
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("access-control-allow-origin"), allowed);

  const other = await call("GET", "/", { headers: { Origin: "https://evil.example" } });
  assert.equal(other.headers.get("access-control-allow-origin"), null);
});
