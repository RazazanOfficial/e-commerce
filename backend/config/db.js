const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = String(process.env.MONGO_URI || "").trim();
  if (!mongoUri) {
    throw new Error("MONGO_URI is not configured");
  }

  await mongoose.connect(mongoUri);
  return { "Database Status": "Connected" };
};

module.exports = connectDB;
