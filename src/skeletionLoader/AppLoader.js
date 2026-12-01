
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Modal,
} from "react-native";

import { useSelector } from "react-redux";

const AppLoader = () => {
  const {
    isOpen,
    message,
    fullScreen,
    overlay,
    size,
  } = useSelector((state) => state.global);

  const rotation = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.75)).current;
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    if (!isOpen) return;

    const rotateAnimation = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(pulse, {
            toValue: 1,
            duration: 650,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 650,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(pulse, {
            toValue: 0.75,
            duration: 650,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.4,
            duration: 650,
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    rotateAnimation.start();
    pulseAnimation.start();

    return () => {
      rotateAnimation.stop();
      pulseAnimation.stop();
    };
  }, [isOpen, rotation, pulse, opacity]);

  if (!isOpen) return null;

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const loader = (
    <View style={styles.content}>
      <View
        style={[
          styles.loader,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.outerRing,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              transform: [{ rotate: spin }],
            },
          ]}
        />

        <View
          style={[
            styles.innerRing,
            {
              width: size * 0.7,
              height: size * 0.7,
              borderRadius: size,
            },
          ]}
        />

        <Animated.View
          style={[
            styles.centerDot,
            {
              opacity,
              transform: [{ scale: pulse }],
            },
          ]}
        />
      </View>

      {!!message && (
        <Text style={styles.message}>{message}</Text>
      )}

      <View style={styles.dots}>
        <View style={styles.dot} />
        <View style={[styles.dot, styles.middleDot]} />
        <View style={styles.dot} />
      </View>
    </View>
  );

  if (overlay || fullScreen) {
    return (
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.overlay}>
          {loader}
        </View>
      </Modal>
    );
  }

  return loader;
};

const styles = StyleSheet.create({
  content: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  loader: {
    alignItems: "center",
    justifyContent: "center",
  },
  outerRing: {
    position: "absolute",
    borderWidth: 3,
    borderColor: "#E5E5E5",
    borderTopColor: "#111111",
    borderRightColor: "#111111",
  },
  innerRing: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "#D8D8D8",
  },
  centerDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#111111",
  },
  message: {
    marginTop: 18,
    color: "#171717",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 1.2,
  },
  dots: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 5,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#999999",
  },
  middleDot: {
    backgroundColor: "#111111",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.94)",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default AppLoader;
