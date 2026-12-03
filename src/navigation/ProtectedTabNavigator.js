
import React, { useRef, useEffect, useState  } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  useWindowDimensions,
} from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import HomeScreen from "../screens/HomeScreen";
import BrowseScreen from "../screens/CategoriesScreen";
import WishlistScreen from "../screens/WishlistScreen";
import CartScreen from "../screens/CartScreen";
import AccountScreen from "../screens/AccountScreen";
import ShopFrontScreen from "../screens/ShopFrontScreen";

const Tab = createBottomTabNavigator();

const TAB_COUNT = 5;
const INDICATOR_WIDTH = 46;

// Custom animated bottom navigation
function AnimatedTabBar({ state, descriptors, navigation }) {
const [barWidth, setBarWidth] = useState(0);

const tabWidth = barWidth / TAB_COUNT;

const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue:
        state.index * tabWidth +
        (tabWidth - INDICATOR_WIDTH) / 2,
      useNativeDriver: true,
      tension: 100,
      friction: 12,
    }).start();
  }, [state.index, tabWidth]);

useEffect(() => {
  if (!barWidth) return;

  Animated.spring(translateX, {
    toValue:
      state.index * tabWidth +
      (tabWidth - INDICATOR_WIDTH) / 2,
    useNativeDriver: true,
    tension: 100,
    friction: 12,
  }).start();
}, [state.index, barWidth]);

  return (
    <View style={styles.tabBarContainer}
     onLayout={(event) => {
    setBarWidth(event.nativeEvent.layout.width);
  }}
    >
      {/* Sliding black background */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.slidingIndicator,
          {
            transform: [{ translateX }],
          },
        ]}
      />

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];

        const focused = state.index === index;

        const label = options.tabBarLabel ?? options.title ?? route.name;

        const iconName = {
          Shop: "storefront-outline",
          Browse: "grid-outline",
          Saved: "heart-outline",
          Bag: "bag-outline",
          Account: "person-outline",
        }[route.name];

        const badge = options.tabBarBadge;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: "tabLongPress",
            target: route.key,
          });
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={focused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabButton}
          >
            <View style={styles.iconWrapper}>
              <Ionicons
                name={iconName}
                size={23}
                color={focused ? "#FFFFFF" : "#555555"}
              />

              {badge != null && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {badge}
                  </Text>
                </View>
              )}
            </View>

            <Text
              style={[
                styles.tabLabel,
                focused && styles.activeTabLabel,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function ProtectedTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <AnimatedTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: "shift",
      }}
    >
      <Tab.Screen
        name="Shop"
        component={ShopFrontScreen}
        options={{ tabBarLabel: "SHOP" }}
      />

      <Tab.Screen
        name="Browse"
        component={BrowseScreen}
        options={{ tabBarLabel: "BROWSE" }}
      />

      <Tab.Screen
        name="Saved"
        component={WishlistScreen}
        options={{
          tabBarLabel: "SAVED",
          tabBarBadge: 5,
        }}
      />

      <Tab.Screen
        name="Bag"
        component={CartScreen}
        options={{
          tabBarLabel: "BAG",
          tabBarBadge: 3,
        }}
      />

      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{ tabBarLabel: "ACCOUNT" }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
tabBarContainer: {
  height: 78,
  flexDirection: "row",
  backgroundColor: "#FFFFFF",
  position: "relative",
  paddingTop: 5,
  paddingBottom: 5,
  elevation: 5,
  borderTopWidth: 0,
},

slidingIndicator: {
  position: "absolute",
  top: 5,
  width: INDICATOR_WIDTH,
  height: 40,
  borderRadius: 11,
  backgroundColor: "#000000",
},

tabButton: {
  flex: 1,
  height: "100%",
  alignItems: "center",
  justifyContent: "flex-start",
  position: "relative",
  zIndex: 1,
},

iconWrapper: {
  width: 46,
  height: 40,
  marginTop: 0,
  alignItems: "center",
  justifyContent: "center",
},

tabLabel: {
  fontSize: 10,
  fontWeight: "700",
  color: "#555555",
  letterSpacing: 0.5,
  marginTop: 3,
  textAlign: "center",
},

  activeTabLabel: {
    color: "#222222",
  },

  badge: {
    position: "absolute",
    top: -3,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#E5E5E5",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },

  badgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#222222",
  },
});
