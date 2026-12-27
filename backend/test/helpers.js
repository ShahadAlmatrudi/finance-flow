// Tests only ever talk to a throwaway MongoDB on this computer.
// They do not load .env, and they ignore MONGO_URI on purpose.
const crypto = require("crypto");
const mongoose = require("mongoose");

process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");
delete process.env.CORS_ORIGINS;

const port = Number(process.env.TEST_MONGO_PORT || 27018);
const uri = `mongodb://127.0.0.1:${port}/ff_test_${crypto.randomBytes(6).toString("hex")}`;

let server;
let base;

exports.start = async () => {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const app = require("../app");
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
};

exports.stop = async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
};

exports.call = async (method, path, { token, body, ip = "10.0.0.1", headers = {} } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Forwarded-For": ip,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, headers: res.headers, data: await res.json().catch(() => ({})) };
};

exports.randomPassword = () => crypto.randomBytes(12).toString("hex");
