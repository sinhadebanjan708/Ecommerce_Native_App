import React, { useState,useRef ,useEffect} from 'react';
import {
      Dimensions,
       Animated,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
 ImageBackground,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import ShopFrontSkeleton from '../skeletionLoader/ShopFrontSkeleton';
import { colors, GRID_GAP, layout, PAD } from '../data/theme';
import { ActivityIndicator } from "react-native";
import {
  AVATAR,
  CATEGORIES,
  DESIGNERS,
  GENDER_TABS,
  LOOKBOOKS,
  TABS,
  TRENDING,
} from '../data/data';
import * as SecureStore from "expo-secure-store";
import * as actions from "../redux/actions"
import { useDispatch , useSelector} from 'react-redux';
const { lookbookW, lookbookH, tileW, tileH, designerSize, tabBarH } = layout;
const IMAGE_BASE_URL = "https://placard-riverbank-paternity.ngrok-free.dev/api/ecommerce";
const { width: SCREEN_WIDTH } = Dimensions.get("window");
/* ------------------------------------------------------------------ */
/* small pieces                                                         */
/* ------------------------------------------------------------------ */
const getImageUrl = (path) => {
  if (typeof path !== "string" || !path.trim()) {
    return null;
  }

  if (path.startsWith("http")) {
    return path;
  }

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};
/** Bottom fade for text over photos, built from stacked bands (no gradient dependency). */
function Scrim({
  height = 110,
  steps = 24,
  maxOpacity = 0.3,
}) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.scrim,
        {
          height,
          bottom: 0,
        },
      ]}
    >
      {Array.from({ length: steps }).map((_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            backgroundColor: `rgba(0,0,0,${
              (
                maxOpacity *
                Math.pow((i + 1) / steps, 1.6)
              ).toFixed(3)
            })`,
          }}
        />
      ))}
    </View>
  );
}

// function Header({ onSearch, onBell, onAvatar }) {
//   return (
//     <View style={styles.header}>
//       <Text style={styles.headerTitle}>Categories</Text>
//       <Pressable hitSlop={10} onPress={onSearch}>
//         <Ionicons name="search" size={22} color={colors.ink} />
//       </Pressable>
//       <Pressable hitSlop={10} onPress={onBell}>
//         <Ionicons name="notifications-outline" size={23} color={colors.ink} />
//         <View style={styles.bellDot} />
//       </Pressable>
//       <Pressable onPress={onAvatar}>
//         <Image source={AVATAR} style={styles.avatar} />
//       </Pressable>
//     </View>
//   );
// }

function SearchBar() {
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search-outline" size={20} color={colors.muted} />
      <TextInput
        style={styles.searchInput}
        placeholder="Search designers, collections, garments"
        placeholderTextColor={colors.muted}
        numberOfLines={1}
        returnKeyType="search"
      />
      <Ionicons name="camera-outline" size={21} color={colors.ink} />
      <Ionicons name="mic-outline" size={20} color={colors.ink} style={{ marginLeft: 16 }} />
    </View>
  );
}

function TrendingRow({navigation, list }) {
    const dispatch =useDispatch();
  return (
    <View style={styles.trendingContainer}>

      {/* FIXED LABEL */}
      <Text style={styles.trendingLabel}>
        TRENDING:
      </Text>

      {/* HORIZONTAL SCROLLING CHIPS */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.trendingScrollContent}
        style={styles.trendingScroll}
      >
        {list?.length > 0 &&
          list.map((t) => (
            <Pressable 
             onPress={()=>{
                console.log("TRENDING NAVIGATION TRIGGERED", t.id);
                dispatch(actions.fetchProductVariantBySubCategory(t.id))
                   navigation.navigate("BrowseSubcategoryScreen");
             }}
             key={t.id} style={styles.chip}>
              <Text style={styles.chipText}>
                {t.subcategoryName}
              </Text>
            </Pressable>
          ))}
      </ScrollView>

    </View>
  );
}

function Segmented({ value, onChange }) {
 const dispatch = useDispatch();
  return (
    <View style={styles.segment}>
      {GENDER_TABS?.map((label) => {
        const active = label.id === value;
        return (
          <Pressable
            key={label.id}
            onPress={() => {
                onChange(label.id)
                dispatch(actions.fetchBrowserByDeptId(label.id))
            }}
            style={[styles.segmentItem, active && styles.segmentItemActive]}
          >
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SectionHeader({ eyebrow, title, eyebrowColor, right }) {
  return (
    <View style={styles.sectionHeader}>
      <View>
        <Text style={[styles.eyebrow, eyebrowColor && { color: eyebrowColor }]}>{eyebrow}</Text>
        <Text style={styles.sectionTitleLg}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

function LookbookCarousel({ data }) {
  const flatListRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const timerRef = useRef(null);

  const scrollX = useRef(new Animated.Value(0)).current;

  const CARD_WIDTH = lookbookW;
  const GAP = 24;
  const ITEM_WIDTH = CARD_WIDTH + GAP;

  const goToNext = () => {
    if (!data?.length || data.length <= 1) return;

    const nextIndex = (activeIndex + 1) % data.length;

    flatListRef.current?.scrollToOffset({
      offset: nextIndex * ITEM_WIDTH,
      animated: true,
    });

    setActiveIndex(nextIndex);
  };

  useEffect(() => {
    if (!data || data.length <= 1) return;

    timerRef.current = setInterval(() => {
      goToNext();
    }, 4000);

    return () => clearInterval(timerRef.current);
  }, [activeIndex, data?.length]);

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: true }
  );

  const handleMomentumEnd = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / ITEM_WIDTH);

    setActiveIndex(Math.max(0, Math.min(index, data.length - 1)));
  };

  return (
    <View>
      <Animated.FlatList
        ref={flatListRef}
        data={data}
        horizontal
        keyExtractor={(item, index) =>
          item.id?.toString() || index.toString()
        }
        renderItem={({ item }) => (
          <View style={{ marginRight: GAP,padding:6 }}>
            <LookbookCard item={item} />
          </View>
        )}
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_WIDTH}
        decelerationRate="fast"
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={16}
        getItemLayout={(_, index) => ({
          length: ITEM_WIDTH,
          offset: ITEM_WIDTH * index,
          index,
        })}
      />
    </View>
  );
}
function LookbookCard({ item }) {
  return (
    <ImageBackground
      source={item.image}
      style={{
        width: lookbookW,
        height: lookbookH,
        overflow: "hidden",
        borderRadius: 18,
      }}
      resizeMode="cover"
    >
      <Scrim />

      <View style={styles.lookTag}>
        <Text style={styles.lookTagText}>
          {item.tag}
        </Text>
      </View>

      <View style={styles.lookFooter}>
        <Text style={styles.lookCount}>
          {item.count}
        </Text>

        <Text style={styles.lookTitle} numberOfLines={1}>
          {item.title}
        </Text>
      </View>
    </ImageBackground>
  );
}

function Designers({navigation}) {
  const dispatch = useDispatch();
  const productList = useSelector(
    (state) => state.category.allProductList
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.designersRow}
      nestedScrollEnabled
    >
      {productList?.map((d) => (
        <Pressable
          key={d.id}
          style={styles.designer}
          onPress={() => {
            // console.log("Selected product:", d.id);
              console.log("DESIGNER NAVIGATION TRIGGERED", d.id);
            dispatch(actions.fetchProductVariantByProductId(d.id))
            navigation.navigate("BrowseSubcategoryScreen");
          }}
        >
          <Image
            source={{ uri: getImageUrl(d.image) }}
            style={styles.designerLogo}
            resizeMode="cover"
          />

          <Text style={styles.designerName} numberOfLines={1}>
            {d.productName}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}


function CategoryTile({ item, onPress, navigation }) {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const imageUrl = getImageUrl(item.image);

  const handleCategoryPress = async () => {
    if (isLoading) return;

    try {
      setIsLoading(true);

      // 1. Fetch category product variants and wait for completion
      await dispatch(
        actions.fetchAllProductVariantByCategoryId(item.id)
      );

      // 2. Call your existing callback
      onPress?.(item);
console.log("CATEGORY NAVIGATION TRIGGERED", item.id);
      // 3. Navigate only after successful API response
    navigation.navigate("BrowseSubcategoryScreen", {
    categoryId: item.id,
    categoryName: item.categoryName,
    });
    } catch (error) {
      console.log("Failed to fetch category variants:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Pressable
      onPress={handleCategoryPress}
      disabled={isLoading}
      style={{ width: tileW, opacity: isLoading ? 0.6 : 1 }}
    >
      <View style={{ width: tileW, height: tileH }}>
        <Image
          source={{ uri: imageUrl }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />

        <View style={styles.countBadge}>
          <Text style={styles.countBadgeText}>
            {item.subcategories?.length}
          </Text>
        </View>

        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#FFFFFF" />
          </View>
        )}
      </View>

      <Text style={styles.tileTitle} numberOfLines={1}>
        {item.categoryName}
      </Text>

      <Text style={styles.tileSub} numberOfLines={1}>
        {item.slug}
      </Text>
    </Pressable>
  );
}

function ConciergeCard() {
  return (
    <View style={styles.concierge}>
      <View style={styles.conciergeIcon}>
        <MaterialCommunityIcons name="ruler" size={20} color={colors.concierge} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.eyebrow, { color: colors.concierge, fontWeight: '700' }]}>ATELIER CONCIERGE</Text>
        <Text style={styles.conciergeTitle}>Complimentary Custom Tailoring</Text>
        <Text style={styles.conciergeBody}>
          Precision garment fittings, hem adjustments, and virtual styling sessions with our master tailors.
        </Text>
        <View style={styles.conciergeButtons}>
          <Pressable style={[styles.pill, styles.pillDark]}>
            <Text style={[styles.pillText, { color: colors.white }]}>Book Soho Fitting</Text>
          </Pressable>
          <Pressable style={[styles.pill, styles.pillLight]}>
            <Text style={styles.pillText}>Virtual Session</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function TabBar({ active = 'browse', onChange }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, { height: tabBarH + insets.bottom, paddingBottom: insets.bottom }]}>
      {TABS.map((t) => (
        <Pressable key={t.key} style={styles.tabItem} onPress={() => onChange?.(t.key)}>
          <View>
            <Ionicons name={t.icon} size={24} color={colors.ink} />
            {t.badge ? (
              <View style={[styles.tabBadge, t.badgeDark && styles.tabBadgeDark]}>
                <Text style={[styles.tabBadgeText, t.badgeDark && { color: colors.white }]}>{t.badge}</Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.tabLabel, t.key === active && { fontWeight: '700' }]}>{t.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* screen                                                               */
/* ------------------------------------------------------------------ */

export default function ShopFrontScreen({
  navigation,
  loading = false,
  onCategoryPress,
  onLookbookPress,
  onTabChange,
}) {
    const GUEST_ID_KEY = "guest-id";
   const dispatch = useDispatch()
    const departmentCategoryList = useSelector(
      (state) => state.category.departmentList
    );
     const productList = useSelector(
      (state) => state.category.allProductList
    );
    const subcategoryList = useSelector((state)=>state.category.subcategoryList)
  const [gender, setGender] = useState(1);
  const insets = useSafeAreaInsets();
  const bottomSpace = tabBarH + insets.bottom;
 const [guestId, setGuestId] = useState(null);
 console.log("BROWSE SUBCATEGORY NAVIGATION TRIGGERED");
  console.log('all product list__', productList,departmentCategoryList)
  React.useEffect(() => {
     console.log("Browse screen mounted");
     dispatch(actions.fetchAllProducts())
     dispatch(actions.fetchAllSubcategorylist())
  }, [dispatch])



useEffect(() => {
  const loadGuestId = async () => {
    try {
      const storedGuestId = await SecureStore.getItemAsync(GUEST_ID_KEY);

      setGuestId(storedGuestId);

      console.log("Stored Guest ID:", storedGuestId);
    } catch (error) {
      console.log("Unable to retrieve Guest ID:", error);
    }
  };

  loadGuestId();
}, []);
  

  React.useEffect(() => {
     console.log("Selected gender:", gender);
    if(gender){
        dispatch(actions.fetchBrowserByDeptId(gender))
    }
  }, [gender])
  
  console.log('all list subcategories___',subcategoryList)
  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <StatusBar barStyle="dark-content" />
      {/* <Header /> */}

      <View style={{ flex: 1 }}>
        {loading ? (
          <ShopFrontSkeleton bottomInset={bottomSpace} />
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 0 }}>
            {/* <View style={styles.px}>
              <View style={{ marginTop: 4 }}>
                <SearchBar />
              </View>
            </View> */}

            <TrendingRow navigation={navigation} list ={subcategoryList}/>

            <View style={[styles.px, { marginTop: 18 }]}>
              <Segmented value={gender} onChange={setGender} />
            </View>

            {/* Curated Stories */}
            <View style={[styles.px, { marginTop: 24 }]}>
              <SectionHeader
                eyebrow="EDITORIAL LOOKBOOK"
                eyebrowColor={colors.accent}
                title="Curated Stories"
                right={<Text style={styles.link}>View All</Text>}
              />
            </View>
            {/* <FlatList
            horizontal
            data={LOOKBOOKS}
            keyExtractor={(item) => String(item.id)}
            showsHorizontalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
            renderItem={({ item }) => (
                <LookbookCard item={item} />
            )}
            style={{ marginTop: 12, flexGrow: 0 }}
            contentContainerStyle={{ paddingHorizontal: PAD }}
            snapToInterval={lookbookW + 12}
            decelerationRate="fast"
            /> */}
            <LookbookCarousel data={LOOKBOOKS} />
            {/* Atelier Designers */}
            <View style={[styles.px, styles.designersHeader]}>
              <Text style={styles.sectionTitle}>Atelier Designers</Text>
              <Text style={styles.directory}>Directory</Text>
            </View>
            <View style={styles.px}>
              <Designers navigation ={navigation}/>
            </View>

            {/* Apparel Directory */}
            <View style={[styles.px, { marginTop: 28 }]}>
              <SectionHeader
                eyebrow="EXPLORE BY CATEGORY"
                title="Apparel Directory"
                right={
                  <Pressable style={styles.filterBtn}>
                    <Ionicons name="options-outline" size={20} color={colors.ink} />
                  </Pressable>
                }
              />
            </View>
            <View style={[styles.px, styles.grid]}>
              {departmentCategoryList && departmentCategoryList?.map((c) => (
                <CategoryTile key={c.id} item={c}  navigation={navigation} onPress={onCategoryPress} />
              ))}
            </View>

            <View style={[styles.px, { marginTop: 12 }]}>
              <ConciergeCard />
            </View>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

/* ------------------------------------------------------------------ */
/* styles                                                               */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
//   screen: { flex: 1, backgroundColor: colors.bg },
  screen: {
  flex: 1,
  backgroundColor: "#FFFFFF",
  marginTop: 0,
  paddingTop: 0,
},
  px: { paddingHorizontal: PAD },
loadingOverlay: {
  ...StyleSheet.absoluteFillObject,
  backgroundColor: "rgba(0,0,0,0.4)",
  alignItems: "center",
  justifyContent: "center",
},
trendingContainer: {
  flexDirection: "row",
  alignItems: "center",
  marginTop: 14,
  paddingLeft: 15,
},

trendingLabel: {
  fontSize: 11,
  fontWeight: "800",
  color: "#171717",
  marginRight: 10,
},

trendingScroll: {
  flex: 1,
},

trendingScrollContent: {
  flexDirection: "row",
  alignItems: "center",
  gap: 8,
  paddingRight: 15,
},

chip: {
  paddingHorizontal: 12,
  paddingVertical: 7,
  borderRadius: 20,
  backgroundColor: "#F2F2F2",
},

chipText: {
  fontSize: 11,
  fontWeight: "600",
  color: "#333333",
},
  // header
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: PAD,
    gap: 20,
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: colors.ink, marginRight: -4 },
  bellDot: {
    position: 'absolute',
    top: 0,
    right: 1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.alert,
    borderWidth: 1,
    borderColor: colors.bg,
  },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surface },

  // search
  searchBar: {
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceBorder,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink, paddingVertical: 0 },

  // trending
  trendingRow: { paddingLeft: PAD, paddingRight: PAD, alignItems: 'center', gap: 8 },
  trendingLabel: { fontSize: 10, letterSpacing: 1.2, color: colors.muted, fontWeight: '500', marginRight: 6 },
  chip: { height: 30, borderRadius: 15, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: colors.surface },
  chipText: { fontSize: 13, fontWeight: '500', color: colors.ink },

  // segmented
  segment: { height: 48, borderRadius: 24, backgroundColor: colors.surface, padding: 4, flexDirection: 'row' },
  segmentItem: { flex: 1, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  segmentItemActive: { backgroundColor: colors.ink },
  segmentText: { fontSize: 14, color: '#5E5E5E', fontWeight: '500' },
  segmentTextActive: { color: colors.white, fontWeight: '600' },

  // section headers
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  eyebrow: { fontSize: 10, letterSpacing: 1.1, color: colors.muted, fontWeight: '600' },
  sectionTitleLg: { fontSize: 22, fontWeight: '500', color: colors.ink, marginTop: 4, letterSpacing: -0.2 },
  sectionTitle: { fontSize: 17, fontWeight: '500', color: colors.ink },
  link: { fontSize: 13, fontWeight: '600', color: colors.ink },
  directory: { fontSize: 13, color: colors.muted },

  // lookbook
  scrim: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  lookTag: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
  },
  lookTagText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, color: colors.ink },
  lookFooter: { position: 'absolute', left: 12, right: 12, bottom: 14 },
  lookCount: { fontSize: 10, letterSpacing: 1.3, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },
  lookTitle: { fontSize: 18, fontWeight: '600', color: colors.white, marginTop: 4 },

  // designers
  designersHeader: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  designersRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  designer: { width: 80, alignItems: 'center' },
  designerLogo: {
    width: designerSize,
    height: designerSize,
    borderRadius: designerSize / 2,
    backgroundColor: '#EFEFEA',
    borderWidth: 1,
    borderColor: '#E2E2DC',
  },
  designerName: { fontSize: 11, fontWeight: '500', color: colors.ink, marginTop: 8 },

  // grid
  filterBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: GRID_GAP,
  },
  countBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    minWidth: 30,
    height: 20,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: { fontSize: 10, fontWeight: '700', color: colors.ink },
  tileTitle: { fontSize: 16, color: colors.ink, marginTop: 12, paddingHorizontal: 12 },
  tileSub: { fontSize: 13, color: colors.muted, marginTop: 4, paddingHorizontal: 12, paddingBottom: 12 },

  // concierge
  concierge: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: colors.white,
    borderRadius: 28,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  conciergeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.conciergeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conciergeTitle: { fontSize: 20, fontWeight: '500', color: colors.ink, marginTop: 4, lineHeight: 25 },
  conciergeBody: { fontSize: 14, lineHeight: 20, color: '#6B6B6B', marginTop: 8 },
  conciergeButtons: { flexDirection: 'row', gap: 10, marginTop: 16, flexWrap: 'wrap' },
  pill: { height: 40, borderRadius: 20, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  pillDark: { backgroundColor: colors.ink },
  pillLight: { backgroundColor: colors.surface },
  pillText: { fontSize: 13, fontWeight: '600', color: colors.ink },

  // tab bar
  tabBarWrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
    paddingTop: 10,
  },
  tabItem: { flex: 1, alignItems: 'center', gap: 4 },
  tabLabel: { fontSize: 10, letterSpacing: 0.8, fontWeight: '500', color: colors.ink },
  tabBadge: {
    position: 'absolute',
    top: -6,
    right: -9,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: '#EDEDED',
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeDark: { backgroundColor: colors.ink },
  tabBadgeText: { fontSize: 9, fontWeight: '700', color: colors.ink },
});
