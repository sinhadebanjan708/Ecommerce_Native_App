// import React from "react";
// import { SafeAreaProvider } from "react-native-safe-area-context";
// import { AuthProvider } from "./src/context/AuthContext";
// import * as SplashScreen from "expo-splash-screen";
// import RootNavigator from "./src/navigation/RootNavigator";

// SplashScreen.preventAutoHideAsync();

// export default function App() {
//   return (
//     <SafeAreaProvider>
//       <AuthProvider>
//         <RootNavigator />
//       </AuthProvider>
//     </SafeAreaProvider>
//   );
// }

import React, { useEffect } from "react";
import { Provider, useDispatch } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as SplashScreen from "expo-splash-screen";
import AppLoader from "./src/skeletionLoader/AppLoader";
import { store } from "./src/redux/store";
import { bootstrapAuth } from "./src/redux/actions/authAction";
import GlobalSnackbar from "./src/utils/GlobalSnackbar"
import RootNavigator from "./src/navigation/RootNavigator";
import AppAlert from "./src/utils/AppAlert";
import CountsPersistence from "./src/utils/CountsPersistence";

SplashScreen.preventAutoHideAsync();


function AppContent() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(bootstrapAuth());
  }, [dispatch]);

  return  <>
      {/* Navigation */}
      <RootNavigator />
      <CountsPersistence/>
      {/* Global Components */}
      <AppLoader />
      <AppAlert />
      <GlobalSnackbar />
    </>;
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}
