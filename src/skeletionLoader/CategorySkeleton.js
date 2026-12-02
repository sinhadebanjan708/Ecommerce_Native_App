import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';

const { width } = Dimensions.get('window');

// ---------- Shimmer Block (pure RN) ----------
const Shimmer = ({ style }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const opacity = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.75],
  });

  return (
    <Animated.View style={[styles.shimmerBase, style, { opacity }]} />
  );
};

// ---------- Reusable Category Block ----------
function CategoryBlockSkeleton({ showExtraPill = false }) {
  return (
    <View style={styles.categoryBlock}>
      <Shimmer style={styles.categoryImage} />

      <View style={styles.categoryTitleArea}>
        <Shimmer style={{ width: 90, height: 12, borderRadius: 4, marginBottom: 6 }} />
        <Shimmer style={{ width: 130, height: 22, borderRadius: 6 }} />
      </View>

      <View style={styles.pillsGrid}>
        <Shimmer style={styles.pill} />
        <Shimmer style={styles.pill} />
        <Shimmer style={styles.pill} />
        <Shimmer style={styles.pill} />
        {showExtraPill && <Shimmer style={[styles.pill, { width: '48%' }]} />}
      </View>
    </View>
  );
}

// ---------- Main Skeleton ----------
export default function CategoriesSkeleton() {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Shimmer style={styles.headerTitle} />
        <View style={styles.headerRight}>
          <Shimmer style={styles.iconCircle} />
          <Shimmer style={styles.iconCircle} />
          <Shimmer style={styles.avatar} />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Women / Men Tabs */}
        <View style={styles.tabsRow}>
          <Shimmer style={[styles.tab, { width: 110 }]} />
          <Shimmer style={[styles.tab, { width: 90, opacity: 0.6 }]} />
        </View>

        {/* Search Bar */}
        <Shimmer style={styles.searchBar} />

        {/* Curated Highlights label */}
        <View style={styles.sectionHeader}>
          <Shimmer style={{ width: 140, height: 16, borderRadius: 6 }} />
          <Shimmer style={{ width: 60, height: 14, borderRadius: 6 }} />
        </View>

        {/* Curated Cards */}
        <View style={styles.curatedRow}>
          <Shimmer style={styles.curatedCard} />
          <Shimmer style={[styles.curatedCard, { width: width * 0.42 }]} />
        </View>

        {/* Apparel Grid label */}
        <View style={[styles.sectionHeader, { marginTop: 28 }]}>
          <Shimmer style={{ width: 120, height: 18, borderRadius: 6 }} />
          <Shimmer style={{ width: 90, height: 12, borderRadius: 6 }} />
        </View>

        <CategoryBlockSkeleton />
        <CategoryBlockSkeleton />
        <CategoryBlockSkeleton showExtraPill />

        {/* Styling Concierge */}
        <View style={styles.conciergeCard}>
          <Shimmer style={{ width: 110, height: 14, borderRadius: 8, marginBottom: 12 }} />
          <Shimmer style={{ width: '70%', height: 18, borderRadius: 6, marginBottom: 8 }} />
          <Shimmer style={{ width: '90%', height: 14, borderRadius: 6, marginBottom: 16 }} />
          <Shimmer style={{ width: 180, height: 36, borderRadius: 20 }} />
        </View>
      </ScrollView>

      {/* Bottom Tab Bar */}
      <View style={styles.tabBar}>
        {[1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={styles.tabItem}>
            <Shimmer style={styles.tabIcon} />
            <Shimmer style={styles.tabLabel} />
          </View>
        ))}
      </View>
    </View>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 54,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  headerTitle: {
    width: 100,
    height: 20,
    borderRadius: 6,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },

  tabsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
    marginBottom: 16,
  },
  tab: {
    height: 40,
    borderRadius: 22,
  },

  searchBar: {
    height: 48,
    borderRadius: 24,
    marginBottom: 24,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  curatedRow: {
    flexDirection: 'row',
    gap: 12,
  },
  curatedCard: {
    width: width * 0.55,
    height: 150,
    borderRadius: 18,
  },

  categoryBlock: {
    marginBottom: 28,
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    paddingBottom: 16,
  },
  categoryImage: {
    width: '100%',
    height: 180,
  },
  categoryTitleArea: {
    position: 'absolute',
    left: 16,
    bottom: 100,
  },
  pillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 14,
    marginTop: 14,
  },
  pill: {
    width: '47%',
    height: 52,
    borderRadius: 14,
  },

  conciergeCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginTop: 8,
  },

  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 70,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingBottom: 8,
  },
  tabItem: {
    alignItems: 'center',
    gap: 6,
  },
  tabIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
  },
  tabLabel: {
    width: 36,
    height: 8,
    borderRadius: 4,
  },

  shimmerBase: {
    backgroundColor: '#E8E8EC',
  },
});