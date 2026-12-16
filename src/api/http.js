
import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "../config/env";

const ACCESS_TOKEN_KEY = "access-token";
const REFRESH_TOKEN_KEY = "refresh-token";

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Separate Axios instance for refreshing tokens.
// This prevents the refresh request from triggering the same interceptors.
const refreshAxios = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Attach access token to every request
// axiosInstance.interceptors.request.use(
//   async (config) => {
//     const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );


const GUEST_ID_KEY = "guest-id";

axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Attach guest ID only to cart requests
    if (config.url?.includes("/customer/cart")) {
      const guestId = await SecureStore.getItemAsync(GUEST_ID_KEY);

      if (guestId) {
        config.headers["X-Guest-Id"] = guestId;
      }
    }
      if (config.url?.includes("/customer/products")) {
      const guestId = await SecureStore.getItemAsync(GUEST_ID_KEY);

      if (guestId) {
        config.headers["X-Guest-Id"] = guestId;
      }
    }
        if (config.url?.includes("/customer/wishlist")) {
      const guestId = await SecureStore.getItemAsync(GUEST_ID_KEY);

      if (guestId) {
        config.headers["X-Guest-Id"] = guestId;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired access tokens
axiosInstance.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // Only handle 401 responses
    if (error.response?.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    // Prevent infinite retry loops
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    // Do not refresh when the failed request is itself the refresh API
    if (originalRequest.url?.includes("/auth/refresh-token")) {
      return Promise.reject(error);
    }

    if (
        originalRequest.skipAuthRefresh ||
        originalRequest.url?.includes("/auth/refresh-token")
      ) {
        return Promise.reject(error);
      }

    // If another request is already refreshing, wait for it
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((newAccessToken) => {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = await SecureStore.getItemAsync(
        REFRESH_TOKEN_KEY
      );

      if (!refreshToken) {
        throw new Error("Refresh token not found");
      }

      // Call your backend refresh API
      const response = await refreshAxios.post(
        "/auth/refresh-token",
        {
          refreshToken: refreshToken,
        }
      );

      const newAccessToken = response.data.accessToken;
      const newRefreshToken = response.data.refreshToken;

      if (!newAccessToken || !newRefreshToken) {
        throw new Error("Invalid token refresh response");
      }

      // Save both tokens
      await Promise.all([
        SecureStore.setItemAsync(
          ACCESS_TOKEN_KEY,
          newAccessToken
        ),
        SecureStore.setItemAsync(
          REFRESH_TOKEN_KEY,
          newRefreshToken
        ),
      ]);

      // Release all waiting requests
      processQueue(null, newAccessToken);

      // Retry original request
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return axiosInstance(originalRequest);

    } catch (refreshError) {
      processQueue(refreshError, null);

      // Refresh failed: clear expired session credentials
      await Promise.all([
        SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      ]);

      return Promise.reject(refreshError);

    } finally {
      isRefreshing = false;
    }
  }
);
