import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { colors } from '../data/theme';

const PulseContext = createContext(null);

/** One shared animation drives every bone, so they all breathe in sync. */
export function SkeletonProvider({ children }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return <PulseContext.Provider value={pulse}>{children}</PulseContext.Provider>;
}

export function Bone({ width, height, radius = 8, style }) {
  const pulse = useContext(PulseContext);
  const opacity = pulse ? pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) : 1;
  return (
    <Animated.View
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.bone, opacity }, style]}
    />
  );
}
