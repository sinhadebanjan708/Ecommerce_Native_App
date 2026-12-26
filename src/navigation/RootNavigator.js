import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useSelector } from "react-redux";

import LoginScreen from "../screens/LoginScreen";
import SplashScreen from "../screens/SplashScreen";
import ProtectedTabNavigator from "./ProtectedTabNavigator";

const Stack = createNativeStackNavigator();

function PublicNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
  );
}

function PrivateNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={ProtectedTabNavigator} />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  const [showIntro, setShowIntro] = useState(true);

  const {
    isAuthenticated,
    isGuest,
    isBootstrapping,
  } = useSelector((state) => state.auth);

  if (isBootstrapping) {
    return null;
  }

  if (showIntro) {
    return <SplashScreen onFinish={() => setShowIntro(false)} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
      >
        {isAuthenticated || isGuest ? (
          <Stack.Screen
            name="Private"
            component={PrivateNavigator}
          />
        ) : (
          <Stack.Screen
            name="Public"
            component={PublicNavigator}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}