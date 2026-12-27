const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const jwt = require("jsonwebtoken");
const { start, stop, call, randomPassword } = require("./helpers");
const adminRouter = require("../routes/adminRoutes");
const Admin = require("../models/Admin");
const Setting = require("../models/Setting");
const User = require("../models/User");
const { setAdminPassword } = require("../utils/setAdminPassword");

const EMAIL = "admin@example.com";
const password = randomPassword();
let admin;
let user;
let userToken;

// Read from the router itself, so a new admin route is tested automatically.
const routes = adminRouter.stack
  .filter((layer) => layer.route)
  .flatMap(({ route }) =>
    Object.keys(route.methods).map((method) => ({ method: method.toUpperCase(), path: route.path }))
  );
const guarded = routes.filter((route) => route.path !== "/login");
const url = (route) => `/api/admin${route.path.replace(":id", user._id)}`;
const sign = (payload, options) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h", ...options });

before(async () => {
  await start();
  await setAdminPassword(EMAIL, password);
  admin = await Admin.findOne({ email: EMAIL });
  const signup = await call("POST", "/api/auth/signup", {
    body: { fullname: "Test User", email: "user@example.com", password: randomPassword() },
  });
  userToken = signup.data.token;
  user = await User.findOne({ email: "user@example.com" });
});
after(stop);

test("only the login route is public", () => {
  assert.equal(guarded.length, 10);
  assert.deepEqual(routes.filter((route) => route.path === "/login").length, 1);
});

test("every admin route refuses everyone who is not an admin", async (t) => {
  const callers = {
    "no token": [undefined, 401],
    "a broken token": ["not-a-token", 401],
    "a normal user": [userToken, 403],
    "a user id that claims to be admin": [sign({ id: user._id, role: "admin" }), 401],
    "a token signed with another secret": [
      jwt.sign({ id: admin._id, role: "admin" }, "another-secret"), 401,
    ],
    "an unsigned token": [
      jwt.sign({ id: admin._id, role: "admin" }, "", { algorithm: "none" }), 401,
    ],
    "an expired admin token": [sign({ id: admin._id, role: "admin" }, { expiresIn: -10 }), 401],
  };

  for (const route of guarded) {
    for (const [name, [token, expected]] of Object.entries(callers)) {
      await t.test(`${route.method} ${route.path}: ${name}`, async () => {
        const body = { status: "suspended", allowSignups: false };
        const res = await call(route.method, url(route), {
          token,
          body: route.method === "GET" ? undefined : body,
        });
        assert.equal(res.status, expected);
        assert.deepEqual(Object.keys(res.data), ["message"]);
      });
    }
  }

  const same = await User.findById(user._id);
  assert.equal(same.status, "active", "the refused requests changed nothing");
  assert.equal(await Setting.countDocuments(), 0);
});

test("an admin can log in and read every page", async () => {
  const login = await call("POST", "/api/admin/login", { body: { email: EMAIL, password } });
  assert.equal(login.status, 200);
  for (const route of guarded.filter(({ method }) => method === "GET")) {
    assert.equal((await call("GET", url(route), { token: login.data.token })).status, 200, route.path);
  }
});

test("an admin token does not open user pages", async () => {
  const token = sign({ id: admin._id, role: "admin" });
  assert.equal((await call("GET", "/api/users/me", { token })).status, 403);
});

test("changing the admin password ends older sessions", async () => {
  const newPassword = randomPassword();
  const old = sign({ id: admin._id, role: "admin", iat: Math.floor(Date.now() / 1000) - 60 });
  assert.equal((await call("GET", "/api/admin/users", { token: old })).status, 401);

  // Pretend the password was set an hour ago, so this session is valid first.
  await Admin.updateOne({ _id: admin._id }, { passwordChangedAt: new Date(Date.now() - 3600e3) });
  assert.equal((await call("GET", "/api/admin/users", { token: old })).status, 200);

  const changed = await call("PUT", "/api/admin/password", {
    token: old,
    body: { currentPassword: password, newPassword },
  });
  assert.equal(changed.status, 200);
  assert.equal((await call("GET", "/api/admin/users", { token: old })).status, 401);
  assert.equal((await call("GET", "/api/admin/users", { token: changed.data.token })).status, 200);

  const oldLogin = await call("POST", "/api/admin/login", { body: { email: EMAIL, password } });
  assert.equal(oldLogin.status, 401);
});

test("there is no default admin or default password", async () => {
  await assert.rejects(() => setAdminPassword("new@example.com", ""), /12 characters/);
  await assert.rejects(() => setAdminPassword("new@example.com", undefined), /12 characters/);
  await assert.rejects(() => setAdminPassword("new@example.com", "short"), /12 characters/);
  assert.equal(await Admin.countDocuments(), 1, "a refused password creates no account");

  const script = fs.readFileSync(path.join(__dirname, "../scripts/createAdmin.js"), "utf8");
  assert.doesNotMatch(script, /process\.env\.ADMIN|process\.argv/);
});

test("old admins saved with a plain text password cannot log in", async () => {
  const plain = randomPassword();
  await Admin.create({ email: "old@example.com", password: plain });
  const res = await call("POST", "/api/admin/login", { body: { email: "old@example.com", password: plain } });
  assert.equal(res.status, 401);
});
