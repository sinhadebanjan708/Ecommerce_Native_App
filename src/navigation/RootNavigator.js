// import React , {useState} from "react";
// import { ActivityIndicator, View } from "react-native";
// import { NavigationContainer } from "@react-navigation/native";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import { useAuth } from "../context/AuthContext";
// import LoginScreen from "../screens/LoginScreen";
// import HomeScreen from "../screens/HomeScreen";
// import SplashScreen from "../screens/SplashScreen";
// import CategoriesScreen from "../screens/CategoriesScreen";

// const Stack = createNativeStackNavigator();

// function PublicNavigator() {
//   return (
//     <Stack.Navigator>
//       <Stack.Screen name="Login" component={LoginScreen} options={{ title: "" }} />
//     </Stack.Navigator>
//   );
// }

// function ProtectedNavigator() {
//   return (
//     <Stack.Navigator>
//       {/* <Stack.Screen name="Home" component={HomeScreen} options={{ title: "Elvero" }} /> */}
//       <Stack.Screen name="Home" component={CategoriesScreen} options={{ title: "Elvero" }} />
//     </Stack.Navigator>
//   );
// }

// export default function RootNavigator() {
//   const [showIntro, setShowIntro] = useState(true);
//   const { isAuthenticated, isBootstrapping } = useAuth();

//   //   React.useEffect(() => {
//   //   if (!isBootstrapping) {
//   //     SplashScreen.hideAsync();
//   //   }
//   // }, [isBootstrapping]);

//     if (isBootstrapping) {
//     return null;
//   }

//   if (showIntro) {
//   return <SplashScreen onFinish={() => setShowIntro(false)} />;
// }

//   // if (isBootstrapping) {
//   //   return (
//   //     <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
//   //       <ActivityIndicator size="large" />
//   //     </View>
//   //   );
//   // }

//   return (
//     <NavigationContainer>
//       {isAuthenticated ? <ProtectedNavigator /> : <PublicNavigator />}
//     </NavigationContainer>
//   );
// }

import React, { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";

import { useAuth } from "../context/AuthContext";

import LoginScreen from "../screens/LoginScreen";
import SplashScreen from "../screens/SplashScreen";

import ProtectedTabNavigator from "./ProtectedTabNavigator";

import { createNativeStackNavigator } from
  "@react-navigation/native-stack";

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

export default function RootNavigator() {
  const [showIntro, setShowIntro] = useState(true);

  const { isAuthenticated, isBootstrapping } = useAuth();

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
        <ProtectedTabNavigator />
      ) : (
        <PublicNavigator />
      )}
    </NavigationContainer>
  );
}
