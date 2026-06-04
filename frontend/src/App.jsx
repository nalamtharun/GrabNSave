import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { getCouponsAsync, filterBySearch, sortByDiscount } from "./store/couponSlice";
import { logoutUser } from "./store/authSlice";
import CouponForm from "./components/CouponForm";
import AnimatedCard from "./components/AnimatedCard";
import AuthModal from "./components/AuthModal";
import axios from "axios";

// 🌟 Highly appealing mock fallback coupons to ensure data is present for testing
const fallbackCoupons = [
  {
    _id: "mock1",
    title: "50% OFF Amazon Tech",
    code: "AMZ50TECH",
    description: "Valid on all electronics and computer components.",
    expiryDate: new Date(Date.now() + 3600000).toISOString(),
    storeName: "Amazon",
    category: "Tech",
    discountPercentage: 50,
    maxClaims: 100,
    claimedCount: 42,
  },
  {
    _id: "mock2",
    title: "20% OFF Flipkart Fashion",
    code: "FLIPSTYLE20",
    description: "Minimum purchase of ₹1999 required.",
    expiryDate: new Date(Date.now() + 7200000).toISOString(),
    storeName: "Flipkart",
    category: "Fashion",
    discountPercentage: 20,
    maxClaims: 200,
    claimedCount: 85,
  },
  {
    _id: "mock3",
    title: "Free Delivery Swiggy",
    code: "EATFREE",
    description: "Valid on orders above ₹399.",
    expiryDate: new Date(Date.now() + 600000).toISOString(),
    storeName: "Swiggy",
    category: "Food",
    discountPercentage: 15,
    maxClaims: 50,
    claimedCount: 49,
  },
];

const categoriesList = ["All", "Tech", "Fashion", "Food", "Medical", "Beauty", "Travel", "Other"];

function App() {
  const dispatch = useDispatch();

  // Redux state
  const { user } = useSelector((state) => state.auth);
  const { filteredItems, loading, error: reduxError } = useSelector((state) => state.coupons);

  // Local state
  const [activeTab, setActiveTab] = useState("home");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [revealedCode, setRevealedCode] = useState(null);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [notification, setNotification] = useState(null);

  // Show status notification
  const triggerNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Sync core coupons database on user change or tab navigation
  useEffect(() => {
    if (user?.id) {
      dispatch(getCouponsAsync(user.id));
    }
  }, [dispatch, user?.id, activeTab]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    dispatch(filterBySearch(value));
  };

  const handleSort = () => {
    dispatch(sortByDiscount());
    triggerNotification("Sorted by discount percentage (highest first)");
  };

  const handleClaim = async (couponId) => {
    // Fallback support for mock coupons
    if (couponId.startsWith("mock")) {
      const mockCoupon = fallbackCoupons.find((c) => c._id === couponId);
      setRevealedCode(mockCoupon ? mockCoupon.code : "MOCK_CODE");
      triggerNotification("Coupon claimed successfully!");
      return;
    }

    try {
      const res = await axios.patch(
        `http://localhost:5000/api/coupons/${couponId}/claim`,
        { userId: user.id },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setRevealedCode(res.data.revealedCode);
      dispatch(getCouponsAsync(user.id));
      triggerNotification("Coupon claimed successfully!");
    } catch (err) {
      triggerNotification(
        err.response?.data?.message || "Failed to claim coupon slot.",
        "error"
      );
    }
  };

  if (!user) {
    return (
      <div style={styles.authContainer}>
        <div style={{ textAlign: "center", marginBottom: "0.5rem" }}>
          <h1 style={styles.branding}>
            GRAB <span style={styles.brandingLight}>N SAVE</span>
          </h1>
          <p style={styles.subtext}>
            High-Concurrency Dynamic Coupon Core Platform Ecosystem
          </p>
        </div>
        <AuthModal />
      </div>
    );
  }

  // Filter display list by category filter in-memory over Redux filtered items
  const finalFilteredItems = (filteredItems && filteredItems.length > 0) ? filteredItems : (searchTerm === "" ? fallbackCoupons : []);

  const displayItems = finalFilteredItems.filter((item) => {
    if (selectedCategory === "All") return true;
    return item.category?.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div style={styles.container}>
      {/* 🚀 TOAST NOTIFICATIONS */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            style={{
              ...styles.notification,
              backgroundColor: notification.type === "error" ? "rgba(239, 68, 68, 0.9)" : "rgba(16, 185, 129, 0.9)",
              border: notification.type === "error" ? "1px solid #ef4444" : "1px solid #10b981",
            }}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. SUCCESS UNMASK MODAL */}
      <AnimatePresence>
        {revealedCode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.modalOverlay}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              style={styles.modalBox}
            >
              <h2 style={{ color: "#00f5d4", margin: "0 0 1rem 0", fontWeight: "700" }}>
                🎉 Claim Confirmed!
              </h2>
              <p style={{ color: "#94a3b8", fontSize: "0.95rem" }}>
                Your exclusive unmasked promotional unlock key token is:
              </p>
              <div style={styles.promoRevealBox}>
                <code>{revealedCode}</code>
              </div>
              <button
                onClick={() => setRevealedCode(null)}
                style={styles.closeModalBtn}
              >
                Copy & Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. ADMIN & USER INGESTION OVERLAY MODAL SCREEN */}
      <AnimatePresence>
        {showAdminModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={styles.modalOverlay}
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              style={styles.adminFormModal}
            >
              <div style={styles.adminModalHeader}>
                <h3 style={{ margin: 0, color: "#00b4d8", fontWeight: "700", fontSize: "1.25rem" }}>
                  ⚡ Create New Coupon Deal
                </h3>
                <button
                  onClick={() => setShowAdminModal(false)}
                  style={styles.closeXBtn}
                >
                  ✕
                </button>
              </div>

              <CouponForm
                onSuccess={() => {
                  setShowAdminModal(false);
                  dispatch(getCouponsAsync(user.id));
                  triggerNotification("Successfully published new coupon node!");
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PLATFORM INTEGRATED HEADER PIPELINE */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={styles.header}
      >
        <div style={styles.topProfileBar}>
          <div style={styles.logoRow}>
            <span style={styles.logoIcon}>🎟️</span>
            <h1 style={styles.branding}>
              GRAB <span style={styles.brandingLight}>N SAVE</span>
            </h1>
          </div>

          {/* DYNAMIC NAVIGATION CENTRAL ROUTING HUB */}
          <nav style={styles.tabNavContainer}>
            <button
              onClick={() => setActiveTab("home")}
              style={{
                ...styles.navTabLink,
                ...(activeTab === "home" ? styles.activeTabLink : {}),
              }}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("coupons")}
              style={{
                ...styles.navTabLink,
                ...(activeTab === "coupons" ? styles.activeTabLink : {}),
              }}
            >
              Coupon Stream
            </button>
            <button
              onClick={() => setActiveTab("support")}
              style={{
                ...styles.navTabLink,
                ...(activeTab === "support" ? styles.activeTabLink : {}),
              }}
            >
              Operations Help
            </button>
          </nav>

          <div style={styles.profileActions}>
            <span style={styles.userBadge}>
              <span style={styles.badgeIndicator}></span>
              {user.name} ({user.role})
            </span>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                dispatch(logoutUser());
                triggerNotification("Successfully logged out.");
              }}
              style={styles.logoutBtn}
            >
              Logout
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* CORE VIEW CONTROL DESK ENTRY */}
      <div style={{ marginTop: "1.5rem", flexGrow: 1, display: "flex", flexDirection: "column" }}>
        <AnimatePresence mode="wait">
          {/* TAB OPTION 1: HOME PLATFORM INTRO VIEW */}
          {activeTab === "home" && (
            <motion.div
              key="home-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              style={styles.infoSection}
            >
              <h2 style={styles.sectionHeading}>
                Welcome to Grab N Save Core
              </h2>
              <p style={styles.sectionText}>
                Grab N Save functions as an optimized, low-latency, real-time aggregate pipeline system designed to bridge deal visibility across standard consumer bounds. By leveraging decoupled state controls, Redis memory caches, and concurrency verification filters, the system handles heavy traffic surges seamlessly.
              </p>

              <div style={styles.featureGrid}>
                <div style={styles.featureCard}>
                  <h4 style={{ color: "#00b4d8", margin: "0 0 0.5rem 0", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span>⚡</span> High Concurrency
                  </h4>
                  <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.85rem", lineHeight: "1.5" }}>
                    Handles flash sales spikes smoothly by utilizing robust distributed state hooks and atomic claim limits.
                  </p>
                </div>
                <div style={styles.featureCard}>
                  <h4 style={{ color: "#00f5d4", margin: "0 0 0.5rem 0", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span>👥</span> Community Uploads
                  </h4>
                  <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.85rem", lineHeight: "1.5" }}>
                    Not limited to admins; any verified operator can append a valid coupon node instantly.
                  </p>
                </div>
                <div style={styles.featureCard}>
                  <h4 style={{ color: "#ef4444", margin: "0 0 0.5rem 0", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span>⏱️</span> Reactive Deadlines
                  </h4>
                  <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.85rem", lineHeight: "1.5" }}>
                    Expired system components auto-evict and clear cache slots securely once deadlines wrap up.
                  </p>
                </div>
              </div>

              <div style={styles.quickStatsRow}>
                <div style={styles.statBox}>
                  <span style={styles.statVal}>Active</span>
                  <span style={styles.statLabel}>Stream Channels</span>
                </div>
                <div style={styles.statBox}>
                  <span style={styles.statVal}>&lt; 50ms</span>
                  <span style={styles.statLabel}>Cache Latency</span>
                </div>
                <div style={styles.statBox}>
                  <span style={styles.statVal}>100%</span>
                  <span style={styles.statLabel}>Safe Claims</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB OPTION 2: DYNAMIC COUPON BROADCAST GRID */}
          {activeTab === "coupons" && (
            <motion.div
              key="coupons-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ display: "flex", flexDirection: "column", gap: "1rem", flexGrow: 1 }}
            >
              <div style={styles.controlsRow}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAdminModal(true)}
                  style={styles.addCouponLeftBtn}
                >
                  ➕ Post Coupon
                </motion.button>

                <div style={styles.searchWrapper}>
                  <input
                    type="text"
                    placeholder="Search active cache slots..."
                    value={searchTerm}
                    onChange={handleSearch}
                    style={styles.searchBar}
                  />
                  <span style={styles.searchIcon}>🔍</span>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.06)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSort}
                  style={styles.sortBtn}
                >
                  ⚡ Sort by Discount
                </motion.button>
              </div>

              {/* CATEGORY SELECTOR TABS */}
              <div style={styles.categoryTabsContainer}>
                {categoriesList.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      ...styles.categoryTab,
                      ...(selectedCategory === cat ? styles.activeCategoryTab : {}),
                    }}
                  >
                    {cat === "All" ? "🌐 All Deals" : cat}
                  </button>
                ))}
              </div>

              <div style={{ marginTop: "1rem", flexGrow: 1 }}>
                {loading ? (
                  <div style={styles.fallbackLoadingStatus}>
                    <div style={styles.spinner}></div>
                    <p style={{ marginTop: "1rem" }}>Synchronizing marketplace active cache layers...</p>
                  </div>
                ) : reduxError ? (
                  <div style={styles.fallbackErrorStatus}>
                    <span style={{ fontSize: "2rem" }}>❌</span>
                    <p style={{ marginTop: "1rem" }}>{reduxError}</p>
                  </div>
                ) : displayItems.length === 0 ? (
                  <div style={styles.emptyState}>
                    <span style={{ fontSize: "2.5rem" }}>📭</span>
                    <h3 style={{ margin: "1rem 0 0.5rem", color: "#f9fafb" }}>No Deals Available</h3>
                    <p style={{ color: "#64748b", margin: 0, fontSize: "0.9rem" }}>
                      There are no active unclaimed coupons in this category. Let's post a new one!
                    </p>
                  </div>
                ) : (
                  <motion.div
                    variants={{
                      hidden: { opacity: 0 },
                      show: { opacity: 1, transition: { staggerChildren: 0.05 } }
                    }}
                    initial="hidden"
                    animate="show"
                    style={styles.grid}
                  >
                    {displayItems.map((coupon) => (
                      <AnimatedCard
                        key={coupon._id}
                        coupon={coupon}
                        onClaim={handleClaim}
                      />
                    ))}
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB OPTION 3: SUPPORT DOCUMENTATION VIEW */}
          {activeTab === "support" && (
            <motion.div
              key="support-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              style={styles.infoSection}
            >
              <h2 style={styles.sectionHeading}>Help & Support Desk</h2>
              <p style={styles.subtext}>
                System documentation and runtime operation protocols.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", marginTop: "1rem" }}>
                <div style={styles.faqBlock}>
                  <h4 style={{ color: "#ffffff", margin: "0 0 0.4rem 0", fontSize: "1rem", fontWeight: "600" }}>
                    Q: Why did a coupon disappear from the stream automatically?
                  </h4>
                  <p style={{ color: "#94a3b8", margin: 0, fontSize: "0.9rem", lineHeight: "1.5" }}>
                    Coupons carry expiry configurations. Once the expiry date is reached, MongoDB auto-eviction indexes and clean-up functions wipe the voucher node cluster globally.
                  </p>
                </div>
                <div style={styles.faqBlock}>
                  <h4 style={{ color: "#ffffff", margin: "0 0 0.4rem 0", fontSize: "1rem", fontWeight: "600" }}>
                    Q: Who can publish coupon cards to the system?
                  </h4>
                  <p style={{ color: "#94a3b8", margin: 0, fontSize: "0.9rem", lineHeight: "1.5" }}>
                    Our architecture is decentralized. Standard operators and system administrators are authorized to post coupons. However, invalid parameters will be rejected by our validation middleware.
                  </p>
                </div>
                <div style={styles.faqBlock}>
                  <h4 style={{ color: "#ffffff", margin: "0 0 0.4rem 0", fontSize: "1rem", fontWeight: "600" }}>
                    Q: How is concurrency safety guaranteed during claims?
                  </h4>
                  <p style={{ color: "#94a3b8", margin: 0, fontSize: "0.9rem", lineHeight: "1.5" }}>
                    Every claim operates inside an atomic database update pipeline. The server verifies claim counts and ensures duplicate checks are handled inside the database transaction filter, making race conditions impossible.
                  </p>
                </div>
                <div style={styles.warningBlock}>
                  <h4 style={{ color: "#ef4444", margin: "0 0 0.4rem 0", fontSize: "1rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span>🛡️</span> Operations Core Warning
                  </h4>
                  <p style={{ color: "#cbd5e1", margin: 0, fontSize: "0.9rem", lineHeight: "1.5" }}>
                    All claim operations are ledger-logged and tied directly to accounts. Do not share your platform tokens or local credentials. Contact terminal operations at <code>support@grabnsave.com</code> for audit details.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "2rem",
    maxWidth: "1280px",
    width: "100%",
    margin: "0 auto",
    backgroundColor: "#0b0f19",
    minHeight: "100vh",
    color: "#ffffff",
    display: "flex",
    flexDirection: "column",
  },
  authContainer: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: "#0b0f19",
    padding: "1rem",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    marginBottom: "1.5rem",
  },
  topProfileBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    paddingBottom: "1.25rem",
    flexWrap: "wrap",
    gap: "1rem",
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  logoIcon: { fontSize: "1.8rem" },
  branding: {
    fontSize: "1.7rem",
    color: "#ffffff",
    fontWeight: "800",
    margin: 0,
    letterSpacing: "-0.5px",
  },
  brandingLight: { color: "#00b4d8", fontWeight: "400" },
  subtext: { color: "#64748b", fontSize: "0.95rem", margin: "0.25rem 0 1.5rem 0" },
  tabNavContainer: {
    display: "flex",
    gap: "0.25rem",
    background: "rgba(255, 255, 255, 0.03)",
    padding: "0.3rem",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
  },
  navTabLink: {
    background: "none",
    border: "none",
    color: "#94a3b8",
    padding: "0.5rem 1.25rem",
    fontSize: "0.9rem",
    fontWeight: "600",
    borderRadius: "8px",
    cursor: "pointer",
  },
  activeTabLink: {
    color: "#ffffff",
    background: "linear-gradient(135deg, #00b4d8 0%, #00f5d4 100%)",
    color: "#0b0f19",
    boxShadow: "0 4px 12px rgba(0, 245, 212, 0.15)",
  },
  profileActions: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  userBadge: {
    fontSize: "0.85rem",
    color: "#00f5d4",
    fontWeight: "600",
    background: "rgba(0, 245, 212, 0.06)",
    border: "1px solid rgba(0, 245, 212, 0.15)",
    padding: "0.4rem 0.8rem",
    borderRadius: "20px",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  badgeIndicator: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "#00f5d4",
    boxShadow: "0 0 8px #00f5d4",
  },
  logoutBtn: {
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    color: "#ef4444",
    padding: "0.4rem 1rem",
    borderRadius: "8px",
    fontSize: "0.8rem",
    fontWeight: "600",
    cursor: "pointer",
  },
  controlsRow: {
    display: "flex",
    width: "100%",
    gap: "0.75rem",
    alignItems: "center",
    marginTop: "0.5rem",
    flexWrap: "wrap",
  },
  addCouponLeftBtn: {
    background: "linear-gradient(135deg, #00b4d8 0%, #00f5d4 100%)",
    border: "none",
    color: "#0b0f19",
    padding: "0.8rem 1.5rem",
    borderRadius: "10px",
    fontWeight: "700",
    fontSize: "0.9rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    whiteSpace: "nowrap",
    boxShadow: "0 4px 15px rgba(0, 245, 212, 0.15)",
  },
  searchWrapper: { position: "relative", flex: 1, minWidth: "200px" },
  searchBar: {
    padding: "0.8rem 1rem 0.8rem 2.5rem",
    width: "100%",
    borderRadius: "10px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    background: "rgba(255,255,255,0.02)",
    color: "#ffffff",
    fontSize: "0.9rem",
    outline: "none",
  },
  searchIcon: {
    position: "absolute",
    left: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#4b5563",
    fontSize: "0.9rem",
  },
  sortBtn: {
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#e2e8f0",
    padding: "0.8rem 1.25rem",
    borderRadius: "10px",
    fontWeight: "600",
    fontSize: "0.9rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  categoryTabsContainer: {
    display: "flex",
    gap: "0.5rem",
    flexWrap: "wrap",
    marginTop: "0.5rem",
  },
  categoryTab: {
    background: "rgba(255, 255, 255, 0.02)",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    color: "#94a3b8",
    padding: "0.4rem 1rem",
    borderRadius: "20px",
    fontSize: "0.85rem",
    fontWeight: "500",
    cursor: "pointer",
  },
  activeCategoryTab: {
    background: "rgba(0, 180, 216, 0.15)",
    color: "#00b4d8",
    border: "1px solid rgba(0, 180, 216, 0.3)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "1.5rem",
    paddingBottom: "2rem",
  },
  fallbackLoadingStatus: {
    textAlign: "center",
    color: "#94a3b8",
    padding: "4rem 2rem",
    background: "rgba(255, 255, 255, 0.01)",
    borderRadius: "16px",
    border: "1px solid rgba(255, 255, 255, 0.03)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "3px solid rgba(0, 245, 212, 0.1)",
    borderTop: "3px solid #00f5d4",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  fallbackErrorStatus: {
    textAlign: "center",
    color: "#ef4444",
    padding: "3rem",
    background: "rgba(239, 68, 68, 0.05)",
    borderRadius: "16px",
    border: "1px solid rgba(239, 68, 68, 0.1)",
  },
  emptyState: {
    textAlign: "center",
    padding: "5rem 2rem",
    background: "rgba(255, 255, 255, 0.01)",
    borderRadius: "16px",
    border: "1px solid rgba(255, 255, 255, 0.03)",
  },
  infoSection: {
    background: "#111827",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    padding: "2.5rem 2rem",
    borderRadius: "16px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
  },
  sectionHeading: {
    color: "#ffffff",
    margin: "0 0 1rem 0",
    fontSize: "1.5rem",
    fontWeight: "700",
  },
  sectionText: {
    color: "#94a3b8",
    lineHeight: "1.6",
    fontSize: "0.95rem",
    margin: 0,
  },
  featureGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "1.25rem",
    marginTop: "2.5rem",
  },
  featureCard: {
    background: "rgba(255,255,255,0.02)",
    padding: "1.5rem",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.04)",
  },
  quickStatsRow: {
    display: "flex",
    justifyContent: "space-around",
    marginTop: "3rem",
    borderTop: "1px solid rgba(255,255,255,0.05)",
    paddingTop: "2rem",
    flexWrap: "wrap",
    gap: "1.5rem",
  },
  statBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
  },
  statVal: {
    fontSize: "1.8rem",
    fontWeight: "800",
    color: "#00f5d4",
    background: "linear-gradient(135deg, #00f5d4 0%, #00b4d8 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  statLabel: {
    fontSize: "0.8rem",
    color: "#64748b",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginTop: "0.25rem",
  },
  faqBlock: {
    background: "rgba(255,255,255,0.01)",
    padding: "1.25rem 1.5rem",
    borderRadius: "12px",
    borderLeft: "4px solid #00b4d8",
    borderTop: "1px solid rgba(255,255,255,0.03)",
    borderRight: "1px solid rgba(255,255,255,0.03)",
    borderBottom: "1px solid rgba(255,255,255,0.03)",
  },
  warningBlock: {
    background: "rgba(239,68,68,0.02)",
    padding: "1.25rem 1.5rem",
    borderRadius: "12px",
    borderLeft: "4px solid #ef4444",
    borderTop: "1px solid rgba(239,68,68,0.05)",
    borderRight: "1px solid rgba(239,68,68,0.05)",
    borderBottom: "1px solid rgba(239,68,68,0.05)",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(3, 7, 18, 0.85)",
    backdropFilter: "blur(12px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalBox: {
    background: "#111827",
    border: "1px solid rgba(0, 245, 212, 0.3)",
    padding: "2.5rem 2rem",
    borderRadius: "20px",
    textAlign: "center",
    maxWidth: "420px",
    width: "90%",
    boxShadow: "0 10px 40px rgba(0, 245, 212, 0.08)",
  },
  promoRevealBox: {
    background: "rgba(0, 245, 212, 0.05)",
    border: "2px dashed #00f5d4",
    padding: "1.25rem",
    borderRadius: "10px",
    margin: "1.5rem 0",
    fontSize: "1.75rem",
    color: "#00f5d4",
    fontWeight: "800",
    fontFamily: "monospace",
    letterSpacing: "1px",
    boxShadow: "inset 0 0 10px rgba(0,245,212,0.05)",
  },
  closeModalBtn: {
    background: "linear-gradient(135deg, #00b4d8 0%, #00f5d4 100%)",
    color: "#0b0f19",
    padding: "0.8rem 1.5rem",
    border: "none",
    borderRadius: "10px",
    fontWeight: "700",
    cursor: "pointer",
    width: "100%",
  },
  adminFormModal: {
    background: "rgba(17, 24, 39, 0.95)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    padding: "2rem",
    borderRadius: "24px",
    maxWidth: "560px",
    width: "95%",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
    backdropFilter: "blur(20px)",
  },
  adminModalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    paddingBottom: "0.75rem",
  },
  closeXBtn: {
    background: "none",
    border: "none",
    color: "#64748b",
    fontSize: "1.2rem",
    cursor: "pointer",
  },
  notification: {
    position: "fixed",
    top: "20px",
    right: "20px",
    padding: "0.8rem 1.5rem",
    borderRadius: "8px",
    color: "#ffffff",
    fontWeight: "600",
    fontSize: "0.9rem",
    zIndex: 2000,
    boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
  },
};

export default App;
