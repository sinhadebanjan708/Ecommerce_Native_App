
import { globalAlertOpen, globalAlertClose } from "./slices/notificationSlice";

let confirmationResolver = null;

export const showGlobalConfirm = (dispatch, options = {}) => {
  // Close any previously pending confirmation
  if (confirmationResolver) {
    confirmationResolver(false);
    confirmationResolver = null;
  }

  return new Promise((resolve) => {
    confirmationResolver = resolve;

    dispatch(
      globalAlertOpen({
        type: options.type ?? "warning",
        mode: "confirm",
        title: options.title ?? "Are you sure?",
        message: options.message ?? "Do you want to continue?",

        cancelText: options.cancelText ?? "Cancel",
        confirmText: options.confirmText ?? "Confirm",

        confirmColor: options.confirmColor ?? "#DC2626",
        cancelColor: options.cancelColor ?? "#F5F5F5",
      })
    );
  });
};

export const settleGlobalConfirm = (result) => {
  if (confirmationResolver) {
    confirmationResolver(result);
    confirmationResolver = null;
  }
};

export const closeGlobalConfirm = (dispatch) => {
  settleGlobalConfirm(false);
  dispatch(globalAlertClose());
};
