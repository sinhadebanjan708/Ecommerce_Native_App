
import { createSlice } from "@reduxjs/toolkit";


const initialState = {
  session: null,

  token: null,
  refreshToken: null,

  user: null,
  loggedInUser: null,

  address: null,
  permissions: [],
  menus: [],

  isAuthenticated: false,
  isBootstrapping: true,

  status: "idle",
  loading: false,
  error: null,

  availableUser: null,
  emailId: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    loginSuccess: (state, action) => {
      const session = action.payload;

      state.session = session;
        console.log('GTA 6',session)
      state.token = session.accessToken;
      state.refreshToken = session.refreshToken;
      state.accessToken = session.accessToken;

      state.user = session.user;
      state.loggedInUser = session.user;

      state.address = session.addresses;
      state.permissions = session.permissions ?? [];
      state.menus = session.menus ?? [];

      state.isAuthenticated = true;
      state.isBootstrapping = false;

      state.status = "succeeded";
      state.loading = false;
      state.error = null;
    },

    restoreSessionSuccess: (state, action) => {
      const session = action.payload;

      state.session = session;

      state.token = session?.accessToken ?? null;
      state.refreshToken = session?.refreshToken ?? null;

      state.user = session?.user ?? null;
      state.loggedInUser = session?.user ?? null;

      state.address = session?.address ?? null;
      state.permissions = session?.permissions ?? [];
      state.menus = session?.menus ?? [];

      state.isAuthenticated = Boolean(session?.accessToken);
      state.isBootstrapping = false;
    },

    checkUserAvailable: (state, action) => {
      state.availableUser = action.payload;
    },

    storeEmailId: (state, action) => {
      state.emailId = action.payload;
    },
    setGuestUserTrue:(state, action) => {
      state.isGuest = action.payload
    },
    logout: (state) => {
      state.session = null;

      state.token = null;
      state.refreshToken = null;

      state.user = null;
      state.loggedInUser = null;

      state.address = null;
      state.permissions = [];
      state.menus = [];

      state.isAuthenticated = false;

      state.status = "idle";
      state.loading = false;
      state.error = null;

      state.emailId = null;
      state.availableUser = null;
    },

    sessionExpired: (state) => {
      state.session = null;
      state.token = null;
      state.refreshToken = null;
      state.user = null;
      state.loggedInUser = null;
      state.isAuthenticated = false;
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },
});

export const {
  loginSuccess,
  restoreSessionSuccess,
  checkUserAvailable,
  storeEmailId,
  logout,
  sessionExpired,
  clearAuthError,
  setGuestUserTrue
} = authSlice.actions;

export default authSlice.reducer;
