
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

import {
  departmentResponse,
  categoryResponses,
} from "../data/categoryData";
import { logoutUser } from "../api/authApi";
import { getAuthSession } from "../utils/authStorage";
import { useAuth } from "../context/AuthContext";
import CategorySkeleton from "../skeletionLoader/CategorySkeleton";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function CategoriesScreen({ navigation }) {
     const { user, logout } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [activeDepartment, setActiveDepartment] = useState(null);

  const [categories, setCategories] = useState([]);

  const [expandedCategory, setExpandedCategory] = useState(null);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);


    const [session, setSession] = useState(null);
  
    useEffect(() => {
       
      const loadSession = async () => {
        const savedSession = await getAuthSession();
  
        console.log("Access Token:", savedSession.accessToken);
        console.log("Refresh Token:", savedSession.refreshToken);
        console.log("User:", savedSession.user);
        console.log("Address:", savedSession.address);
        console.log("Permissions:", savedSession.permissions);
        setSession(savedSession);
      };
  
      loadSession();
    }, []);

  // Simulate API response using dummy JSON
  useEffect(() => {
    const loadDummyData = async () => {
      setLoading(true);

      await new Promise((resolve) =>
        setTimeout(resolve, 1600)
      );

      const departmentList = departmentResponse.data;

      setDepartments(departmentList);

      const initialDepartment = departmentList[0];

      setActiveDepartment(initialDepartment.id);

      setCategories(
        categoryResponses[initialDepartment.id].data
      );

      setLoading(false);
    };

    loadDummyData();
  }, []);

  // Department selection
  const handleDepartmentChange = (departmentId) => {
    setActiveDepartment(departmentId);

    setCategories(
      categoryResponses[departmentId]?.data || []
    );

    setExpandedCategory(null);
    setSearch("");
  };

  // Accordion
  const toggleAccordion = (categoryId) => {
    LayoutAnimation.configureNext(
      LayoutAnimation.Presets.easeInEaseOut
    );

    setExpandedCategory((previous) =>
      previous === categoryId ? null : categoryId
    );
  };

  // Search categories and subcategories
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories
      .map((category) => {
        const categoryMatches =
          category.categoryName.toLowerCase().includes(query);

        const matchingSubcategories =
          category.subcategories.filter((subcategory) =>
            subcategory.subcategoryName
              .toLowerCase()
              .includes(query)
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

  // Automatically open matching categories during search
  useEffect(() => {
    if (search.trim() && filteredCategories.length === 1) {
      setExpandedCategory(filteredCategories[0].id);
    }
  }, [search, filteredCategories]);

  const handleSubcategoryPress = (subcategory) => {
    navigation?.navigate("ProductListing", {
      subcategoryId: subcategory.id,
      subcategoryName: subcategory.subcategoryName,
    });

    if (!navigation) {
      Alert.alert(
        "Subcategory selected",
        subcategory.subcategoryName
      );
    }
  };

  const renderDepartmentTabs = () => (
    <View style={styles.departmentTabs}>
      {departments.map((department) => {
        const active = activeDepartment === department.id;

        return (
          <Pressable
            key={department.id}
            onPress={() =>
              handleDepartmentChange(department.id)
            }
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

  const renderSubcategory = (subcategory) => (
    <Pressable
      key={subcategory.id}
      onPress={() => handleSubcategoryPress(subcategory)}
      style={styles.subcategoryCard}
    >
      <View style={styles.subcategoryHeader}>
        <Text style={styles.subcategoryName}>
          {subcategory.subcategoryName}
        </Text>

        <Text style={styles.arrow}>↗</Text>
      </View>

      <Text
        numberOfLines={2}
        style={styles.subcategoryDescription}
      >
        {subcategory.description}
      </Text>
    </Pressable>
  );

  const renderCategory = ({ item }) => {
    const expanded = expandedCategory === item.id;

    return (
      <View style={styles.categoryCard}>

        {/* Category accordion header */}
        <Pressable
          onPress={() => toggleAccordion(item.id)}
          style={styles.categoryHeader}
        >
          <View style={styles.categoryHeading}>
            <Text style={styles.categoryName}>
              {item.categoryName}
            </Text>

            <Text style={styles.categoryCount}>
              {item.styleCount} STYLES
            </Text>
          </View>

          <View
            style={[
              styles.expandButton,
              expanded && styles.expandedButton,
            ]}
          >
            <Text
              style={[
                styles.expandIcon,
                expanded && styles.expandedIcon,
              ]}
            >
              {expanded ? "−" : "⌄"}
            </Text>
          </View>
        </Pressable>

        {/* Subcategories */}
        {expanded && (
          <View style={styles.subcategoryContainer}>
            {item.subcategories.length > 0 ? (
              <View style={styles.subcategoryGrid}>
                {item.subcategories.map(renderSubcategory)}
              </View>
            ) : (
              <Text style={styles.emptyText}>
                No subcategories available.
              </Text>
            )}
          </View>
        )}

      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <StatusBar barStyle="dark-content" />
        <CategorySkeleton />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F8F8FA"
      />

      {/* Top navigation */}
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
        {/* Department tabs */}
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

        {/* Curated highlights */}
        <View style={styles.highlightsHeading}>
          <Text style={styles.highlightsTitle}>
            Curated Highlights
          </Text>

          <View style={styles.highlightDot} />

          <Text style={styles.liveNow}>LIVE NOW</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.highlightsScroll}
        >
          <View style={[styles.highlightCard, styles.highlightOne]}>
            <Text style={styles.highlightTag}>NEW DROPS</Text>
            <Text style={styles.highlightCardTitle}>
              Monochrome Fluidity
            </Text>
            <Text style={styles.highlightDescription}>
              Explore runway staples
            </Text>
          </View>

          <View style={[styles.highlightCard, styles.highlightTwo]}>
            <Text style={styles.highlightTag}>CLEARANCE</Text>
            <Text style={styles.highlightCardTitle}>
              Archive Vault
            </Text>
            <Text style={styles.highlightDescription}>
              Last chance signature pieces
            </Text>
          </View>
        </ScrollView>

        {/* Categories heading */}
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>
            Apparel Grid
          </Text>

          <Text style={styles.sectionSubtitle}>
            SHOWING{" "}
            {departments.find(
              (department) => department.id === activeDepartment
            )?.departmentName?.toUpperCase()}
          </Text>
        </View>

        {/* Category accordions */}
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
            <Text style={styles.emptyTitle}>
              No categories found
            </Text>
            <Text style={styles.emptyDescription}>
              Try searching for another category.
            </Text>
          </View>
        )}

        {/* Styling concierge */}
        <View style={styles.concierge}>
          <Text style={styles.conciergeLabel}>
            STYLING CONCIERGE
          </Text>

          <Text style={styles.conciergeTitle}>
            Need fit assistance?
          </Text>

          <Text style={styles.conciergeDescription}>
            Chat directly with an Atelier tailor to find exact
            measurements.
          </Text>

          <Pressable style={styles.conciergeButton}>
            <Text style={styles.conciergeButtonText}>
              Book complimentary fitting →
            </Text>
          </Pressable>
        </View>

      </ScrollView>
      <Pressable
        onPress={async () => {
          try {
            console.log("Starting logout...");
      
            try {
              await logoutUser(session.refreshToken);
              console.log("Backend logout successful");
            } catch (apiError) {
              console.log(
                "Backend logout failed:",
                apiError.response?.data || apiError.message
              );
            }
      
            console.log("Calling AuthContext logout...");
            await logout();
      
            console.log("Local logout completed");
          } catch (error) {
            console.log("Logout error:", error.message);
          }
        }}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8F8FA",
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
