
import React, { useState } from "react";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useSelector } from "react-redux";

import LoginScreen from "../screens/LoginScreen";
import SplashScreen from "../screens/SplashScreen";
import SavedAddressesScreen from "../screens/SavedAddresses";
import BrowseSubcategoryScreen from "../screens/BrowseSubcategoryScreen";
import ShopFrontScreen from "../screens/ShopFrontScreen";

import ProtectedTabNavigator from "./ProtectedTabNavigator";

const Stack = createNativeStackNavigator();

function PublicNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

function PrivateNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="MainTabs"
        component={ProtectedTabNavigator}
      />

      <Stack.Screen
        name="SavedAddresses"
        component={SavedAddressesScreen}
        options={{ animation: "slide_from_right" }}
      />

      <Stack.Screen
        name="ShopFrontScreen"
        component={ShopFrontScreen}
        options={{ animation: "slide_from_right" }}
      />

       <Stack.Screen
        name="BrowseSubcategoryScreen"
        component={BrowseSubcategoryScreen}
        options={{ animation: "slide_from_right" }}
      />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  const [showIntro, setShowIntro] = useState(true);

  const {
    isAuthenticated,
    isBootstrapping,
  } = useSelector((state) => state.auth);

  if (isBootstrapping) {
    return null;
  }

  if (showIntro) {
    return (
      <SplashScreen
        onFinish={() => setShowIntro(false)}
      />
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? (
        <PrivateNavigator />
      ) : (
        <PublicNavigator />
      )}
    </NavigationContainer>
  );
}
