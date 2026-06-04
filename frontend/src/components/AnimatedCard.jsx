import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";

function AnimatedCard({ coupon, onClaim, onEdit }) {
  const [timeLeft, setTimeLeft] = useState("");
  const [isExpiringSoon, setIsExpiringSoon] = useState(false);

  // Retrieve current user details from Redux auth store
  const { user } = useSelector((state) => state.auth);

  // Expiration countdown effect
  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(coupon.expiryDate) - new Date();
      if (difference <= 0) {
        setTimeLeft("Expired");
        setIsExpiringSoon(false);
        return;
      }

      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      // Warning when expiring in under 10 minutes
      if (difference < 10 * 60 * 1000) {
        setIsExpiringSoon(true);
      } else {
        setIsExpiringSoon(false);
      }

      const formatted = [
        hours > 0 ? `${hours}h` : "",
        `${minutes}m`,
        `${seconds}s`,
      ]
        .filter(Boolean)
        .join(" ");

      setTimeLeft(formatted);
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [coupon.expiryDate]);

  // Compute claim percentage progress
  const maxClaims = coupon.maxClaims || 10;
  const claimedCount = coupon.claimedCount || 0;
  const claimsLeft = Math.max(0, maxClaims - claimedCount);
  const claimPercentage = Math.min(100, (claimedCount / maxClaims) * 100);

  // Assign category tags/colors
  const getCategoryColor = (cat) => {
    const category = cat?.toLowerCase() || "";
    if (category.includes("tech")) return "#00b4d8";
    if (category.includes("fashion")) return "#8b5cf6";
    if (category.includes("food")) return "#10b981";
    return "#f59e0b"; // Default yellow/orange
  };

  const categoryColor = getCategoryColor(coupon.category);

  // Check authorization: User must be creator or admin. Fallback mock coupons are always editable.
  const isMock = coupon._id?.startsWith("mock");
  const canEdit =
    isMock ||
    (user &&
      (user.role === "admin" ||
        (coupon.createdBy &&
          (coupon.createdBy === user.id ||
            coupon.createdBy._id === user.id))));

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 15 },
        show: { opacity: 1, y: 0 }
      }}
      whileHover={{ y: -5, boxShadow: "0 12px 30px rgba(0, 180, 216, 0.12)" }}
      style={{
        ...styles.card,
        border: `1px solid ${claimsLeft === 0 ? "rgba(239, 68, 68, 0.2)" : "rgba(255, 255, 255, 0.06)"}`,
      }}
    >
      {/* Top Header Row with Store Name and Category Badge */}
      <div style={styles.topRow}>
        <span style={styles.storeName}>{coupon.storeName}</span>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {canEdit && (
            <motion.button
              whileHover={{ scale: 1.1, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onEdit?.(coupon)}
              style={styles.editBtn}
              title="Edit Coupon Details"
            >
              ✏️
            </motion.button>
          )}
          <span
            style={{
              ...styles.categoryBadge,
              backgroundColor: `${categoryColor}15`,
              color: categoryColor,
              border: `1px solid ${categoryColor}30`,
            }}
          >
            {coupon.category || "General"}
          </span>
        </div>
      </div>

      {/* Main Title */}
      <h3 style={styles.title}>{coupon.title}</h3>

      {/* Description */}
      <p style={styles.description}>{coupon.description}</p>

      {/* Discount Tag */}
      <div style={styles.discountRow}>
        <span style={styles.discountLabel}>DISCOUNT VALUE</span>
        <span style={styles.discountValue}>{coupon.discountPercentage}% OFF</span>
      </div>

      {/* Claims Progress Bar */}
      <div style={styles.progressSection}>
        <div style={styles.progressLabels}>
          <span style={styles.progressText}>
            Claims Remaining: <strong>{claimsLeft}</strong>
          </span>
          <span style={styles.progressText}>
            {claimedCount}/{maxClaims}
          </span>
        </div>
        <div style={styles.progressBarBg}>
          <div
            style={{
              ...styles.progressBarFill,
              width: `${claimPercentage}%`,
              background: claimsLeft === 0 ? "#ef4444" : "linear-gradient(90deg, #00b4d8, #00f5d4)",
            }}
          ></div>
        </div>
      </div>

      {/* Expiry Ticker & Claim Button Row */}
      <div style={styles.footerRow}>
        <div style={styles.timerContainer}>
          <span style={styles.timerLabel}>VANISHES IN</span>
          <span
            style={{
              ...styles.timerValue,
              color: isExpiringSoon ? "#ef4444" : "#94a3b8",
              fontWeight: isExpiringSoon ? "700" : "500",
            }}
          >
            ⏱️ {timeLeft}
          </span>
        </div>

        <motion.button
          whileHover={claimsLeft > 0 ? { scale: 1.05 } : {}}
          whileTap={claimsLeft > 0 ? { scale: 0.95 } : {}}
          disabled={claimsLeft === 0}
          onClick={() => onClaim?.(coupon._id)}
          style={{
            ...styles.claimBtn,
            background: claimsLeft === 0 ? "rgba(255, 255, 255, 0.05)" : "linear-gradient(135deg, #00b4d8 0%, #00f5d4 100%)",
            color: claimsLeft === 0 ? "#4b5563" : "#0b0f19",
            cursor: claimsLeft === 0 ? "not-allowed" : "pointer",
            border: claimsLeft === 0 ? "1px solid rgba(255, 255, 255, 0.05)" : "none",
          }}
        >
          {claimsLeft === 0 ? "Fully Claimed" : "Claim Code"}
        </motion.button>
      </div>
    </motion.div>
  );
}

const styles = {
  card: {
    background: "rgba(17, 24, 39, 0.65)",
    backdropFilter: "blur(12px)",
    borderRadius: "16px",
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    boxShadow: "0 4px 15px rgba(0, 0, 0, 0.15)",
    position: "relative",
    overflow: "hidden",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  storeName: {
    fontSize: "0.85rem",
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  categoryBadge: {
    fontSize: "0.75rem",
    padding: "0.25rem 0.6rem",
    borderRadius: "12px",
    fontWeight: "600",
  },
  editBtn: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "0.75rem",
    padding: "0.2rem 0.4rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#ffffff",
  },
  title: {
    fontSize: "1.15rem",
    fontWeight: "700",
    margin: 0,
    color: "#ffffff",
    lineHeight: "1.3",
  },
  description: {
    fontSize: "0.85rem",
    color: "#94a3b8",
    margin: 0,
    lineHeight: "1.4",
    minHeight: "2.4rem",
  },
  discountRow: {
    display: "flex",
    flexDirection: "column",
    gap: "0.15rem",
    background: "rgba(255, 255, 255, 0.02)",
    padding: "0.5rem 0.75rem",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.03)",
  },
  discountLabel: {
    fontSize: "0.65rem",
    color: "#64748b",
    fontWeight: "600",
    letterSpacing: "0.5px",
  },
  discountValue: {
    fontSize: "1.25rem",
    fontWeight: "800",
    color: "#00f5d4",
  },
  progressSection: {
    display: "flex",
    flexDirection: "column",
    gap: "0.35rem",
  },
  progressLabels: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressText: {
    fontSize: "0.75rem",
    color: "#64748b",
  },
  progressBarBg: {
    width: "100%",
    height: "6px",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: "3px",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: "3px",
    transition: "width 0.4s ease-out",
  },
  footerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "0.25rem",
    borderTop: "1px solid rgba(255, 255, 255, 0.04)",
    paddingTop: "0.8rem",
  },
  timerContainer: {
    display: "flex",
    flexDirection: "column",
  },
  timerLabel: {
    fontSize: "0.6rem",
    color: "#64748b",
    fontWeight: "600",
    letterSpacing: "0.5px",
  },
  timerValue: {
    fontSize: "0.85rem",
    marginTop: "0.1rem",
  },
  claimBtn: {
    padding: "0.5rem 1.1rem",
    border: "none",
    borderRadius: "8px",
    fontWeight: "700",
    fontSize: "0.85rem",
    boxShadow: "0 4px 10px rgba(0, 180, 216, 0.1)",
  },
};

export default AnimatedCard;
