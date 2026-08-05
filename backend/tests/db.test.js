const test = require("node:test");
const assert = require("node:assert/strict");

const connectDB = require("../config/db");

test("connectDB fails before startup when MONGO_URI is missing", async () => {
  const original = process.env.MONGO_URI;
  delete process.env.MONGO_URI;

  try {
    await assert.rejects(connectDB(), /MONGO_URI is not configured/);
  } finally {
    if (original === undefined) delete process.env.MONGO_URI;
    else process.env.MONGO_URI = original;
  }
});
