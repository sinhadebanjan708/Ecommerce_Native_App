
import React, { useState } from "react";

import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

export default function GlobalHeader({
  navigation,
  variant = "back-search",
  onSearchSubmit,
  onMicPress,
}) {
  const [searchText, setSearchText] = useState("");

  const handleBack = () => {
    if (navigation?.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      {/* Back arrow: hidden only on ShopFrontScreen */}
      {variant !== "search" && (
        <Pressable
          onPress={handleBack}
          style={styles.backButton}
          hitSlop={10}
        >
          <Ionicons
            name="arrow-back"
            size={23}
            color="#111"
          />
        </Pressable>
      )}

      {/* Global search bar */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={20}
          color="#777"
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search products, brands..."
          placeholderTextColor="#999"
          value={searchText}
          onChangeText={setSearchText}
          returnKeyType="search"
          onSubmitEditing={() =>
            onSearchSubmit?.(searchText.trim())
          }
        />

        {searchText.length > 0 && (
          <Pressable
            onPress={() => setSearchText("")}
            hitSlop={10}
          >
            <Ionicons
              name="close-circle"
              size={19}
              color="#999"
            />
          </Pressable>
        )}

        <View style={styles.searchDivider} />

        <Pressable
          onPress={() => onMicPress?.()}
          style={styles.micButton}
          hitSlop={10}
        >
          <Ionicons
            name="mic-outline"
            size={22}
            color="#222"
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 54,
    marginTop:30,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#EAEAEA",
  },

  backButton: {
    width: 34,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  searchContainer: {
    flex: 1,
    height: 42,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F4F4",
    borderRadius: 12,
    paddingHorizontal: 11,
  },

  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 13,
    color: "#222",
    marginLeft: 8,
    paddingVertical: 0,
  },

  searchDivider: {
    width: 1,
    height: 22,
    backgroundColor: "#D5D5D5",
    marginHorizontal: 8,
  },

  micButton: {
    width: 30,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
