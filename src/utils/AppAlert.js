
import React, { useEffect, useRef } from "react";

import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Animated,
  Easing,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";

import { globalAlertClose } from "../redux/slices/notificationSlice";
import { settleGlobalConfirm } from "../redux/notificationController";

const ALERT_CONFIG = {
  success: {
    icon: "checkmark-circle",
    color: "#16A34A",
    background: "#DCFCE7",
    defaultTitle: "Success!",
  },
  error: {
    icon: "close-circle",
    color: "#DC2626",
    background: "#FEE2E2",
    defaultTitle: "Something went wrong",
  },
  info: {
    icon: "information-circle",
    color: "#2563EB",
    background: "#DBEAFE",
    defaultTitle: "Information",
  },
  warning: {
    icon: "warning",
    color: "#D97706",
    background: "#FEF3C7",
    defaultTitle: "Warning",
  },
};

const AppAlert = () => {
  const dispatch = useDispatch();

const {
  visible,
  type,
  mode,
  title,
  message,
  buttonText,
  cancelText,
  confirmText,
  cancelColor,
  confirmColor,
    showButton,
     autoClose,
  duration,
} = useSelector((state) => state.notification);


  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const config = ALERT_CONFIG[type] || ALERT_CONFIG.info;

  useEffect(() => {
    if (visible) {
      scale.setValue(0.85);
      opacity.setValue(0);

      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          tension: 65,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, scale, opacity]);

  useEffect(() => {
  if (!visible || !autoClose) return;

  const timer = setTimeout(() => {
    dispatch(globalAlertClose());
  }, duration || 2000);

  return () => clearTimeout(timer);
}, [visible, autoClose, duration, dispatch]);

const closeAlert = () => {
  if (mode === "confirm") {
    settleGlobalConfirm(false);
  }

  dispatch(globalAlertClose());
};

const handleConfirm = () => {
  if (mode === "confirm") {
    settleGlobalConfirm(true);
  }

  dispatch(globalAlertClose());
};

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={closeAlert}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.modalContainer,
            {
              opacity,
              transform: [{ scale }],
            },
          ]}
        >
          {/* Icon */}
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: config.background },
            ]}
          >
            <Ionicons
              name={config.icon}
              size={48}
              color={config.color}
            />
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {title || config.defaultTitle}
          </Text>

          {/* Message */}
          {!!message && (
            <Text style={styles.message}>
              {message}
            </Text>
          )}

          {/* Button */}
          {showButton &&
           (
          mode === "confirm" ? (
  <View style={styles.buttonContainer}>

    {/* Reject / Cancel action */}
    <Pressable
      onPress={closeAlert}
      style={[
        styles.cancelButton,
        { backgroundColor: cancelColor },
      ]}
    >
      <Text style={styles.cancelButtonText}>
        {cancelText}
      </Text>
    </Pressable>

    {/* Confirm / Execute action */}
    <Pressable
      onPress={handleConfirm}
      style={[
        styles.confirmButton,
        { backgroundColor: confirmColor },
      ]}
    >
      <Text style={styles.confirmButtonText}>
        {confirmText}
      </Text>
    </Pressable>

  </View>
) : (
  <Pressable
    onPress={closeAlert}
    style={[
      styles.button,
      { backgroundColor: config.color },
    ]}
  >
    <Text style={styles.buttonText}>
      {buttonText || "Continue"}
    </Text>
  </Pressable>
))
}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.48)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  buttonContainer: {
  flexDirection: "row",
  width: "100%",
  gap: 12,
  marginTop: 5,
},

cancelButton: {
  flex: 1,
  height: 50,
  borderRadius: 14,
  justifyContent: "center",
  alignItems: "center",
},

cancelButtonText: {
  color: "#404040",
  fontSize: 14,
  fontWeight: "700",
},

confirmButton: {
  flex: 1,
  height: 50,
  borderRadius: 14,
  justifyContent: "center",
  alignItems: "center",
},

confirmButtonText: {
  color: "#FFFFFF",
  fontSize: 14,
  fontWeight: "700",
},
  modalContainer: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 26,
    paddingHorizontal: 25,
    paddingTop: 32,
    paddingBottom: 25,
    alignItems: "center",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
  },

  iconContainer: {
    width: 86,
    height: 86,
    borderRadius: 43,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  title: {
    fontSize: 21,
    fontWeight: "800",
    color: "#171717",
    textAlign: "center",
    marginBottom: 10,
  },

  message: {
    fontSize: 14,
    lineHeight: 22,
    color: "#737373",
    textAlign: "center",
    marginBottom: 25,
  },

  button: {
    width: "100%",
    height: 50,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
  },

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});

export default AppAlert;
