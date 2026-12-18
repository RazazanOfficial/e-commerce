//? 🔵 Environment Configuration
require("dotenv").config();

//? 🔵 Required Modules
const express = require("express");
const cors = require("cors");
const path = require("path");
const router = require("./routers");
const connectDB = require("./config/db");
const cookieParser = require("cookie-parser");
const sanitizeMid = require("./middlewares/sanitizeMid");
const { apiLimiter } = require("./middlewares/rateLimitMid");
const errorHandler = require("./middlewares/errorHandlerMid");
const loggerMiddleware = require("./middlewares/loggerMid");
const {
  swaggerUi,
  swaggerSpec,
  swaggerUiOptions,
} = require("./config/swagger");
const {
  ensureDefaultCurrencyCatalogs,
} = require("./utils/currencyCatalogDefaults");
const { corsOptions } = require("./config/corsOptions");
const trustedOriginMid = require("./middlewares/trustedOriginMid");
const {
  runAuthOtpMaintenance,
  startAuthOtpCleanupInterval,
} = require("./utils/authOtpMaintenance");

//* 🟢 Express App
const app = express();

//* 🟢 Global Middlewares
app.use(loggerMiddleware);
app.use(cors(corsOptions));

//* 🟢 Static Files
if (String(process.env.SERVE_LOCAL_UPLOADS || "").toLowerCase() === "true") {
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));
}

//* 🟢 Request Pipeline
app.use(express.json({ limit: process.env.JSON_BODY_LIMIT || "1mb" }));
app.use(
  express.urlencoded({
    extended: true,
    limit: process.env.FORM_BODY_LIMIT || "1mb",
  }),
);
app.use(sanitizeMid);
app.use(cookieParser());
app.use(trustedOriginMid);

//* 🟢 Swagger Documentation
app.get("/api-docs.json", (req, res) => res.json(swaggerSpec));
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, swaggerUiOptions),
);

app.use("/api", apiLimiter, router);
app.use(errorHandler);

//* 🟢 Server Bootstrap
const PORT = process.env.PORT || 9999;
const HOST = process.env.HOST || undefined;

const startServer = async () => {
  try {
    const dbStatus = await connectDB();
    await ensureDefaultCurrencyCatalogs();

    const otpMaintenance = await runAuthOtpMaintenance();
    if (!otpMaintenance.success) {
      throw new Error(`Auth OTP maintenance failed: ${otpMaintenance.error}`);
    }
    startAuthOtpCleanupInterval();

    return app.listen(PORT, HOST, () => {
      console.table({
        "Server Status": "Running",
        Port: PORT.toString(),
        ...dbStatus,
      });
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exitCode = 1;
    return null;
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
