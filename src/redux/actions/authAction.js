
import {
  logoutService,
  sendLoginOTP,
  checkExsistingUser,
  verifyLoginOTP,
  restoreAuthSession,
} from "../services/authService";

import {
  loginSuccess,
  checkUserAvailable,
  logout,
  restoreSessionSuccess,
  storeEmailId,
} from "../slices/authSlice";

import {
  globalLoaderOpen,
  globalLoaderClose,
} from "../slices/globalSlice";

// Send OTP
export const userLoginOTP = (email) => async (dispatch) => {
  try {
    dispatch(storeEmailId(email));

    const response = await sendLoginOTP(email);

    return {
      success: true,
      data: response,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to send OTP",
    };
  }
};

// Verify OTP
// export const verifyLoginotp = (email, otp) => async (dispatch) => {
//   try {
//     const response = await verifyLoginOTP(email, otp);

//     dispatch(loginSuccess(response));

//     return {
//       success: true,
//       data: response,
//     };
//   } catch (err) {
//     return {
//       success: false,
//       message:
//         err?.response?.data?.message ||
//         err?.message ||
//         "OTP verification failed",
//     };
//   }
// };
export const verifyLoginotp = (payload, shouldLogin = true) =>
  async (dispatch) => {
    try {
      const response = await verifyLoginOTP(payload);   // payload = { email, otp }

      if (shouldLogin) {
        dispatch(loginSuccess(response));
      }

      return { success: true, data: response };
    } catch (err) {
      return {
        success: false,
        message:
          err?.response?.data?.message ||
          err?.message ||
          "OTP verification failed",
      };
    }
  };
// Check existing user
export const checkAvailableUser = (emailId) => async (dispatch) => {
  try {
    const response = await checkExsistingUser(emailId);

    const message = response?.message;

    dispatch(checkUserAvailable(message));

    return {
      success: true,
      message,
      data: response,
    };
  } catch (err) {
      throw err;
  }
};

// Check user and send OTP
export const checkUserAndSendOTP = (emailId) => async (dispatch) => {
  dispatch(globalLoaderOpen());

  try {
    const userResult = await dispatch(
      checkAvailableUser(emailId)
    );

    if (
      !userResult?.success ||
      userResult?.message !== "Welcome Admin"
    ) {
      return {
        success: false,
        message: userResult?.message || "User verification failed",
      };
    }

    const otpResult = await dispatch(
      userLoginOTP(emailId)
    );

    if (!otpResult?.success) {
      return otpResult;
    }

    return {
      success: true,
      message: "OTP sent successfully",
      data: otpResult.data,
    };
  } catch (error) {
    return {
      success: false,
      message: error?.message || "Something went wrong",
    };
  } finally {
    dispatch(globalLoaderClose());
  }
};

// Restore saved session when app starts
// export const bootstrapAuth = () => async (dispatch) => {
//   try {
//     const session = await restoreAuthSession();

//     if (session?.accessToken) {
//       dispatch(restoreSessionSuccess(session));
//     }

//     return {
//       success: true,
//       data: session,
//     };
//   } catch (error) {
//     console.log("Auth restoration failed:", error);

//     return {
//       success: false,
//       message: error?.message,
//     };
//   }
// };

// Logout
export const userLogout = (refreshToken) => async (dispatch) => {
  try {
    await logoutService(refreshToken);

    dispatch(logout());

    return { success: true };
  } catch (err) {
    // Local logout should still be possible if server logout fails.
    dispatch(logout());

    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Logout failed",
    };
  }
};
export const bootstrapAuth = () => async (dispatch) => {
  try {
    const session = await restoreAuthSession();

    dispatch(restoreSessionSuccess(session ?? null));

    return {
      success: true,
      data: session,
    };
  } catch (error) {
    console.log("Auth restoration failed:", error);

    dispatch(restoreSessionSuccess(null));

    return {
      success: false,
      message: error?.message,
    };
  }
};