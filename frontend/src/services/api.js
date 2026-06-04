// frontend/src/services/api.js
import axios from "axios";

// Centralized configuration for all backend communications
const API = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Axios Request Interceptor: Inject JWT token on every outgoing request automatically
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Fetch filtered coupon listings from the backend engine.
 * @param {string|null} userId - The unique identifier of the logged-in user.
 * @param {string|null} category - Optional marketplace category filter.
 */
export const fetchAllCoupons = async (userId = null, category = null) => {
  const params = new URLSearchParams();

  if (userId) params.append("userId", userId);
  if (category) params.append("category", category);

  const queryString = params.toString();
  const url = queryString ? `/coupons?${queryString}` : "/coupons";

  const response = await API.get(url);
  return response.data;
};

/**
 * Post a new coupon card to the aggregator ecosystem.
 * @param {object} couponData - The details of the new coupon node.
 */
export const createCoupon = async (couponData) => {
  const response = await API.post("/coupons", couponData);
  return response.data;
};

export const updateCoupon = async (id, couponData) => {
  const response = await API.put(`/coupons/${id}`, couponData);
  return response.data;
};

export default API;
