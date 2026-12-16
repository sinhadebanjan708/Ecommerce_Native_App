import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";

const GUEST_ID_KEY = "guest-id";

const generateGuestId = async () => {
  const randomBytes = await Crypto.getRandomBytesAsync(16);

  return Array.from(randomBytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

export const getOrCreateGuestId = async () => {
  let guestId = await SecureStore.getItemAsync(GUEST_ID_KEY);

  if (!guestId) {
    guestId = await generateGuestId();

    await SecureStore.setItemAsync(
      GUEST_ID_KEY,
      guestId
    );
  }

  return guestId;
};

export const clearGuestId = async () => {
  await SecureStore.deleteItemAsync(GUEST_ID_KEY);
};