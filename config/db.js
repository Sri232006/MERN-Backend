const mongoose = require("mongoose");

const connectDB = async () => {
  const primaryUrl = process.env.MONGO_URL;
  const fallbackUrl = process.env.MONGO_LOCAL_URL || "mongodb://127.0.0.1:27017/cms_db";

  let connected = false;

  // Try primary connection first (e.g., Atlas or configured URL)
  if (primaryUrl) {
    try {
      const conn = await mongoose.connect(primaryUrl, {
        serverSelectionTimeoutMS: 4000,
        socketTimeoutMS: 45000,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      connected = true;
    } catch (err) {
      console.warn(`Primary MongoDB connection failed (${err.message}). Trying fallback local database...`);
    }
  }

  // Fallback to local MongoDB if primary failed or was not provided
  if (!connected) {
    try {
      const conn = await mongoose.connect(fallbackUrl, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });
      console.log(`MongoDB Connected (Local Fallback): ${conn.connection.host}`);
      connected = true;
    } catch (fallbackErr) {
      console.error("MongoDB fallback connection failed:", fallbackErr.message);
      process.exit(1);
    }
  }

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected. Attempting to reconnect...");
  });

  mongoose.connection.on("reconnected", () => {
    console.log("MongoDB reconnected successfully.");
  });

  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err.message);
  });
};

module.exports = connectDB;
