const test = require("node:test");
const assert = require("node:assert/strict");

const trustedOriginMid = require("../middlewares/trustedOriginMid");

const makeRequest = ({ method = "POST", origin, fetchSite, host = "api.example.com" } = {}) => {
  const headers = {
    host,
    ...(origin ? { origin } : {}),
    ...(fetchSite ? { "sec-fetch-site": fetchSite } : {}),
  };
  return {
    method,
    headers,
    protocol: "https",
    get(name) {
      return headers[String(name).toLowerCase()];
    },
  };
};

const runMiddleware = (req) => {
  let nextCalled = false;
  let statusCode = 200;
  let body;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(value) {
      body = value;
      return this;
    },
  };

  trustedOriginMid(req, res, () => {
    nextCalled = true;
  });
  return { nextCalled, statusCode, body };
};

test("allows configured frontend origin for state-changing requests", () => {
  const original = process.env.CLIENT_URL;
  process.env.CLIENT_URL = "https://shop.example.com";
  try {
    const result = runMiddleware(makeRequest({ origin: "https://shop.example.com" }));
    assert.equal(result.nextCalled, true);
  } finally {
    if (original === undefined) delete process.env.CLIENT_URL;
    else process.env.CLIENT_URL = original;
  }
});

test("rejects an untrusted browser origin", () => {
  const original = process.env.CLIENT_URL;
  process.env.CLIENT_URL = "https://shop.example.com";
  try {
    const result = runMiddleware(makeRequest({ origin: "https://attacker.example" }));
    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 403);
    assert.equal(result.body.success, false);
  } finally {
    if (original === undefined) delete process.env.CLIENT_URL;
    else process.env.CLIENT_URL = original;
  }
});

test("allows same-origin and safe-method requests", () => {
  assert.equal(
    runMiddleware(makeRequest({ origin: "https://api.example.com" })).nextCalled,
    true
  );
  assert.equal(
    runMiddleware(makeRequest({ method: "GET", origin: "https://attacker.example" })).nextCalled,
    true
  );
});

test("rejects a cross-site browser request without an Origin header", () => {
  const result = runMiddleware(makeRequest({ fetchSite: "cross-site" }));
  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
});
