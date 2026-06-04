// frontend/src/store/index.js
import { configureStore } from "@reduxjs/toolkit";
import couponReducer from "./couponSlice";
import authReducer from "./authSlice"; // Import your authentication state reducer

export const store = configureStore({
  reducer: {
    coupons: couponReducer,
    auth: authReducer, // Wired seamlessly into the global store matrix
    // Future extensions like 'cart' will go here
  },
});
