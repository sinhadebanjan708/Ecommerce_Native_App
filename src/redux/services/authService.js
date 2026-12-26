
import {axiosInstance} from "../../api/http";

import {
  saveAuthSession,
  getAuthSession,
  clearAuthSession,
} from "../../utils/authStorage";

// Check whether customer exists
export const checkExsistingUser = async (emailId) => {
  const response = await axiosInstance.post(
    "/auth/check-existing-user",
    {
      email: emailId,
    }
  );

  return response;
};

// Send login OTP
export const sendLoginOTP = async (emailId) => {
  const response = await axiosInstance.post(
    "/auth/login",
    {
      email: emailId,
    }
  );

  return response.data;
};

// Verify login OTP
export const verifyLoginOTP = async (emailId, otp) => {
  const response = await axiosInstance.post(
    "/auth/login/verify-otp",
       emailId,
       otp,
  );

  const data = response.data;

  console.log('property__',data)

  const session = {
    accessToken:
      data.accessToken ?? data.access_token,

    refreshToken:
      data.refreshToken ?? data.refresh_token ?? null,

    user: data.user ?? { email: emailId },

    address: data.addresses ?? null,

    permissions: data.permissions ?? [],

    menus: data.menus ?? [],
  };

  if (!session.accessToken) {
    throw new Error("Access token missing from login response");
  }
  console.log("session_address",session.address)
  // Persist session in SecureStore
  await saveAuthSession(session);

  return session;
};

// Restore saved session
export const restoreAuthSession = async () => {
  return await getAuthSession();
};

// Logout
export const logoutService = async (refreshToken) => {
  const session = await getAuthSession();
    console.log('dont worry aboit it',refreshToken)
  try {
    if (refreshToken) {
      await axiosInstance.post(
        "/auth/logout",
        {
          refreshToken: session.refreshToken,
        }
      );
    }
  } finally {
    // Clear local session even if server logout fails
    await clearAuthSession();
  }

  return true;
};
