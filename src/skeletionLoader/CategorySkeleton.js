
import React, { useEffect, useRef } from "react";

import {
  Animated,
  StyleSheet,
  View,
} from "react-native";

const SkeletonBlock = ({ style }) => {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        style,
        { opacity },
      ]}
    />
  );
};

export default function CategorySkeleton() {
  return (
    <View style={styles.container}>

      {/* Department tabs */}
      <SkeletonBlock style={styles.departmentSkeleton} />

      {/* Search */}
      <SkeletonBlock style={styles.searchSkeleton} />

      {/* Section heading */}
      <View style={styles.headingRow}>
        <SkeletonBlock style={styles.headingSkeleton} />
        <SkeletonBlock style={styles.smallLabelSkeleton} />
      </View>

      {/* Category cards */}
      {[1, 2, 3].map((item) => (
        <View key={item} style={styles.categoryCard}>

          {/* Category header */}
          <View style={styles.categoryHeader}>
            <View style={{ flex: 1 }}>
              <SkeletonBlock style={styles.categoryTitleSkeleton} />
              <SkeletonBlock style={styles.categoryCountSkeleton} />
            </View>

            <SkeletonBlock style={styles.circleSkeleton} />
          </View>

          {/* Subcategory grid */}
          <View style={styles.grid}>
            {[1, 2, 3, 4].map((sub) => (
              <View key={sub} style={styles.subcategorySkeleton}>
                <SkeletonBlock style={styles.subcategoryTitleSkeleton} />
                <SkeletonBlock style={styles.subcategoryDescSkeleton} />
              </View>
            ))}
          </View>

        </View>
      ))}

      {/* Concierge */}
      <View style={styles.conciergeSkeleton}>
        <SkeletonBlock style={styles.conciergeLabelSkeleton} />
        <SkeletonBlock style={styles.conciergeTitleSkeleton} />
        <SkeletonBlock style={styles.conciergeTextSkeleton} />
        <SkeletonBlock style={styles.conciergeButtonSkeleton} />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 15,
  },

  skeleton: {
    backgroundColor: "#DCDDE0",
    borderRadius: 10,
  },

  departmentSkeleton: {
    height: 48,
    borderRadius: 30,
    marginBottom: 18,
  },

  searchSkeleton: {
    height: 50,
    borderRadius: 30,
    marginBottom: 26,
  },

  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },

  headingSkeleton: {
    width: 155,
    height: 27,
  },

  smallLabelSkeleton: {
    width: 90,
    height: 11,
  },

  categoryCard: {
    backgroundColor: "#F0F0F2",
    borderRadius: 19,
    padding: 12,
    marginBottom: 16,
  },

  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  categoryTitleSkeleton: {
    height: 20,
    width: 130,
  },

  categoryCountSkeleton: {
    height: 9,
    width: 90,
    marginTop: 9,
  },

  circleSkeleton: {
    width: 36,
    height: 36,
    borderRadius: 20,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  subcategorySkeleton: {
    width: "48%",
    flexGrow: 1,
    flexBasis: "45%",
    height: 82,
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    padding: 14,
    justifyContent: "center",
  },

  subcategoryTitleSkeleton: {
    height: 14,
    width: "75%",
  },

  subcategoryDescSkeleton: {
    height: 10,
    width: "90%",
    marginTop: 12,
  },

  conciergeSkeleton: {
    marginTop: 15,
    backgroundColor: "#E6E2E1",
    borderRadius: 20,
    padding: 22,
  },

  conciergeLabelSkeleton: {
    width: 125,
    height: 17,
    borderRadius: 20,
  },

  conciergeTitleSkeleton: {
    width: 190,
    height: 22,
    marginTop: 18,
  },

  conciergeTextSkeleton: {
    width: "95%",
    height: 12,
    marginTop: 12,
  },

  conciergeButtonSkeleton: {
    width: 180,
    height: 36,
    borderRadius: 25,
    marginTop: 18,
  },
});
