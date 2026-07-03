//? 🔵 Required Modules
const mongoose = require("mongoose");
const AuthOtpModel = require("../models/authOtpModel");

const AUTH_OTP_TTL_INDEX_NAME = "auth_otp_expires_at_ttl";

const getAuthOtpCleanupIntervalMs = () => {
  const seconds = Number.parseInt(process.env.AUTH_OTP_CLEANUP_INTERVAL_SECONDS || "60", 10);
  return Number.isFinite(seconds) && seconds >= 30 ? seconds * 1000 : 60 * 1000;
};

const isExpiresAtIndex = (index) => {
  const key = index?.key || {};
  const keys = Object.keys(key);
  return keys.length === 1 && key.expiresAt === 1;
};

//* 🟢 Ensure Auth OTP TTL Index
const ensureAuthOtpTtlIndex = async () => {
  if (mongoose.connection.readyState !== 1) return { ensured: false, reason: "database_not_connected" };

  const collection = AuthOtpModel.collection;
  const indexes = await collection.indexes();

  for (const index of indexes) {
    if (!isExpiresAtIndex(index)) continue;

    const isValidTtlIndex = Number(index.expireAfterSeconds) === 0;
    const isExpectedName = index.name === AUTH_OTP_TTL_INDEX_NAME;

    if (!isValidTtlIndex || !isExpectedName) {
      await collection.dropIndex(index.name);
    }
  }

  await collection.createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0, name: AUTH_OTP_TTL_INDEX_NAME, background: true }
  );

  return { ensured: true, indexName: AUTH_OTP_TTL_INDEX_NAME };
};

//* 🟢 Purge Already Expired OTP Records
const purgeExpiredAuthOtps = async () => {
  if (mongoose.connection.readyState !== 1) return { deletedCount: 0, reason: "database_not_connected" };

  const result = await AuthOtpModel.deleteMany({ expiresAt: { $lte: new Date() } });
  return { deletedCount: result.deletedCount || 0 };
};


//* 🟢 Safety Cleanup Interval
const startAuthOtpCleanupInterval = () => {
  const interval = setInterval(async () => {
    try {
      await purgeExpiredAuthOtps();
    } catch (error) {
      console.error("[AuthOtpMaintenance] scheduled purge failed:", error);
    }
  }, getAuthOtpCleanupIntervalMs());

  if (typeof interval.unref === "function") interval.unref();
  return interval;
};

//* 🟢 Auth OTP Maintenance Bootstrap
const runAuthOtpMaintenance = async () => {
  try {
    const ttl = await ensureAuthOtpTtlIndex();
    const purge = await purgeExpiredAuthOtps();

    console.info("[AuthOtpMaintenance]", {
      ttlIndex: ttl,
      expiredRecords: purge,
    });

    return { success: true, ttl, purge };
  } catch (error) {
    console.error("[AuthOtpMaintenance] failed:", error);
    return { success: false, error: error.message };
  }
};

//? 🔵 Export Utilities
module.exports = {
  AUTH_OTP_TTL_INDEX_NAME,
  ensureAuthOtpTtlIndex,
  purgeExpiredAuthOtps,
  runAuthOtpMaintenance,
  startAuthOtpCleanupInterval,
};
