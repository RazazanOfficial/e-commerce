const { getTrustedOrigins, normalizeOrigin } = require("../config/corsOptions");

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const requestOwnOrigin = (req) => {
  const forwardedProto = String(req.headers?.["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim();
  const protocol = forwardedProto || req.protocol || "http";
  const host = req.get?.("host") || req.headers?.host;
  return host ? normalizeOrigin(`${protocol}://${host}`) : "";
};

const isTrustedRequestOrigin = (req) => {
  const originHeader = req.get?.("origin") || req.headers?.origin;
  if (!originHeader) {
    return String(
      req.get?.("sec-fetch-site") || req.headers?.["sec-fetch-site"] || ""
    ).toLowerCase() !== "cross-site";
  }

  const origin = normalizeOrigin(originHeader);
  if (!origin) return false;

  const ownOrigin = requestOwnOrigin(req);
  return getTrustedOrigins().has(origin) || Boolean(ownOrigin && ownOrigin === origin);
};

const trustedOriginMid = (req, res, next) => {
  if (SAFE_METHODS.has(String(req.method || "GET").toUpperCase())) return next();
  if (isTrustedRequestOrigin(req)) return next();

  return res.status(403).json({
    data: null,
    success: false,
    error: true,
    message: "مبدأ درخواست مجاز نیست",
  });
};

module.exports = trustedOriginMid;
module.exports.isTrustedRequestOrigin = isTrustedRequestOrigin;
