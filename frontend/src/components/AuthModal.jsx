// frontend/src/components/AuthModal.jsx
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUserAsync, signupUserAsync } from "../store/authSlice";
import { motion } from "framer-motion";

function AuthModal() {
  const dispatch = useDispatch();
  const { error, loading } = useSelector((state) => state.auth);
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSignUp) {
      dispatch(signupUserAsync(formData));
    } else {
      dispatch(
        loginUserAsync({ email: formData.email, password: formData.password })
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={styles.box}
    >
      <h2 style={styles.title}>
        {isSignUp ? "🌌 Create New Account" : "Access Coupon Ecosystem"}
      </h2>

      {error && <p style={styles.errorAlert}>⚠️ {error}</p>}

      <form onSubmit={handleSubmit} style={styles.form}>
        {isSignUp && (
          <div style={styles.inputGroup}>
            <label style={styles.label}>Full Name</label>
            <input
              style={styles.input}
              type="text"
              name="name"
              placeholder="e.g. Suresh Kumar"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
        )}

        <div style={styles.inputGroup}>
          <label style={styles.label}>Email Address</label>
          <input
            style={styles.input}
            type="email"
            name="email"
            placeholder="e.g. name@domain.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Security Password</label>
          <div style={styles.passwordWrapper}>
            <input
              style={styles.passwordInput}
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              style={styles.eyeIcon}
              title={showPassword ? "Hide Password" : "Show Password"}
            >
              {showPassword ? "👁️" : "🔒"}
            </span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          style={styles.btn}
          disabled={loading}
        >
          {loading ? (
            <span style={styles.loaderText}>Processing Credentials...</span>
          ) : isSignUp ? (
            "Create Account"
          ) : (
            "Authenticate & Enter"
          )}
        </motion.button>
      </form>

      <div style={styles.subLinkContainer}>
        <p style={styles.plainText}>
          {isSignUp ? "Already registered?" : "New to the platform?"}
        </p>
        <p
          onClick={() => {
            setIsSignUp(!isSignUp);
            setFormData({ name: "", email: "", password: "" });
          }}
          style={styles.toggleText}
        >
          {isSignUp ? "Sign In Here" : "Create an Account (Sign Up)"}
        </p>
      </div>
    </motion.div>
  );
}

const styles = {
  box: {
    background: "rgba(17, 24, 39, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(20px)",
    borderRadius: "20px",
    padding: "2.5rem",
    maxWidth: "420px",
    width: "100%",
    margin: "2rem auto",
    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.35)",
  },
  title: {
    color: "#ffffff",
    fontSize: "1.3rem",
    marginBottom: "1.5rem",
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: "-0.5px",
  },
  form: { display: "flex", flexDirection: "column", gap: "1.25rem" },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  label: {
    fontSize: "0.7rem",
    color: "#64748b",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    textAlign: "left",
  },
  input: {
    background: "rgba(0, 0, 0, 0.25)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "10px",
    padding: "0.85rem 1rem",
    color: "#ffffff",
    fontSize: "0.9rem",
    outline: "none",
    width: "100%",
  },
  passwordWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    width: "100%",
  },
  passwordInput: {
    background: "rgba(0, 0, 0, 0.25)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "10px",
    padding: "0.85rem 2.8rem 0.85rem 1rem",
    color: "#ffffff",
    fontSize: "0.9rem",
    outline: "none",
    width: "100%",
  },
  eyeIcon: {
    position: "absolute",
    right: "12px",
    cursor: "pointer",
    fontSize: "1rem",
    userSelect: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  btn: {
    padding: "0.9rem",
    background: "linear-gradient(135deg, #00b4d8 0%, #00f5d4 100%)",
    border: "none",
    borderRadius: "10px",
    color: "#0b0f19",
    fontWeight: "800",
    fontSize: "0.95rem",
    cursor: "pointer",
    marginTop: "0.5rem",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  loaderText: {
    color: "#0b0f19",
    fontWeight: "800",
  },
  subLinkContainer: {
    marginTop: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.2rem",
    justifyContent: "center",
    alignItems: "center",
  },
  plainText: { color: "#64748b", fontSize: "0.85rem", margin: 0 },
  toggleText: {
    color: "#00f5d4",
    fontSize: "0.85rem",
    margin: 0,
    cursor: "pointer",
    fontWeight: "700",
    textDecoration: "none",
    borderBottom: "1px dashed #00f5d4",
    paddingBottom: "1px",
  },
  errorAlert: {
    color: "#ef4444",
    background: "rgba(239, 68, 68, 0.08)",
    padding: "0.6rem 1rem",
    borderRadius: "8px",
    fontSize: "0.85rem",
    margin: "0 0 1.25rem 0",
    border: "1px solid rgba(239, 68, 68, 0.15)",
    textAlign: "left",
  },
};

export default AuthModal;
