// frontend/src/store/couponSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchAllCoupons, updateCoupon } from "../services/api";

// ==========================================
// Async Thunk: Handles pipeline requests with support for user-scoped filtering
// ==========================================
export const getCouponsAsync = createAsyncThunk(
  "coupons/getCouponsAsync",
  async (arg, { rejectWithValue }) => {
    try {
      let userId = null;
      let category = null;

      // Clean check: If 'arg' is a direct string, assume it's the userId from App.jsx
      if (typeof arg === "string") {
        userId = arg;
      } else if (arg && typeof arg === "object") {
        userId = arg.userId;
        category = arg.category;
      }

      // Pass both parameters down to your service layer matrix
      const data = await fetchAllCoupons(userId, category);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Pipeline synchronization failure"
      );
    }
  }
);

// ==========================================
// Async Thunk: Handles modifying existing coupon card
// ==========================================
export const updateCouponAsync = createAsyncThunk(
  "coupons/updateCouponAsync",
  async ({ id, couponData }, { rejectWithValue }) => {
    try {
      const data = await updateCoupon(id, couponData);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to update coupon card details"
      );
    }
  }
);

const couponSlice = createSlice({
  name: "coupons",
  initialState: {
    items: [], // Raw coupon list from backend storage state
    filteredItems: [], // Client-side dynamically filtered view layer
    selectedCategory: "",
    loading: false,
    error: null,
  },
  reducers: {
    // Instant client-side search filtering (zero server latency)
    filterBySearch: (state, action) => {
      const searchTerm = action.payload.toLowerCase().trim();
      if (!searchTerm) {
        state.filteredItems = state.items;
        return;
      }
      state.filteredItems = state.items.filter(
        (coupon) =>
          coupon.title?.toLowerCase().includes(searchTerm) ||
          coupon.storeName?.toLowerCase().includes(searchTerm) ||
          coupon.code?.toLowerCase().includes(searchTerm) ||
          coupon.category?.toLowerCase().includes(searchTerm)
      );
    },
    // Client-side quick sort (highest discount percentage ranked first)
    sortByDiscount: (state) => {
      state.filteredItems.sort(
        (a, b) => b.discountPercentage - a.discountPercentage
      );
    },
  },
  extraReducers: (builder) => {
    builder
      // getCouponsAsync handlers
      .addCase(getCouponsAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCouponsAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload || [];
        state.filteredItems = action.payload || [];
        console.log("📊 Redux pipeline synchronized! Loaded items:", action.payload);
      })
      .addCase(getCouponsAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong within the cluster state.";
        console.error("❌ Redux pipeline rejection reason:", state.error);
      })
      // updateCouponAsync handlers
      .addCase(updateCouponAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCouponAsync.fulfilled, (state, action) => {
        state.loading = false;
        const updatedCoupon = action.payload;
        if (updatedCoupon && updatedCoupon._id) {
          state.items = state.items.map((item) =>
            item._id === updatedCoupon._id ? updatedCoupon : item
          );
          state.filteredItems = state.filteredItems.map((item) =>
            item._id === updatedCoupon._id ? updatedCoupon : item
          );
        }
        console.log("📊 Redux coupon entry updated successfully:", action.payload);
      })
      .addCase(updateCouponAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update coupon card.";
        console.error("❌ Redux coupon update rejection reason:", state.error);
      });
  },
});

export const { filterBySearch, sortByDiscount } = couponSlice.actions;
export default couponSlice.reducer;
