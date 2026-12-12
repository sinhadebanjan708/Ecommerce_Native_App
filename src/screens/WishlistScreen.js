
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Pressable
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import {
  getWishlist,
  createWishlistItem,
  updateWishlistItem,
  deleteWishlistItem,
  addToBag,
  addAllToBag,
} from "../redux/services/wishlistService";
import * as actions from "../redux/actions"
import { useDispatch , useSelector} from "react-redux";
// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const COLORS = {
  background: "#F8F8FA",
  white: "#FFFFFF",
  black: "#1B1B1B",
  text: "#252525",
  secondary: "#777777",
  border: "#E4E4E6",
  grey: "#EEEEF0",
  orange: "#A94720",
  lowStock: "#FFDCD2",
};

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function WishlistScreen({ navigation }) {
 const IMAGE_BASE_URL = "https://placard-riverbank-paternity.ngrok-free.dev/api/ecommerce";
 const wishlistItems= useSelector((state)=>state.wishlist?.wishlistItemsList);
  const [wishlist, setWishlist] = useState([]);
    const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedFilter, setSelectedFilter] = useState("All");

  const [searchVisible, setSearchVisible] = useState(false);
  const [searchText, setSearchText] = useState("");

  const [processingIds, setProcessingIds] = useState([]);
  const [addingAll, setAddingAll] = useState(false);

  const [notice, setNotice] = useState("");

  // --------------------------------------------------
  // GET WISHLIST
  // --------------------------------------------------
    const getImageUrl = (path) => {
  if (typeof path !== "string" || !path.trim()) {
    return null;
  }

  if (path.startsWith("http")) {
    return path;
  }

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};

  const loadWishlist = useCallback(async () => {
    try {
      setLoading(true);

      if (wishlistItems && wishlistItems.length > 0) {
        setWishlist(wishlistItems);
      }else{
        setWishlist([]);
      }
    } catch (error) {
      setNotice(error.message || "Unable to load wishlist");
    } finally {
      setLoading(false);
    }
  }, [wishlistItems]);

// Fetch wishlist from API
useFocusEffect(
  useCallback(() => {
    dispatch(actions.fetchAllWishlistItems());
  }, [dispatch])
);


// Update local state when Redux wishlist changes
useEffect(() => {
  if (wishlistItems && wishlistItems.length > 0) {
    loadWishlist();
  }else{
    loadWishlist();
  }
}, [wishlistItems, loadWishlist]);
console.log('wishlists___',wishlistItems,wishlist)
  // --------------------------------------------------
  // NOTICE
  // --------------------------------------------------

  const showNotice = (message) => {
    setNotice(message);

    // Clear the inline message when another action occurs.
    // The message remains visible until the next interaction.
  };

  // --------------------------------------------------
  // FILTER COUNTS
  // --------------------------------------------------

  const counts = useMemo(() => {
    return {
      all: wishlist.length,

      inStock: wishlist.filter(
        (item) => item.stockStatus === "IN_STOCK"
      ).length,

      lowStock: wishlist.filter(
        (item) => item.stockStatus === "LOW_STOCK"
      ).length,

      outerwear: wishlist.filter(
        (item) => item.category === "Outerwear"
      ).length,
    };
  }, [wishlist]);

  // --------------------------------------------------
  // FILTER WISHLIST
  // --------------------------------------------------

  const filteredWishlist = useMemo(() => {
    let result = [...wishlist];

    if (selectedFilter === "In Stock") {
      result = result.filter(
        (item) => item.stockStatus === "IN_STOCK"
      );
    }

    if (selectedFilter === "Low Stock") {
      result = result.filter(
        (item) => item.stockStatus === "LOW_STOCK"
      );
    }

    if (selectedFilter === "Outerwear") {
      result = result.filter(
        (item) => item.category === "Outerwear"
      );
    }

    if (searchText.trim()) {
      const query = searchText.toLowerCase();

      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.brand.toLowerCase().includes(query) ||
          item.color.toLowerCase().includes(query)
      );
    }

    return result;
  }, [wishlist, selectedFilter, searchText]);

  // --------------------------------------------------
  // FILTER CHIPS
  // --------------------------------------------------

  const filters = [
    {
      label: "All",
      count: counts.all,
    },
    {
      label: "In Stock",
      count: counts.inStock,
    },
    {
      label: "Low Stock",
      count: counts.lowStock,
    },
    {
      label: "Outerwear",
      count: counts.outerwear,
    },
  ];

  // --------------------------------------------------
  // PROCESSING HELPERS
  // --------------------------------------------------

  const setItemProcessing = (id, value) => {
    setProcessingIds((previous) =>
      value
        ? [...previous, id]
        : previous.filter((itemId) => itemId !== id)
    );
  };

  // --------------------------------------------------
  // REMOVE ITEM
  // --------------------------------------------------

  const handleRemoveItem = async (item) => {
    if (processingIds.includes(item.id)) return;

    setItemProcessing(item.id, true);

    try {
      const response = await dispatch(actions.deleteWishlistItem(item.id));

      if (response.success) {
        setWishlist((previous) =>
          previous.filter(
            (savedItem) => savedItem.id !== item.id
          )
        );

        showNotice(`${item.name} removed from wishlist`);
      }
    } catch (error) {
      showNotice(error.message || "Unable to remove item");
    } finally {
      setItemProcessing(item.id, false);
    }
  };

  // --------------------------------------------------
  // ADD ITEM TO BAG
  // --------------------------------------------------

  const handleAddToBag = async (item) => {
    if (processingIds.includes(item.id)) return;

    setItemProcessing(item.id, true);
    console.log('var id___',item.id)
    try {
    //   const response = await addToBag(item);
      const response = await dispatch(actions.addtoCart(item.id));
      await dispatch(actions.fetchAllCartItems())

      if (response.success) {
        showNotice(`${item.name} added to bag`);
       
      }
    } catch (error) {
      showNotice(error.message || "Unable to add item to bag");
    } finally {
      setItemProcessing(item.id, false);
    }
  };

  // --------------------------------------------------
  // ADD ALL TO BAG
  // --------------------------------------------------

  const handleAddAllToBag = async () => {
    if (!wishlist.length || addingAll) return;

    const availableItems = wishlist.filter(
      (item) => item.stock > 0
    );

    if (!availableItems.length) {
      showNotice("No available items to add");
      return;
    }

    try {
      setAddingAll(true);

      const response = await addAllToBag(availableItems);

      if (response.success) {
        showNotice(
          `${availableItems.length} items added to bag`
        );
      }
    } catch (error) {
      showNotice(error.message || "Unable to add items");
    } finally {
      setAddingAll(false);
    }
  };

  // --------------------------------------------------
  // UPDATE ITEM / PIN
  // --------------------------------------------------

  const handleTogglePin = async (item) => {
    try {
      const updated = !item.isPinned;

      await updateWishlistItem(item.id, {
        isPinned: updated,
      });

      setWishlist((previous) =>
        previous.map((savedItem) =>
          savedItem.id === item.id
            ? { ...savedItem, isPinned: updated }
            : savedItem
        )
      );
    } catch (error) {
      showNotice(error.message || "Unable to update item");
    }
  };

  // --------------------------------------------------
  // CREATE ITEM (DEMO)
  // --------------------------------------------------

  const handleDemoCreate = async () => {
    const demoItem = {
      productId: 106,
      variantId: 1006,
      brand: "ATELIER STUDIO",
      name: "Essential Cotton Shirt",
      description: "Ivory • Size M",
      color: "Ivory",
      size: "M",
      price: 72,
      stock: 10,
      stockStatus: "IN_STOCK",
      category: "Shirts",
      image:
        "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500",
    };

    try {
    //   const response = await createWishlistItem(demoItem);
      const resp1= await dispatch(actions.addItemstoWishlist(5))
      if (resp1.success || resp1.status) {
        setWishlist((previous) => [
          resp1?.data,
          ...previous,
        ]);

        showNotice("Demo product added to wishlist");
      } else {
        showNotice(response.message);
      }
    } catch (error) {
        throw error;
      showNotice(error.message);
    }
  };

  // --------------------------------------------------
  // PRODUCT CARD
  // --------------------------------------------------

 
const renderWishlistItem = (item) => {
  const isProcessing = processingIds.includes(item.id);
  const variant = item.variant;
  const productId = item.product.id;
  const variantId = variant.id;
    console.log('cutu',variant)
  return (
    <Pressable
  key={item.id}
  onPress={() => {
    navigation.navigate("Shop", {
  screen: "ProductVariantScreen",
  params: {
    productId,
    variantId,
  },
});
  }}
  style={styles.productCard}
>
   

      {/* PRODUCT IMAGE AND HEART */}

      <View style={styles.imageWrapper}>
        <Image
          source={{
            uri: getImageUrl(variant.images?.[0]?.image_url),
          }}
          style={styles.productImage}
          resizeMode="cover"
        />
{/* 
        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => handleTogglePin(variant)}
          activeOpacity={0.8}
        >
          <Ionicons
            name={variant.isPinned ? "heart" : "heart-outline"}
            size={19}
            color={COLORS.black}
          />
        </TouchableOpacity> */}
      </View>

      {/* PRODUCT INFORMATION */}

      <View style={styles.productDetails}>

        <Text style={styles.brandText}>
          {variant.sku}
        </Text>

        <Text
          style={styles.productName}
          numberOfLines={2}
        >
          {item.productVariantName}
        </Text>

        <Text
          style={styles.productDescription}
          numberOfLines={1}
        >
          {variant.description}
        </Text>

        {/* COLOR AND SIZE */}

        <View style={styles.variantInfoRow}>

          <View style={styles.variantInfoItem}>
            <Text style={styles.variantLabel}>COLOR</Text>
            <Text style={styles.variantValue}>
              {variant.color || "N/A"}
            </Text>
          </View>

          <View style={styles.variantInfoItem}>
            <Text style={styles.variantLabel}>SIZE</Text>
            <Text style={styles.variantValue}>
              {variant.size || "N/A"}
            </Text>
          </View>

        </View>

        {/* PRICE */}

        <Text style={styles.productPrice}>
          ₹{Number(variant.sale_price || 0).toFixed(2)}
        </Text>

      </View>

      {/* ACTION BUTTONS */}

      <View style={styles.cardActions}>

        <TouchableOpacity
          style={[
            styles.addButton,
            isProcessing && styles.disabledButton,
          ]}
          disabled={isProcessing || variant.stock <= 0}
          onPress={() => handleAddToBag(item)}
          activeOpacity={0.85}
        >
          {isProcessing ? (
            <ActivityIndicator
              size="small"
              color={COLORS.white}
            />
          ) : (
            <>
              <Ionicons
                name="bag-outline"
                size={16}
                color={COLORS.white}
              />

              <Text style={styles.addButtonText}>
                Add to Bag
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.removeButton}
          disabled={isProcessing}
          onPress={() => handleRemoveItem(item)}
          activeOpacity={0.8}
        >
          <Ionicons
            name="trash-outline"
            size={15}
            color="#555555"
          />

          <Text style={styles.removeButtonText}>
            Remove
          </Text>
        </TouchableOpacity>

      </View>

    </Pressable>
  );
};


  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <SafeAreaView
        style={styles.safeArea}
        edges={["top"]}
      >
        <View style={styles.header}>
          <View style={styles.headerBrand}>
            <View style={styles.logoCircle}>
              <Ionicons
                name="shirt-outline"
                size={20}
                color={COLORS.white}
              />
            </View>

            <Text style={styles.headerBrandText}>
              Atelier
            </Text>

            <Text style={styles.headerSavedText}>
              Saved
            </Text>
          </View>
        </View>

        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.black}
          />

          <Text style={styles.loadingText}>
            Loading saved variants...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // --------------------------------------------------
  // MAIN SCREEN
  // --------------------------------------------------

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['left', 'right', 'bottom']}
    >
      <StatusBar
        backgroundColor={COLORS.background}
        barStyle="dark-content"
      />

      {/* HEADER */}

      {/* <View style={styles.header}>

        <View style={styles.headerBrand}>

          <View style={styles.logoCircle}>
            <Ionicons
              name="shirt-outline"
              size={20}
              color={COLORS.white}
            />
          </View>

          <Text style={styles.headerBrandText}>
            Atelier
          </Text>

          <Text style={styles.headerSavedText}>
            Saved
          </Text>

        </View>

        <View style={styles.headerActions}>

          {searchVisible && (
            <TextInput
              style={styles.searchInput}
              placeholder="Search saved items"
              value={searchText}
              onChangeText={setSearchText}
              autoFocus
            />
          )}

          <TouchableOpacity
            onPress={() => {
              setSearchVisible((previous) => !previous);
              setSearchText("");
            }}
          >
            <Ionicons
              name="search-outline"
              size={23}
              color={COLORS.text}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() =>
              showNotice("You're all caught up!")
            }
          >
            <Ionicons
              name="notifications-outline"
              size={23}
              color={COLORS.text}
            />

            <View style={styles.notificationDot} />
          </TouchableOpacity>

          <View style={styles.profileAvatar}>
            <Ionicons
              name="person"
              size={20}
              color="#777777"
            />
          </View>

        </View>
      </View> */}

      {/* NOTICE */}

      {notice ? (
        <TouchableOpacity
          style={styles.notice}
          onPress={() => setNotice("")}
        >
          <Text style={styles.noticeText}>
            {notice}
          </Text>

          <Ionicons
            name="close"
            size={17}
            color={COLORS.text}
          />
        </TouchableOpacity>
      ) : null}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* TITLE */}

        <View style={styles.titleRow}>
          <Text style={styles.screenTitle}>
            Saved Variants ({wishlist.length})
          </Text>

          <TouchableOpacity
            onPress={handleAddAllToBag}
            disabled={addingAll || wishlist.length === 0}
          >
            {addingAll ? (
              <ActivityIndicator
                size="small"
                color={COLORS.black}
              />
            ) : (
              <Text style={styles.addAllText}>
                Add All to Bag
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* FILTER CHIPS */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {filters.map((filter) => {
            const selected =
              selectedFilter === filter.label;

            return (
              <TouchableOpacity
                key={filter.label}
                style={[
                  styles.filterChip,
                  selected && styles.filterChipSelected,
                ]}
                onPress={() =>
                  setSelectedFilter(filter.label)
                }
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.filterTextSelected,
                  ]}
                >
                  {filter.label} ({filter.count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* PRODUCT LIST */}
          {wishlistItems && wishlistItems.length == 0 &&
                 <View style={styles.emptyContainer}>
            <Ionicons
              name="heart-outline"
              size={48}
              color="#BBBBBB"
            />

            <Text style={styles.emptyTitle}>
              No saved variants found
            </Text>

            <Text style={styles.emptyDescription}>
              Your saved products will appear here.
            </Text>

            <TouchableOpacity
              style={styles.demoButton}
              onPress={()=>{
                   navigation.navigate("Shop", {
                    screen: "ShopHome"
                    });
              }}
            >
              <Text style={styles.demoButtonText}>
                Start your Shopping
              </Text>
            </TouchableOpacity>
          </View>          
          }
        {wishlist && wishlist.length > 0 && (
          <View style={styles.productList}>
            {wishlist &&  wishlist.length > 0 && wishlist?.map(renderWishlistItem)}
          </View>
        )}

        {/* DEMO CREATE ACTION */}

        {/* {wishlist.length > 0 && (
          <TouchableOpacity
            style={styles.demoCreateButton}
            onPress={handleDemoCreate}
          >
            <Ionicons
              name="add-circle-outline"
              size={17}
              color={COLORS.secondary}
            />

            <Text style={styles.demoCreateText}>
              Add demo wishlist item11
            </Text>
          </TouchableOpacity>
        )} */}

      </ScrollView>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

variantInfoRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: 20,
  marginTop: 8,
  marginBottom: 8,
},

variantInfoItem: {
  flexDirection: "row",
  alignItems: "center",
  gap: 5,
},

variantLabel: {
  fontSize: 10,
  fontWeight: "700",
  color: "#888888",
  letterSpacing: 0.5,
},

variantValue: {
  fontSize: 12,
  fontWeight: "600",
  color: "#222222",
},

  // HEADER

  header: {
    height: 63,
    backgroundColor: COLORS.background,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },

  headerBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  logoCircle: {
    width: 37,
    height: 37,
    borderRadius: 22,
    backgroundColor: COLORS.black,
    alignItems: "center",
    justifyContent: "center",
  },

  headerBrandText: {
    fontSize: 20,
    color: COLORS.text,
    fontWeight: "700",
    letterSpacing: -0.5,
  },

  headerSavedText: {
    fontSize: 12,
    color: "#555555",
    marginLeft: -3,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 17,
  },

  searchInput: {
    width: 125,
    height: 34,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 8,
    fontSize: 12,
  },

  notificationButton: {
    position: "relative",
  },

  notificationDot: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.orange,
  },

  profileAvatar: {
    width: 33,
    height: 33,
    borderRadius: 20,
    backgroundColor: "#E7E4DF",
    alignItems: "center",
    justifyContent: "center",
  },

  // NOTICE

  notice: {
    marginHorizontal: 16,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 7,
    backgroundColor: "#E9E9EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  noticeText: {
    color: COLORS.text,
    fontSize: 12,
    flex: 1,
  },

  // CONTENT

  scrollContent: {
    paddingBottom: 25,
  },

  titleRow: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  screenTitle: {
    fontSize: 19,
    color: COLORS.text,
    fontWeight: "600",
    letterSpacing: -0.4,
  },

  addAllText: {
    color: COLORS.text,
    fontSize: 12,
    textDecorationLine: "underline",
    fontWeight: "500",
  },

  // FILTERS

  filterContainer: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    gap: 7,
  },

  filterChip: {
    height: 29,
    borderRadius: 18,
    backgroundColor: "#EDEDEF",
    paddingHorizontal: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  filterChipSelected: {
    backgroundColor: COLORS.black,
  },

  filterText: {
    color: "#555555",
    fontSize: 11,
    fontWeight: "500",
  },

  filterTextSelected: {
    color: COLORS.white,
  },

  // PRODUCT LIST

  productList: {
    paddingHorizontal: 16,
    gap: 10,
  },

  productCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
  },

  imageWrapper: {
    position: "absolute",
    left: 13,
    top: 14,
    width: 96,
    height: 126,
  },

  productImage: {
    width: "100%",
    height: "100%",
    borderRadius: 48,
    backgroundColor: "#EAE8E3",
  },

  heartButton: {
    position: "absolute",
    right: -1,
    top: 5,
    width: 30,
    height: 30,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 1,
  },

  productDetails: {
    minHeight: 145,
    paddingLeft: 110,
    paddingTop: 2,
  },

  brandText: {
    color: "#555555",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.1,
  },

  productName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 21,
    marginTop: 4,
    letterSpacing: -0.3,
  },

  productDescription: {
    color: "#666666",
    fontSize: 12,
    marginTop: 3,
  },

  stockBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: "#EEEEF0",
    marginTop: 9,
  },

  stockText: {
    fontSize: 10,
    color: "#333333",
    fontWeight: "600",
  },

  lowStockBadge: {
    backgroundColor: COLORS.lowStock,
  },

  lowStockText: {
    color: "#A13B1B",
  },

  productPrice: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
    marginTop: 12,
  },

  // ACTIONS

  cardActions: {
    borderTopWidth: 1,
    borderTopColor: "#ECECEF",
    marginTop: 4,
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  addButton: {
    flex: 1,
    height: 40,
    borderRadius: 24,
    backgroundColor: COLORS.black,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  addButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "500",
  },

  disabledButton: {
    opacity: 0.6,
  },

  removeButton: {
    width: 97,
    height: 40,
    borderRadius: 24,
    backgroundColor: "#EEEEF0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  removeButtonText: {
    color: "#444444",
    fontSize: 11,
    fontWeight: "500",
  },

  // EMPTY

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 65,
    paddingHorizontal: 25,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: COLORS.text,
    marginTop: 15,
  },

  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 7,
    textAlign: "center",
  },

  demoButton: {
    backgroundColor: COLORS.black,
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 11,
    marginTop: 20,
  },

  demoButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "600",
  },

  demoCreateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    padding: 16,
  },

  demoCreateText: {
    fontSize: 11,
    color: COLORS.secondary,
  },

  // LOADING

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 12,
  },
});
