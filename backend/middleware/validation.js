// backend/middleware/validation.js

/**
 * Validates signup inputs
 */
const validateSignup = (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "Name is required." });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    return res.status(400).json({ message: "A valid email address is required." });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters long." });
  }

  next();
};

/**
 * Validates signin inputs
 */
const validateSignin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !email.trim()) {
    return res.status(400).json({ message: "Email is required." });
  }

  if (!password) {
    return res.status(400).json({ message: "Password is required." });
  }

  next();
};

/**
 * Validates coupon creation inputs
 */
const validateCoupon = (req, res, next) => {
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

  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Coupon title is required." });
  }

  if (!description || !description.trim()) {
    return res.status(400).json({ message: "Coupon description is required." });
  }

  if (!code || !code.trim()) {
    return res.status(400).json({ message: "Coupon promo code is required." });
  }

  const discount = Number(discountPercentage);
  if (isNaN(discount) || discount < 0 || discount > 100) {
    return res.status(400).json({ message: "Discount percentage must be between 0 and 100." });
  }

  if (!category || !category.trim()) {
    return res.status(400).json({ message: "Category is required." });
  }

  if (!storeName || !storeName.trim()) {
    return res.status(400).json({ message: "Store name is required." });
  }

  const expiry = new Date(expiryDate);
  if (isNaN(expiry.getTime()) || expiry <= new Date()) {
    return res.status(400).json({ message: "Expiry date must be a valid date in the future." });
  }

  const claims = Number(maxClaims);
  if (isNaN(claims) || claims <= 0 || !Number.isInteger(claims)) {
    return res.status(400).json({ message: "Max claims must be a positive integer greater than 0." });
  }

  next();
};

module.exports = {
  validateSignup,
  validateSignin,
  validateCoupon,
};
