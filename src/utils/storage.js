import * as SecureStore from "expo-secure-store";

const STORAGE_KEYS = {
  WISHLIST_ITEMS_COUNT: "wishlist-items-count",
  CART_ITEMS_COUNT: "cart-items-count",
};

export const saveWishlistItemsCount = async (count) => {
  await SecureStore.setItemAsync(
    STORAGE_KEYS.WISHLIST_ITEMS_COUNT,
    String(count)
  );
};

export const saveCartItemsCount = async (count) => {
  await SecureStore.setItemAsync(
    STORAGE_KEYS.CART_ITEMS_COUNT,
    String(count)
  );
};

export const getWishlistItemsCount = async () => {
  const count = await SecureStore.getItemAsync(
    STORAGE_KEYS.WISHLIST_ITEMS_COUNT
  );

  return Number(count || 0);
};

export const getCartItemsCount = async () => {
  const count = await SecureStore.getItemAsync(
    STORAGE_KEYS.CART_ITEMS_COUNT
  );

  return Number(count || 0);
};

// utils/ids.js
export const toId = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
};

 export const getImageUrl = (path) => {
  const IMAGE_BASE_URL = "https://placard-riverbank-paternity.ngrok-free.dev/api/ecommerce";
  if (typeof path !== "string" || !path.trim()) {
    return null;
  }

  if (path.startsWith("http")) {
    return path;
  }

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};