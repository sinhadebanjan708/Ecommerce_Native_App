import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Bone, SkeletonProvider } from './Skeleton';
import { GRID_GAP, layout, PAD } from '../data/theme';

const { lookbookW, lookbookH, tileW, tileH, designerSize } = layout;

/**
 * Mirrors CategoriesScreen block-for-block: search, trending chips, segmented
 * control, lookbook carousel, designers, 2-col grid, concierge card.
 */
export default function ShopFrontSkeleton({ bottomInset = 0 }) {
  return (
    <SkeletonProvider>
      <ScrollView
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomInset + 24 }}
      >
        {/* search bar */}
        <View style={styles.px}>
          <Bone width="100%" height={48} radius={24} style={{ marginTop: 4 }} />
        </View>

        {/* trending chips */}
        <View style={[styles.row, styles.px, { marginTop: 14, gap: 8 }]}>
          <Bone width={64} height={10} radius={5} />
          <Bone width={86} height={30} radius={15} />
          <Bone width={128} height={30} radius={15} />
          <Bone width={90} height={30} radius={15} />
        </View>

        {/* segmented control */}
        <View style={[styles.px, { marginTop: 18 }]}>
          <Bone width="100%" height={48} radius={24} />
        </View>

        {/* lookbook header */}
        <View style={[styles.row, styles.spread, styles.px, { marginTop: 24, alignItems: 'flex-start' }]}>
          <View>
            <Bone width={120} height={10} radius={5} />
            <Bone width={160} height={22} radius={6} style={{ marginTop: 8 }} />
          </View>
          <Bone width={52} height={13} radius={6} />
        </View>

        {/* lookbook cards (second one bleeds off-screen like the real list) */}
        <View style={[styles.row, { marginTop: 12, gap: 12 }]}>
          <Bone width={lookbookW} height={lookbookH} radius={0} />
          <Bone width={lookbookW} height={lookbookH} radius={0} />
        </View>

        {/* designers */}
        <View style={[styles.row, styles.spread, styles.px, { marginTop: 24 }]}>
          <Bone width={140} height={18} radius={6} />
          <Bone width={56} height={13} radius={6} />
        </View>
        <View style={[styles.row, styles.spread, styles.px, { marginTop: 14 }]}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={{ alignItems: 'center', width: 80 }}>
              <Bone width={designerSize} height={designerSize} radius={designerSize / 2} />
              <Bone width={58} height={10} radius={5} style={{ marginTop: 10 }} />
            </View>
          ))}
        </View>

        {/* category directory header */}
        <View style={[styles.row, styles.spread, styles.px, { marginTop: 28 }]}>
          <View>
            <Bone width={130} height={10} radius={5} />
            <Bone width={170} height={22} radius={6} style={{ marginTop: 8 }} />
          </View>
          <Bone width={36} height={36} radius={12} />
        </View>

        {/* 2-col grid */}
        <View style={[styles.grid, styles.px, { marginTop: 12 }]}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <View key={i} style={{ width: tileW }}>
              <Bone width={tileW} height={tileH} radius={0} />
              <Bone width={tileW * 0.7} height={16} radius={6} style={{ marginTop: 14 }} />
              <Bone width={tileW * 0.55} height={12} radius={6} style={{ marginTop: 8 }} />
            </View>
          ))}
        </View>

        {/* concierge card */}
        <View style={[styles.px, { marginTop: 12 }]}>
          <Bone width="100%" height={210} radius={28} />
        </View>
      </ScrollView>
    </SkeletonProvider>
  );
}

const styles = StyleSheet.create({
  px: { paddingHorizontal: PAD },
  row: { flexDirection: 'row', alignItems: 'center' },
  spread: { justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 26 },
});
