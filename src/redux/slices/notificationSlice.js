
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  visible: false,
  type: "success",
  mode: "alert",
  title: "",
  message: "",
  buttonText: "Continue",
  showButton: true,
  cancelText: "Cancel",
  confirmText: "Confirm",
 autoClose: false,
 duration: 2000,
  cancelColor: "#F5F5F5",
  confirmColor: "#DC2626",
};

const notificationSlice = createSlice({
  name: "notification",
  initialState,

  reducers: {
    globalAlertOpen: (state, action) => {
      state.visible = true;
      state.type = action.payload?.type ?? "success";
      state.mode = action.payload?.mode ?? "alert";

      state.title = action.payload?.title ?? "Success";
      state.message = action.payload?.message ?? "";

      state.buttonText = action.payload?.buttonText ?? "Continue";
      state.showButton = action.payload?.showButton ?? true;
      state.cancelText = action.payload?.cancelText ?? "Cancel";
      state.confirmText = action.payload?.confirmText ?? "Confirm";
      state.autoClose = action.payload?.autoClose ?? false;
      state.duration = action.payload?.duration ?? 2000;
      state.cancelColor = action.payload?.cancelColor ?? "#F5F5F5";
      state.confirmColor = action.payload?.confirmColor ?? "#DC2626";
    },
    globalSnackOpen: (state, action) => {
      state.visibleSnack = true; // IMPORTANT

      state.title = action.payload?.title ?? "Success";
      state.message = action.payload?.message ?? "";
      state.type = action.payload?.type ?? "success";

      state.showButton = action.payload?.showButton ?? true;
      state.autoClose = action.payload?.autoClose ?? false;
      state.duration = action.payload?.duration ?? 2000;
    },

    globalSnackClose: (state) => {
      state.visibleSnack = false;
      state.message = "";
      state.title = "Success";
      state.type = "success";
      state.showButton = true;
      state.autoClose = false;
      state.duration = 2000;
    },
    globalAlertClose: (state) => {
      state.visible = false;
      state.mode = "alert";
    },
  },
});

export const {
  globalAlertOpen,
  globalAlertClose,
  globalSnackOpen,
  globalSnackClose
} = notificationSlice.actions;

export default notificationSlice.reducer;
