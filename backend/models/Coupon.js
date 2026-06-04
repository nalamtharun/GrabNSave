// backend/models/Coupon.js
const mongoose = require("mongoose");

// backend/models/Coupon.js (Around line 14)

const CouponSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    code: { type: String, required: true },
    discountPercentage: { type: Number, required: true },
    category: { type: String, required: true },
    storeName: { type: String, required: true },
    maxClaims: { type: Number, required: true },
    claimedCount: { type: Number, default: 0 },

    // 👇 CHANGE THIS LINE FROM boolean TO Boolean
    isActive: { type: Boolean, default: true },

    expiryDate: { type: Date, required: true },
    claimedByUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

// Instructs MongoDB engine to automatically drop the document when expiryDate is reached
CouponSchema.index({ expiryDate: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Coupon", CouponSchema);
