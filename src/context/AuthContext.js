// import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
// import * as SecureStore from "expo-secure-store";
// import { verifyEmailOtp } from "../api/authApi";

// const AuthContext = createContext(null);

// export function AuthProvider({ children }) {
//   const [accessToken, setAccessToken] = useState(null);
//   const [user, setUser] = useState(null);
//   const [isBootstrapping, setIsBootstrapping] = useState(true);

//   useEffect(() => {
//     let mounted = true;
//     (async () => {
//       try {
//         const token = await SecureStore.getItemAsync("access-token");
//         const rawUser = await SecureStore.getItemAsync("auth-user");
//         if (mounted && token) {
//           setAccessToken(token);
//           setUser(rawUser ? JSON.parse(rawUser) : null);
//         }
//       } catch (error) {
//         console.warn("Could not restore saved session:", error?.message);
//       } finally {
//         if (mounted) setIsBootstrapping(false);
//       }
//     })();
//     return () => { mounted = false; };
//   }, []);

//   const completeLogin = async (email, otp) => {
//     const response = await verifyEmailOtp(email, otp);
//     // Adjust these keys if your Spring Boot response uses camelCase.
//     const token = response.access_token ?? response.accessToken;
//     const refresh = response.refresh_token ?? response.refreshToken;
//     if (!token) throw new Error("OTP verified, but access token was missing in the API response.");

//     const nextUser = response.user ?? { email };
//     await SecureStore.setItemAsync("access-token", token);
//     if (refresh) await SecureStore.setItemAsync("refresh-token", refresh);
//     await SecureStore.setItemAsync("auth-user", JSON.stringify(nextUser));

//     setAccessToken(token);
//     setUser(nextUser);
//     return response;
//   };

//   const completeDemoLogin = async (token, loginEmail) => {
//     await SecureStore.setItemAsync("access-token", token);
//     await SecureStore.setItemAsync("auth-user", JSON.stringify({ email: loginEmail }));
//     setAccessToken(token);
//     setUser({ email: loginEmail });
//   };

//   const signOut = async () => {
//     await SecureStore.deleteItemAsync("access-token");
//     await SecureStore.deleteItemAsync("refresh-token");
//     await SecureStore.deleteItemAsync("auth-user");
//     setAccessToken(null);
//     setUser(null);
//   };

//   const value = useMemo(() => ({
//     accessToken, user, isBootstrapping, isAuthenticated: Boolean(accessToken),
//     completeLogin, completeDemoLogin, signOut,
//   }), [accessToken, user, isBootstrapping]);

//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// }

// export function useAuth() {
//   const value = useContext(AuthContext);
//   if (!value) throw new Error("useAuth must be used inside AuthProvider");
//   return value;
// }

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  saveAuthSession,
  getAuthSession,
  clearAuthSession,
} from "../utils/authStorage";
import { getOrCreateGuestId } from "../redux/services/guestSessionService";
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [session, setSession] = useState(null);

  // Restore saved authentication when the app starts
  useEffect(() => {
    const bootstrapAuth = async () => {
      try {
        const savedSession = await getAuthSession();

        if (
          savedSession?.accessToken &&
          savedSession?.refreshToken
        ) {
          setSession(savedSession);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.log("Session restoration failed:", error);
        await clearAuthSession();
      } finally {
        setIsBootstrapping(false);
      }
    };

    bootstrapAuth();
  }, []);
  useEffect(() => {
  const bootstrapAuth = async () => {
    try {
      const savedSession = await getAuthSession();

      if (
        savedSession?.accessToken &&
        savedSession?.refreshToken
      ) {
        // Existing authenticated customer
        setSession(savedSession);
        setIsAuthenticated(true);
      } else {
        // No authenticated customer: restore or create guest session
        await getOrCreateGuestId();
      }
    } catch (error) {
      console.log("Session restoration failed:", error);

      await clearAuthSession();

      // Start or restore guest session
      try {
        await getOrCreateGuestId();
      } catch (guestError) {
        console.log("Guest session initialization failed:", guestError);
      }
    } finally {
      setIsBootstrapping(false);
    }
  };

  bootstrapAuth();
}, []);
  
  // Login
  const login = async (newSession) => {
    await saveAuthSession(newSession);

    setSession(newSession);
    setIsAuthenticated(true);
  };

  // Logout
// const logout = async () => {
//   try {
//     await clearAuthSession();

//     setSession(null);
//     setIsAuthenticated(false);

//     console.log("AuthContext: User logged out successfully");
//   } catch (error) {
//     console.log("AuthContext logout error:", error);
//     throw error;
//   }
// };

const logout = async () => {
  try {
    await clearAuthSession();

    setSession(null);
    setIsAuthenticated(false);

    // Restore an existing guest ID or create a new one
    await getOrCreateGuestId();

    console.log("User logged out successfully");
  } catch (error) {
    console.log("Logout error:", error);
    throw error;
  }
};

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isBootstrapping,
        session,
        user: session?.user ?? null,
        address: session?.address ?? null,
        permissions: session?.permissions ?? [],
        accessToken: session?.accessToken ?? null,
        refreshToken: session?.refreshToken ?? null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
