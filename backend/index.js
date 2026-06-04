// backend/index.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const redis = require("redis");
require("dotenv").config();

const couponRoutes = require("./routes/couponRoutes");
const authRoutes = require("./routes/authRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/grab-n-save")
  .then(() => console.log("🍃 Connected to MongoDB Ecosystem flawlessly"))
  .catch((err) => console.error("❌ Database connection failure:", err));

// Redis Connection Setup with Resilience Fallback
let redisClient = null;
(async () => {
  try {
    const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
    redisClient = redis.createClient({ url: redisUrl });
    redisClient.on("error", (err) => {
      console.warn("⚠️ Redis client connection error:", err.message);
    });
    await redisClient.connect();
    console.log("🚀 Connected to Redis cache database successfully");
    app.set("redisClient", redisClient);
  } catch (error) {
    console.warn("⚠️ Failed to connect to Redis. Caching will be bypassed:", error.message);
  }
})();

// Mount API Routes
app.use("/api/auth", authRoutes);
app.use("/api/coupons", couponRoutes);

// Test Health Route
app.get("/api/health", (req, res) => {
  res.json({ status: "Grab N Save Server is running flawlessly" });
});

// Centralized Error Handling Middleware (must be registered after all routes)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server screaming live on port ${PORT}`);
});
