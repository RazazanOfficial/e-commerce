//? 🔵 Environment Flags
const isProd = process.env.NODE_ENV === "production";

const requestedSameSite = String(
  process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax")
).toLowerCase();
const sameSite = ["lax", "strict", "none"].includes(requestedSameSite)
  ? requestedSameSite
  : isProd
    ? "none"
    : "lax";

const secure =
  String(process.env.COOKIE_SECURE || "").toLowerCase() === "true" ||
  isProd ||
  sameSite === "none";

//* 🟢 Cookie Options
const cookieOptions = {
  httpOnly: true,
  secure,
  sameSite,
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const cookieClearOptions = {
  httpOnly: cookieOptions.httpOnly,
  secure: cookieOptions.secure,
  sameSite: cookieOptions.sameSite,
  path: cookieOptions.path,
};

//? 🔵 Export Config
module.exports = { cookieOptions, cookieClearOptions };
