// backend/routes/couponRoutes.js
const express = require("express");
const router = express.Router();
const Coupon = require("../models/Coupon");
const mongoose = require("mongoose");
const { verifyToken } = require("../middleware/auth");
const { validateCoupon } = require("../middleware/validation");

// ==========================================
// @route   POST /api/coupons
// @desc    Inject a new coupon node into the aggregator ecosystem
// ==========================================
router.post("/", verifyToken, validateCoupon, async (req, res, next) => {
  try {
    const {
      title,
      description,
      code,
      discountPercentage,
      category,
      storeName,
      expiryDate,
      maxClaims,
    } = req.body;

    const existingCoupon = await Coupon.findOne({ code: code.trim() });
    if (existingCoupon) {
      return res.status(400).json({
        message: "A coupon node with this code string already exists!",
      });
    }

    const newCoupon = new Coupon({
      title: title.trim(),
      description: description.trim(),
      code: code.trim(),
      discountPercentage: Number(discountPercentage),
      category: category.trim(),
      storeName: storeName.trim(),
      expiryDate: new Date(expiryDate),
      maxClaims: Number(maxClaims),
      claimedCount: 0,
      isActive: true,
      claimedByUsers: [],
      createdBy: req.user.id, // Save the creator ID
    });

    const savedCoupon = await newCoupon.save();

    // Cache invalidation: wipe all-coupons cache
    const redisClient = req.app.get("redisClient");
    if (redisClient) {
      try {
        await redisClient.del("coupons:all");
      } catch (err) {
        console.warn("⚠️ Redis cache invalidation error:", err.message);
      }
    }

    res.status(201).json(savedCoupon);
  } catch (error) {
    next(error);
  }
});

// ==========================================
// @route   PUT /api/coupons/:id
// @desc    Modify details of an existing coupon card
// ==========================================
router.put("/:id", verifyToken, validateCoupon, async (req, res, next) => {
  try {
    const {
      title,
      description,
      code,
      discountPercentage,
      category,
      storeName,
      expiryDate,
      maxClaims,
    } = req.body;

    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon card not found" });
    }

    // Authorization Check: Must be creator OR admin
    if (coupon.createdBy && coupon.createdBy.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        message: "Forbidden. You are not authorized to edit this coupon.",
      });
    }

    // Verify duplicate code check (excluding the current coupon being updated)
    const duplicateCode = await Coupon.findOne({
      code: code.trim(),
      _id: { $ne: req.params.id },
    });
    if (duplicateCode) {
      return res.status(400).json({
        message: "Another active coupon already uses this code string!",
      });
    }

    // Modify coupon details
    coupon.title = title.trim();
    coupon.description = description.trim();
    coupon.code = code.trim();
    coupon.discountPercentage = Number(discountPercentage);
    coupon.category = category.trim();
    coupon.storeName = storeName.trim();
    coupon.expiryDate = new Date(expiryDate);
    coupon.maxClaims = Number(maxClaims);

    // Re-evaluate active state dynamically based on new max claims or expiry
    if (coupon.claimedCount < coupon.maxClaims && coupon.expiryDate > new Date()) {
      coupon.isActive = true;
    } else {
      coupon.isActive = false;
    }

    const updatedCoupon = await coupon.save();

    // Cache invalidation: wipe all-coupons cache
    const redisClient = req.app.get("redisClient");
    if (redisClient) {
      try {
        await redisClient.del("coupons:all");
      } catch (err) {
        console.warn("⚠️ Redis cache invalidation error:", err.message);
      }
    }

    res.status(200).json(updatedCoupon);
  } catch (error) {
    next(error);
  }
});

// ==========================================
// @route   GET /api/coupons
// @desc    Fetch active, unexpired coupons unclaimed by this specific user (using Redis)
// ==========================================
router.get("/", verifyToken, async (req, res, next) => {
  try {
    const { category, userId } = req.query;

    const redisClient = req.app.get("redisClient");
    let coupons = [];
    let cacheHit = false;

    // Try reading base active coupons from Redis cache
    if (redisClient) {
      try {
        const cachedData = await redisClient.get("coupons:all");
        if (cachedData) {
          coupons = JSON.parse(cachedData);
          cacheHit = true;
          console.log("⚡ Cache HIT for coupons:all");
        }
      } catch (err) {
        console.warn("⚠️ Redis read error, bypassing cache:", err.message);
      }
    }

    // If cache miss, fetch base active list from MongoDB and cache it
    if (!cacheHit) {
      console.log("🐢 Cache MISS, querying MongoDB...");
      coupons = await Coupon.find({
        isActive: true,
        expiryDate: { $gt: new Date() },
      }).sort({ discountPercentage: -1 });

      if (redisClient) {
        try {
          // Cache active coupons with 5 minutes (300 seconds) expiration TTL
          await redisClient.setEx("coupons:all", 300, JSON.stringify(coupons));
        } catch (err) {
          console.warn("⚠️ Redis write error:", err.message);
        }
      }
    }

    // Apply category and claim filters in-memory on the loaded dataset
    let filteredCoupons = coupons;

    // Filter out coupons claimed by the specified user
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      filteredCoupons = filteredCoupons.filter((c) => {
        const claimers = c.claimedByUsers || [];
        return !claimers.some((id) => id.toString() === userId.toString());
      });
    }

    // Filter by category if requested
    if (category) {
      filteredCoupons = filteredCoupons.filter(
        (c) => c.category?.toLowerCase() === category.toLowerCase()
      );
    }

    // Cryptographic/Security Masking: Hide the code field until claimed
    const maskedCoupons = filteredCoupons.map((coupon) => {
      const obj = typeof coupon.toObject === "function" ? coupon.toObject() : { ...coupon };
      obj.code = "🔒 HIDDEN UNTIL CLAIMED";
      return obj;
    });

    res.status(200).json(maskedCoupons);
  } catch (error) {
    next(error);
  }
});

// ==========================================
// @route   PATCH /api/coupons/:id/claim
// @desc    Atomically claim coupon, log user index, and reveal hidden code vector
// ==========================================
router.patch("/:id/claim", verifyToken, async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res
        .status(400)
        .json({ message: "A valid user identification format is required." });
    }

    // Safety check: ensure user claiming is the same as the authenticated user
    if (req.user.id !== userId) {
      return res
        .status(403)
        .json({ message: "Forbidden. Cannot claim coupon for another user." });
    }

    const targetUserId = new mongoose.Types.ObjectId(userId);

    // Atomic claim validation transaction logic (Includes user claim check inside update filter!)
    const updatedCoupon = await Coupon.findOneAndUpdate(
      {
        _id: req.params.id,
        isActive: true,
        expiryDate: { $gt: new Date() },
        claimedByUsers: { $ne: targetUserId }, // ⚡ CONCURRENCY SAFE: User cannot claim twice
        $expr: { $lt: ["$claimedCount", "$maxClaims"] },
      },
      {
        $inc: { claimedCount: 1 },
        $push: { claimedByUsers: targetUserId },
      },
      { new: true }
    );

    if (!updatedCoupon) {
      // Check if user already claimed it to provide a helpful response
      const alreadyClaimed = await Coupon.findOne({
        _id: req.params.id,
        claimedByUsers: targetUserId,
      });

      if (alreadyClaimed) {
        return res.status(400).json({
          message: "You have already claimed this coupon code.",
        });
      }

      return res
        .status(400)
        .json({ message: "Deal expired, fully claimed, or unavailable!" });
    }

    // If max claims reached, deactivate the coupon
    if (updatedCoupon.claimedCount >= updatedCoupon.maxClaims) {
      updatedCoupon.isActive = false;
      await updatedCoupon.save();
    }

    // Invalidate Cache since the claim list / claimedCount changed
    const redisClient = req.app.get("redisClient");
    if (redisClient) {
      try {
        await redisClient.del("coupons:all");
      } catch (err) {
        console.warn("⚠️ Redis invalidation failure:", err.message);
      }
    }

    res.status(200).json({
      message: "Coupon claimed successfully!",
      revealedCode: updatedCoupon.code,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
