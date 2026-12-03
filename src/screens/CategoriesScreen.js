import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  LayoutAnimation,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Image } from "react-native";
import { departmentResponse } from "../data/categoryData";
import { getAuthSession } from "../utils/authStorage";
import CategoriesSkeleton from "../skeletionLoader/CategorySkeleton";
import * as actions from "../redux/actions";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
const IMAGE_BASE_URL = "https://placard-riverbank-paternity.ngrok-free.dev/api/ecommerce";


export default function CategoriesScreen({ navigation }) {
  const dispatch = useDispatch();

  // Categories for the currently selected department (from Redux)
  const departmentCategoryList = useSelector(
    (state) => state.category.departmentList
  );

  // Optional: if you later store loading in Redux
  const isCategoriesLoading = useSelector(
    (state) => state.category?.loading ?? false
  );

  const [departments, setDepartments] = useState([]);
  const [activeDepartment, setActiveDepartment] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  // ---------- Load session ----------
  useEffect(() => {
    const loadSession = async () => {
      const savedSession = await getAuthSession();
      console.log("Access Token:", savedSession?.accessToken);
      console.log("Refresh Token:", savedSession?.refreshToken);
      console.log("User:", savedSession?.user);
      setSession(savedSession);
    };
    loadSession();
  }, []);

  // ---------- Load departments (still from dummy for now) ----------
  useEffect(() => {
    const loadDepartments = async () => {
      setLoading(true);

      // Simulate small delay or replace with real departments API later
      await new Promise((resolve) => setTimeout(resolve, 600));

      const departmentList = departmentResponse?.data || [];
      setDepartments(departmentList);

      if (departmentList.length > 0) {
        const initialId = departmentList[0].id;
        setActiveDepartment(initialId);

        // Fetch categories for the first department
        dispatch(actions.fetchBrowserByDeptId(initialId));
      }

      setLoading(false);
    };

    loadDepartments();
  }, [dispatch]);

  // ---------- Categories come from Redux ----------
  // departmentCategoryList can be either the array itself or { data: [...] }
  const categories = useMemo(() => {
    if (!departmentCategoryList) return [];

    if (Array.isArray(departmentCategoryList)) {
      return departmentCategoryList;
    }

    if (Array.isArray(departmentCategoryList.data)) {
      return departmentCategoryList.data;
    }

    return [];
  }, [departmentCategoryList]);

  // ---------- Department change ----------
  const handleDepartmentChange = (departmentId) => {
    if (departmentId === activeDepartment) return;

    setActiveDepartment(departmentId);
    setExpandedCategory(null);
    setSearch("");

    // Fetch categories for the selected department
    dispatch(actions.fetchBrowserByDeptId(departmentId));
  };

  // ---------- Accordion ----------
  const toggleAccordion = (categoryId) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedCategory((prev) => (prev === categoryId ? null : categoryId));
  };

  // ---------- Search (categories + subcategories) ----------
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return categories;

    return categories
      .map((category) => {
        const categoryMatches = category.categoryName
          ?.toLowerCase()
          .includes(query);

        const matchingSubcategories = (category.subcategories || []).filter(
          (sub) =>
            sub.subcategoryName?.toLowerCase().includes(query)
        );

        if (categoryMatches) return category;

        if (matchingSubcategories.length > 0) {
          return {
            ...category,
            subcategories: matchingSubcategories,
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [categories, search]);

  // Auto-expand when only one category matches search
  useEffect(() => {
    if (search.trim() && filteredCategories.length === 1) {
      setExpandedCategory(filteredCategories[0].id);
    }
  }, [search, filteredCategories]);
const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${IMAGE_BASE_URL}/${path}`;
};
  // ---------- Navigation ----------
  const handleSubcategoryPress =async (subcategory) => {
    if (navigation) {
        // fetch variant by sub category API
      await dispatch(actions.fetchProductVariantBySubCategory(subcategory.id))
      navigation.navigate("BrowseSubcategoryScreen", {
        subcategoryId: subcategory.id,
        subcategoryName: subcategory.subcategoryName,
        slug: subcategory.slug,
      });
    } else {
      Alert.alert("Subcategory selected", subcategory.subcategoryName);
    }
  };

  // ---------- Render helpers ----------
  const renderDepartmentTabs = () => (
    <View style={styles.departmentTabs}>
      {departments.map((department) => {
        const active = activeDepartment === department.id;

        return (
          <Pressable
            key={department.id}
            onPress={() => handleDepartmentChange(department.id)}
            style={[
              styles.departmentTab,
              active && styles.activeDepartmentTab,
            ]}
          >
            <Text
              style={[
                styles.departmentText,
                active && styles.activeDepartmentText,
              ]}
            >
              {department.departmentName}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

// ---------- Subcategory (matches design – text only pills) ----------
const renderSubcategory = (subcategory) => (
  <Pressable
    key={subcategory.id}
    onPress={() => handleSubcategoryPress(subcategory)}
    style={styles.subcategoryCard}
  >
    <View style={styles.subcategoryHeader}>
      <Text style={styles.subcategoryName} numberOfLines={1}>
        {subcategory.subcategoryName}
      </Text>
      <Text style={styles.arrow}>↗</Text>
    </View>

    <Text numberOfLines={2} style={styles.subcategoryDescription}>
      {subcategory.description || "Tap to explore"}
    </Text>
  </Pressable>
);

// ---------- Category (matches the design) ----------
const renderCategory = ({ item }) => {
  const expanded = expandedCategory === item.id;
  const subcategories = item.subcategories || [];
  const imageUrl = getImageUrl(item.image);
    console.log('mon j haralo__',imageUrl)
  return (
    <View style={styles.categoryCard}>
      {/* ===== Image area ===== */}
      <Pressable
        onPress={() => toggleAccordion(item.id)}
        style={styles.imageWrapper}
      >
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.categoryImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.categoryImage, styles.imagePlaceholder]} />
        )}

        {/* Dark gradient overlay for text readability */}
        <View style={styles.imageGradient} />

        {/* Top row: STYLES badge + expand button */}
        <View style={styles.imageTopRow}>
          <View style={styles.stylesBadge}>
            <Text style={styles.stylesBadgeText}>
              {subcategories.length} STYLES
            </Text>
          </View>

          <View
            style={[
              styles.expandButton,
              expanded && styles.expandButtonActive,
            ]}
          >
            <Text
              style={[
                styles.expandIcon,
                expanded && styles.expandIconActive,
              ]}
            >
              {expanded ? "⌃" : "⌄"}
            </Text>
          </View>
        </View>

        {/* Bottom overlay text */}
        <View style={styles.imageBottomContent}>
          <View>
            <Text style={styles.categoryLabel}>ESSENTIAL LAYERS</Text>
            <Text style={styles.categoryTitle}>{item.categoryName}</Text>
          </View>

          <Text style={styles.tapToExplore}>Tap to explore</Text>
        </View>
      </Pressable>

      {/* ===== Subcategories (only when expanded) ===== */}
      {expanded && (
        <View style={styles.subcategoryContainer}>
          {subcategories.length > 0 ? (
            <View style={styles.subcategoryGrid}>
              {subcategories.map(renderSubcategory)}
            </View>
          ) : (
            <Text style={styles.emptyText}>No subcategories available.</Text>
          )}
        </View>
      )}
    </View>
  );
};

  // ---------- Loading ----------
  if (loading || isCategoriesLoading) {
    return (
      <SafeAreaView style={styles.screen}>
        <StatusBar barStyle="dark-content" />
        <CategoriesSkeleton />
      </SafeAreaView>
    );
  }

  // ---------- Main UI ----------
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F8FA" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Categories</Text>

        <Pressable>
          <Text style={styles.headerIcon}>⌕</Text>
        </Pressable>

        <Pressable>
          <Text style={styles.headerIcon}>♧</Text>
        </Pressable>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>E</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderDepartmentTabs()}

        {/* Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search categories, fits, fabrics..."
            placeholderTextColor="#929292"
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Text style={styles.clearSearch}>×</Text>
            </Pressable>
          )}
        </View>

        {/* Curated Highlights */}
        <View style={styles.highlightsHeading}>
          <Text style={styles.highlightsTitle}>Curated Highlights</Text>
          <View style={styles.highlightDot} />
          <Text style={styles.liveNow}>LIVE NOW</Text>
        </View>

<ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  style={styles.highlightsScroll}
>
  {/* Card 1 */}
  <View style={styles.highlightCard}>
    <Image
      source={{
        uri: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80",
      }}
      style={styles.highlightImage}
      resizeMode="cover"
    />
    {/* dark overlay so text stays readable */}
    <View style={styles.highlightOverlay} />

    <View style={styles.highlightContent}>
      <Text style={styles.highlightTag}>NEW DROPS</Text>
      <Text style={styles.highlightCardTitle}>Monochrome Fluidity</Text>
      <Text style={styles.highlightDescription}>
        Explore runway staples
      </Text>
    </View>
  </View>

  {/* Card 2 */}
  <View style={styles.highlightCard}>
    <Image
      source={{
        uri: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80",
      }}
      style={styles.highlightImage}
      resizeMode="cover"
    />
    <View style={styles.highlightOverlay} />

    <View style={styles.highlightContent}>
      <Text style={styles.highlightTag}>CLEARANCE</Text>
      <Text style={styles.highlightCardTitle}>Archive Vault</Text>
      <Text style={styles.highlightDescription}>
        Last chance signature pieces
      </Text>
    </View>
  </View>
</ScrollView>

        {/* Section heading */}
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Apparel Grid123</Text>
          <Text style={styles.sectionSubtitle}>
            SHOWING{" "}
            {departments
              .find((d) => d.id === activeDepartment)
              ?.departmentName?.toUpperCase() || ""}
          </Text>
        </View>

        {/* Categories */}
        {filteredCategories.length > 0 ? (
          <FlatList
            data={filteredCategories}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderCategory}
            scrollEnabled={false}
            contentContainerStyle={styles.categoryList}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No categories found</Text>
            <Text style={styles.emptyDescription}>
              Try searching for another category or switch department.
            </Text>
          </View>
        )}

        {/* Concierge */}
        <View style={styles.concierge}>
          <Text style={styles.conciergeLabel}>STYLING CONCIERGE</Text>
          <Text style={styles.conciergeTitle}>Need fit assistance?</Text>
          <Text style={styles.conciergeDescription}>
            Chat directly with an Atelier tailor to find exact measurements.
          </Text>
          <Pressable style={styles.conciergeButton}>
            <Text style={styles.conciergeButtonText}>
              Book complimentary fitting →
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8F8FA",
  },
  // Category image
categoryCard: {
  backgroundColor: "#F0F0F2",
  borderRadius: 22,
  overflow: "hidden",
  marginBottom: 4,
},

imageWrapper: {
  height: 210,
  width: "100%",
  position: "relative",
},

categoryImage: {
  width: "100%",
  height: "100%",
},

imagePlaceholder: {
  backgroundColor: "#D0D0D0",
},

imageGradient: {
  ...StyleSheet.absoluteFillObject,
  backgroundColor: "rgba(0,0,0,0.28)",
},

imageTopRow: {
  position: "absolute",
  top: 14,
  left: 14,
  right: 14,
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

stylesBadge: {
  backgroundColor: "rgba(255,255,255,0.92)",
  paddingHorizontal: 12,
  paddingVertical: 6,
  borderRadius: 20,
},

stylesBadgeText: {
  fontSize: 11,
  fontWeight: "700",
  color: "#171717",
  letterSpacing: 0.3,
},

expandButton: {
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: "rgba(255,255,255,0.92)",
  alignItems: "center",
  justifyContent: "center",
},

expandButtonActive: {
  backgroundColor: "#171717",
},

expandIcon: {
  fontSize: 18,
  color: "#171717",
  fontWeight: "600",
},

expandIconActive: {
  color: "#FFFFFF",
},

imageBottomContent: {
  position: "absolute",
  left: 16,
  right: 16,
  bottom: 18,
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "flex-end",
},

categoryLabel: {
  color: "rgba(255,255,255,0.85)",
  fontSize: 11,
  fontWeight: "600",
  letterSpacing: 1,
  marginBottom: 4,
},

categoryTitle: {
  color: "#FFFFFF",
  fontSize: 28,
  fontWeight: "800",
},

tapToExplore: {
  color: "rgba(255,255,255,0.9)",
  fontSize: 13,
  fontWeight: "500",
},

subcategoryContainer: {
  padding: 12,
  paddingTop: 14,
},

subcategoryGrid: {
  flexDirection: "row",
  flexWrap: "wrap",
  gap: 10,
},

subcategoryCard: {
  width: "48%",
  flexGrow: 1,
  flexBasis: "46%",
  backgroundColor: "#FFFFFF",
  borderRadius: 22,
  paddingHorizontal: 14,
  paddingVertical: 14,
  minHeight: 78,
  justifyContent: "center",
},

subcategoryHeader: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: 4,
},

subcategoryName: {
  flex: 1,
  fontSize: 15,
  fontWeight: "700",
  color: "#171717",
},

arrow: {
  fontSize: 16,
  color: "#999",
  marginLeft: 6,
},

subcategoryDescription: {
  fontSize: 12,
  color: "#888",
  lineHeight: 16,
},

emptyText: {
  color: "#777",
  fontSize: 13,
  paddingVertical: 12,
  textAlign: "center",
},
  header: {
    height: 65,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 21,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#171717",
    marginRight: "auto",
  },
  headerIcon: {
    fontSize: 25,
    color: "#171717",
  },
  avatar: {
    height: 36,
    width: 36,
    borderRadius: 20,
    backgroundColor: "#292929",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 35,
  },
  departmentTabs: {
    height: 48,
    borderRadius: 30,
    backgroundColor: "#E9E9EB",
    padding: 4,
    flexDirection: "row",
    marginBottom: 18,
  },
  departmentTab: {
    flex: 1,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  activeDepartmentTab: {
    backgroundColor: "#000000",
  },
  departmentText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#525252",
  },
  activeDepartmentText: {
    color: "#FFFFFF",
  },
  searchContainer: {
    height: 50,
    borderRadius: 28,
    backgroundColor: "#F0F0F2",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 25,
  },
  searchIcon: {
    fontSize: 22,
    color: "#777777",
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#171717",
  },
  clearSearch: {
    fontSize: 23,
    color: "#777777",
    paddingHorizontal: 5,
  },
  highlightsHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  highlightsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#171717",
  },
  highlightDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
    backgroundColor: "#A34A2D",
    marginLeft: 8,
  },
  liveNow: {
    marginLeft: "auto",
    fontSize: 10,
    fontWeight: "700",
    color: "#A34A2D",
    letterSpacing: 1,
  },
  highlightsScroll: {
    marginHorizontal: -16,
    paddingLeft: 16,
    marginBottom: 25,
  },
  highlightCard: {
    width: 255,
    height: 140,
    borderRadius: 17,
    marginRight: 12,
    padding: 15,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  highlightOne: {
    backgroundColor: "#54534F",
  },
  highlightTwo: {
    backgroundColor: "#81776B",
  },
  highlightTag: {
    alignSelf: "flex-start",
    backgroundColor: "#F3B18D",
    color: "#171717",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 9,
    fontWeight: "800",
    overflow: "hidden",
    marginBottom: 8,
  },
  highlightCardTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  highlightDescription: {
    color: "#FFFFFF",
    fontSize: 12,
    marginTop: 4,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#171717",
  },
  sectionSubtitle: {
    color: "#777777",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.7,
  },
  categoryList: {
    gap: 16,
  },
  categoryCard: {
    backgroundColor: "#F0F0F2",
    borderRadius: 19,
    padding: 12,
  },
  categoryHeader: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryHeading: {
    flex: 1,
  },
  categoryName: {
    fontSize: 19,
    fontWeight: "700",
    color: "#171717",
  },
  categoryCount: {
    color: "#858585",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 5,
  },
  expandButton: {
    width: 36,
    height: 36,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  expandedButton: {
    backgroundColor: "#171717",
  },
  expandIcon: {
    fontSize: 22,
    color: "#171717",
  },
  expandedIcon: {
    color: "#FFFFFF",
  },
  subcategoryContainer: {
    marginTop: 12,
  },
  subcategoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  subcategoryCard: {
    width: "48%",
    flexGrow: 1,
    flexBasis: "45%",
    minHeight: 85,
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    paddingHorizontal: 13,
    paddingVertical: 13,
    justifyContent: "space-between",
  },
  subcategoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subcategoryName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#171717",
  },
  arrow: {
    color: "#777777",
    fontSize: 18,
  },
  subcategoryDescription: {
    color: "#777777",
    fontSize: 11,
    marginTop: 8,
    lineHeight: 16,
  },
  emptyText: {
    color: "#777777",
    fontSize: 13,
    padding: 12,
  },
  emptyContainer: {
    paddingVertical: 45,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#171717",
  },
  emptyDescription: {
    color: "#777777",
    fontSize: 13,
    marginTop: 8,
  },
  concierge: {
    backgroundColor: "#E6E2E1",
    borderRadius: 20,
    padding: 23,
    marginTop: 30,
  },
  conciergeLabel: {
    alignSelf: "flex-start",
    backgroundColor: "#000000",
    color: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    overflow: "hidden",
  },
  conciergeTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#171717",
    marginTop: 16,
  },
  conciergeDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: "#666666",
    marginTop: 5,
  },
  conciergeButton: {
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginTop: 16,
  },
  conciergeButtonText: {
    color: "#171717",
    fontSize: 12,
    fontWeight: "700",
  },
});