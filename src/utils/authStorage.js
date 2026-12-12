
import * as SecureStore from "expo-secure-store";

const STORAGE_KEYS = {
  ACCESS_TOKEN: "access-token",
  REFRESH_TOKEN: "refresh-token",
  WISHLIST_ITEMS_COUNT: "wishlist-items-count",
  CART_ITEMS_COUNT: "cart-items-count",
  USER: "user-details",
  ADDRESS: "user-address",
  PERMISSIONS: "user-permissions",
};

export const saveAuthSession = async ({
  accessToken,
  refreshToken,
  user,
  address,
  permissions,
  wishlistItemsCount = 0,
  cartItemsCount = 0,
}) => {
  if (!accessToken || !refreshToken) {
    throw new Error("Access token or refresh token is missing.");
  }

  await Promise.all([
    SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, accessToken),

    SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken),

    SecureStore.setItemAsync(
      STORAGE_KEYS.WISHLIST_ITEMS_COUNT,
      String(wishlistItemsCount)
    ),

    SecureStore.setItemAsync(
      STORAGE_KEYS.CART_ITEMS_COUNT,
      String(cartItemsCount)
    ),

    SecureStore.setItemAsync(
      STORAGE_KEYS.USER,
      JSON.stringify(user ?? {})
    ),

    SecureStore.setItemAsync(
      STORAGE_KEYS.ADDRESS,
      JSON.stringify(address ?? {})
    ),

    SecureStore.setItemAsync(
      STORAGE_KEYS.PERMISSIONS,
      JSON.stringify(permissions ?? [])
    ),
  ]);
};

export const getAuthSession = async () => {
  const [
    accessToken,
    refreshToken,
    wishlistItemsCount,
    cartItemsCount,
    user,
    address,
    permissions,
  ] = await Promise.all([
    SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN),
    SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN),
    SecureStore.getItemAsync(STORAGE_KEYS.WISHLIST_ITEMS_COUNT),
    SecureStore.getItemAsync(STORAGE_KEYS.CART_ITEMS_COUNT),
    SecureStore.getItemAsync(STORAGE_KEYS.USER),
    SecureStore.getItemAsync(STORAGE_KEYS.ADDRESS),
    SecureStore.getItemAsync(STORAGE_KEYS.PERMISSIONS),
  ]);

  return {
    accessToken,
    refreshToken,
    wishlistItemsCount: Number(wishlistItemsCount || 0),
    cartItemsCount: Number(cartItemsCount || 0),
    user: user ? JSON.parse(user) : null,
    address: address ? JSON.parse(address) : null,
    permissions: permissions ? JSON.parse(permissions) : [],
  };
};

export const clearAuthSession = async () => {
  await Promise.all(
    Object.values(STORAGE_KEYS).map((key) =>
      SecureStore.deleteItemAsync(key)
    )
  );
};
