const normalizeOrigin = (value) => {
  try {
    return new URL(String(value || "").trim()).origin;
  } catch (_) {
    return "";
  }
};

const parseOriginList = (value) =>
  String(value || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

const getTrustedOrigins = () =>
  new Set([
    ...parseOriginList(process.env.CLIENT_URL),
    ...parseOriginList(process.env.TRUSTED_ORIGINS),
    ...parseOriginList(process.env.SWAGGER_SERVER_URL),
  ]);

const corsOptions = {
  credentials: true,
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    return callback(null, getTrustedOrigins().has(normalizeOrigin(origin)));
  },
};

module.exports = { corsOptions, getTrustedOrigins, normalizeOrigin, parseOriginList };
