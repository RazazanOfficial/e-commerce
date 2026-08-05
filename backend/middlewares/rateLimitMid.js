const rateLimit = require("express-rate-limit");

const positiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const message = {
  data: null,
  success: false,
  error: true,
  message: "تعداد درخواست‌های شما بیش از حد مجاز است. لطفاً بعداً دوباره تلاش کنید.",
};

const createLimiter = ({ windowMinutes, max }) => rateLimit({
  windowMs: windowMinutes * 60 * 1000,
  max,
  message,
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = createLimiter({
  windowMinutes: positiveInt(process.env.API_RATE_LIMIT_WINDOW_MINUTES, 15),
  max: positiveInt(process.env.API_RATE_LIMIT_MAX, 100),
});

const loginLimiter = createLimiter({
  windowMinutes: positiveInt(process.env.AUTH_RATE_LIMIT_WINDOW_MINUTES, 15),
  max: positiveInt(process.env.AUTH_LOGIN_RATE_LIMIT_MAX, 10),
});

const otpRequestLimiter = createLimiter({
  windowMinutes: positiveInt(process.env.AUTH_RATE_LIMIT_WINDOW_MINUTES, 15),
  max: positiveInt(process.env.AUTH_OTP_REQUEST_RATE_LIMIT_MAX, 5),
});

const otpVerifyLimiter = createLimiter({
  windowMinutes: positiveInt(process.env.AUTH_RATE_LIMIT_WINDOW_MINUTES, 15),
  max: positiveInt(process.env.AUTH_OTP_VERIFY_RATE_LIMIT_MAX, 10),
});

module.exports = { apiLimiter, loginLimiter, otpRequestLimiter, otpVerifyLimiter };
