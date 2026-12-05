
import React, { useEffect } from "react";

import {
  StyleSheet,
  Text,
} from "react-native";

import { Snackbar } from "react-native-paper";

import { useSelector, useDispatch } from "react-redux";

import {
  globalSnackClose,
} from "../redux/slices/notificationSlice";

const GlobalSnackbar = () => {

  const dispatch = useDispatch();

  const {
    visibleSnack,
    message,
    title,
    type,
    showButton,
    autoClose,
    duration,
  } = useSelector((state) => state.notification);

  const handleDismiss = () => {
    dispatch(globalSnackClose());
  };

  // AUTO DISMISS
  useEffect(() => {

    if (!visibleSnack || !autoClose) return;

    const timer = setTimeout(() => {
      dispatch(globalSnackClose());
    }, duration || 2000);

    return () => clearTimeout(timer);

  }, [visibleSnack, autoClose, duration, dispatch]);

  // BACKGROUND COLOR
  const getBackgroundColor = () => {

    switch (type) {
      case "success":
        return "#202020";

      case "error":
        return "#B42318";

      case "warning":
        return "#8A4B08";

      case "info":
        return "#202020";

      default:
        return "#202020";
    }
  };

  return (
    <Snackbar
      visible={visibleSnack}
      onDismiss={handleDismiss}
      duration={Snackbar.DURATION_INDEFINITE}
      action={
        showButton
          ? {
              label: "×",
              onPress: handleDismiss,
              textColor: "#FFFFFF",
            }
          : undefined
      }
      style={[
        styles.snackbar,
        {
          backgroundColor: getBackgroundColor(),
        },
      ]}
      wrapperStyle={styles.wrapper}
    >
      <Text style={styles.message}>
        {message || title || "Notification"}
      </Text>

    </Snackbar>
  );
};

const styles = StyleSheet.create({

  wrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },

  snackbar: {
    borderRadius: 10,
    marginHorizontal: 12,
    elevation: 5,
  },

  message: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
  },

});

export default GlobalSnackbar;
