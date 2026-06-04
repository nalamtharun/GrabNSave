// frontend/src/components/CouponForm.jsx
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { createCoupon } from "../services/api";
import { getCouponsAsync } from "../store/couponSlice";
import { motion } from "framer-motion";

function CouponForm({ onSuccess }) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    code: "",
    discountPercentage: "",
    category: "",
    storeName: "",
    expiryDate: "",
    maxClaims: "",
  });
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMsg) setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createCoupon(formData);
      dispatch(getCouponsAsync());
      setFormData({
        title: "",
        description: "",
        code: "",
        discountPercentage: "",
        category: "",
        storeName: "",
        expiryDate: "",
        maxClaims: "",
      });
      if (onSuccess) onSuccess();
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || "Failed to publish the coupon."
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={styles.formContainer}
    >
      {errorMsg && <p style={styles.errorText}>❌ {errorMsg}</p>}
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Deal Title</label>
          <input
            style={styles.input}
            type="text"
            name="title"
            placeholder="e.g. 50% OFF Electronics Sale"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Brand / Store Name</label>
          <input
            style={styles.input}
            type="text"
            name="storeName"
            placeholder="e.g. Amazon, Swiggy, Nike"
            value={formData.storeName}
            onChange={handleChange}
            required
          />
        </div>

        <div style={{ ...styles.inputGroup, gridColumn: "1 / -1" }}>
          <label style={styles.label}>Short Description</label>
          <input
            style={styles.input}
            type="text"
            name="description"
            placeholder="e.g. Valid on all category listings except refurbished items"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Promo Code String</label>
          <input
            style={styles.input}
            type="text"
            name="code"
            placeholder="e.g. AMZ50SALE"
            value={formData.code}
            onChange={handleChange}
            required
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Discount Percentage</label>
          <input
            style={styles.input}
            type="number"
            name="discountPercentage"
            placeholder="e.g. 25"
            value={formData.discountPercentage}
            onChange={handleChange}
            required
            min="1"
            max="100"
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Market Category</label>
          <select
            style={styles.select}
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
            <option value="Tech">Tech</option>
            <option value="Fashion">Fashion</option>
            <option value="Food">Food</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Expiry Date & Time</label>
          <input
            style={styles.input}
            type="datetime-local"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleChange}
            required
          />
        </div>

        <div style={{ ...styles.inputGroup, gridColumn: "1 / -1" }}>
          <label style={styles.label}>Maximum Claims Capacity</label>
          <input
            style={styles.input}
            type="number"
            name="maxClaims"
            placeholder="e.g. 100"
            value={formData.maxClaims}
            onChange={handleChange}
            required
            min="1"
          />
        </div>

        <motion.button
          whileHover={{
            scale: 1.01,
            boxShadow: "0 4px 15px rgba(0, 245, 212, 0.2)",
          }}
          whileTap={{ scale: 0.99 }}
          type="submit"
          style={styles.btn}
        >
          Publish Coupon Card
        </motion.button>
      </form>
    </motion.div>
  );
}

const styles = {
  formContainer: {
    width: "100%",
  },
  form: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1.25rem",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  label: {
    fontSize: "0.75rem",
    color: "#64748b",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  input: {
    background: "rgba(0, 0, 0, 0.25)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "10px",
    padding: "0.8rem 1rem",
    color: "#ffffff",
    fontSize: "0.9rem",
    outline: "none",
  },
  select: {
    background: "rgba(0, 0, 0, 0.25)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "10px",
    padding: "0.8rem 1rem",
    color: "#ffffff",
    fontSize: "0.9rem",
    outline: "none",
  },
  errorText: {
    color: "#ef4444",
    background: "rgba(239, 68, 68, 0.08)",
    padding: "0.6rem 1rem",
    borderRadius: "8px",
    fontSize: "0.85rem",
    margin: "0 0 1.25rem 0",
    border: "1px solid rgba(239, 68, 68, 0.15)",
  },
  btn: {
    gridColumn: "1 / -1",
    padding: "0.9rem",
    background: "linear-gradient(135deg, #00b4d8 0%, #00f5d4 100%)",
    color: "#0b0f19",
    border: "none",
    borderRadius: "10px",
    fontWeight: "800",
    cursor: "pointer",
    fontSize: "0.95rem",
    marginTop: "0.5rem",
    letterSpacing: "0.5px",
  },
};

export default CouponForm;
