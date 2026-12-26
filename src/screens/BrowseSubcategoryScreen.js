
import React, { useMemo, useState, useCallback ,useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  Image,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  Dimensions,
   Pressable,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import * as actions from "../redux/actions"
// ======================================================
// CONFIGURATION
// ======================================================

// Change this IP if your backend runs on another machine.
const API_BASE_URL = "https://placard-riverbank-paternity.ngrok-free.dev/api/ecommerce";

const { width } = Dimensions.get("window");

const HORIZONTAL_PADDING = 16;
const CARD_GAP = 12;

const CARD_WIDTH =
  (width - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2;


// ======================================================
// COLOR MAP
// ======================================================

const COLOR_MAP = {
  Black: "#171717",
  White: "#FFFFFF",
  Pink: "#D9A3A7",
  Red: "#A72D27",
  Beige: "#C8B69C",
  Olive: "#687466",
  Navy: "#202C3D",
  Grey: "#687064",
  Green: "#426B48",
  Blue: "#315A91",
  Yellow: "#E3C34B",
  Brown: "#795548",
  Purple: "#8060A0",
  Orange: "#E47B36",
};


// ======================================================
// HELPER FUNCTIONS
// ======================================================

// Convert backend image path into a complete URL.

const getImageUri = (imagePath) => {

  if (!imagePath || typeof imagePath !== "string") {
    return null;
  }

  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath;
  }

  return `${API_BASE_URL}/${imagePath.replace(/^\/+/, "")}`;

};


// ======================================================
// GET VARIANT IMAGE
// ======================================================

const getVariantImage = (variant) => {

  const images = Array.isArray(variant?.images)
    ? [...variant.images]
    : [];

  images.sort(
    (a, b) =>
      Number(a.display_order ?? a.displayOrder ?? 0) -
      Number(b.display_order ?? b.displayOrder ?? 0)
  );

  const firstImage = images[0];

  return getImageUri(
    firstImage?.image_url || firstImage?.imageUrl
  );

};


// ======================================================
// GET VARIANT PRICE
// ======================================================

const getVariantPrice = (variant) => {

  const price = Number(variant?.price || 0);

  const salePrice = Number(
    variant?.sale_price ?? variant?.salePrice ?? 0
  );

  return salePrice > 0 && salePrice < price
    ? salePrice
    : price;

};


// ======================================================
// CHECK DISCOUNT
// ======================================================

const hasDiscount = (variant) => {

  const price = Number(variant?.price || 0);

  const salePrice = Number(
    variant?.sale_price ?? variant?.salePrice ?? 0
  );

  return salePrice > 0 && salePrice < price;

};


// ======================================================
// CURRENCY FORMAT
// ======================================================

const formatPrice = (amount) => {

  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

};


// ======================================================
// GET PRODUCT VARIANTS FROM REDUX RESPONSE
// ======================================================

const extractVariants = (response) => {

  if (Array.isArray(response)) {
    return response;
  }

  // Standard API response:
  // { data: { variants: [], pagination: {} } }

  if (Array.isArray(response?.data?.variants)) {
    return response.data.variants;
  }

  // Redux payload containing complete API envelope:
  // { data: { data: { variants: [] } } }

  if (Array.isArray(response?.data?.data?.variants)) {
    return response.data.data.variants;
  }

  // Direct variants object:
  // { variants: [] }

  if (Array.isArray(response?.variants)) {
    return response.variants;
  }

  // API response containing array directly:
  // { data: [] }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];

};


// ======================================================
// MAIN COMPONENT
// ======================================================

const BrowseSubcategoryScreen = ({ route, navigation }) => {

 const {
  categoryName,
  subcategoryName,
  slug,
} = route.params ?? {};
const dispatch = useDispatch();

const pendingRef = useRef(new Set());
const [pendingIds, setPendingIds] = useState({});
const wishlistItems= useSelector((state)=>state.wishlist?.wishlistItemsList);

const wishlistVariantIds = useMemo(
  () => new Set((wishlistItems ?? []).map((w) => Number(w.variant_id))),
  [wishlistItems]
);

const cartItems = useSelector((state) => state.cart?.allCartItemsList); // match your slice

const cartVariantIds = useMemo(
  () => new Set((cartItems ?? []).map(
    (c) => Number(c.variantId ?? c.variant_id ?? c.variant?.id)
  )),
  [cartItems]
);

const addingRef = useRef(new Set()); // blocks double taps
// const collectionTitle =
//   categoryName || subcategoryName || "All Products";


  // ====================================================
  // REDUX
  // ====================================================

  const productVariantBySubCat = useSelector(
    (state) => state.category.productVariantBySubCat
  );
  const productVariantByCat = useSelector(
    (state) => state.category.allProductVariantsList
  );
   const productVariantByProdId = useSelector(
    (state) => state.category.allProductVariant
  );
  const categoryId = useSelector(
    (state) => state.category.categoryId
  );
  const subcategoryId = useSelector(
    (state) => state.category.subcategoryId
  );
// allProductVariantsList

  // ====================================================
  // LOCAL STATES
  // ====================================================
  const [openingVariantId, setOpeningVariantId] = useState(null);
  const [wishlist, setWishlist] = useState([]);

  const [selectedColors, setSelectedColors] = useState({});

  const [selectedSizes, setSelectedSizes] = useState({});

  const [failedImages, setFailedImages] = useState({});

  const [sortBy, setSortBy] = useState("Popular");

  const [filterCount] = useState(0);

  console.log('selected size__',selectedSizes)

useFocusEffect(
  React.useCallback(() => {
    dispatch(actions.fetchAllWishlistItems());
     dispatch(actions.fetchAllCartItems());
  }, [dispatch])
);
  // ====================================================
  // EXTRACT VARIANTS
  // ====================================================

//   const variants = useMemo(() => {
//     if(productVariantBySubCat && productVariantBySubCat.length > 0){
//         return extractVariants(productVariantBySubCat);
//     }else if(productVariantByCat && productVariantByCat.length > 0 ){
//         return extractVariants(productVariantByCat);
//     }

//   }, [productVariantBySubCat, productVariantByCat]);
console.log("SOURCES", {
  sub: extractVariants(productVariantBySubCat).length,
  prod: extractVariants(productVariantByProdId).length,
  cat: extractVariants(productVariantByCat).length,
});
const variants = useMemo(() => {
  if (
    productVariantBySubCat?.length > 0
  ) {
    return extractVariants(productVariantBySubCat);
  }
    if (
    productVariantByProdId?.length > 0
  ) {
    return extractVariants(productVariantByProdId);
  }

  if (
    productVariantByCat?.length > 0
  ) {
    return extractVariants(productVariantByCat);
  }

  return [];
}, [productVariantBySubCat, productVariantByCat,productVariantByProdId]);

  console.log('all varinats_',variants)
  console.log('all varinats by cat_',productVariantByCat)

  // ====================================================
  // GROUP VARIANTS BY PRODUCT
  // ====================================================

  const groupedProducts = useMemo(() => {

    const productMap = new Map();

    variants.forEach((variant) => {

      const variantStatus = String(
        variant?.status || ""
      ).toUpperCase();

      const product = variant?.product;

      if (
        variantStatus !== "ACTIVE" ||
        !product?.id
      ) {
        return;
      }

      const productId = product.id;

      if (!productMap.has(productId)) {

        productMap.set(productId, {
          id: productId,

          name: product.name || "Unnamed Product",

          slug: product.slug || "",

          status: product.status || "",

          variants: [],

        });

      }

      productMap.get(productId).variants.push(variant);

    });

    return Array.from(productMap.values());

  }, [variants]);


  // ====================================================
  // PREPARE PRODUCTS WITH SELECTED VARIANTS
  // ====================================================


const products = useMemo(() => {
    console.log('jason',groupedProducts,groupedProducts[0])
  return groupedProducts.map((product) => {

    const activeVariants = product.variants;

    const colors = [
      ...new Set(
        activeVariants
          .map((variant) => variant.color)
          .filter(Boolean)
      ),
    ];

    const selectedColor = colors.includes(
      selectedColors[product.id]
    )
      ? selectedColors[product.id]
      : colors[0] || "";

    const sizes = [
      ...new Set(
        activeVariants
          .filter(
            (variant) => variant.color === selectedColor
          )
          .map((variant) => variant.size)
          .filter(Boolean)
      ),
    ];

    const selectedSize = sizes.includes(
      selectedSizes[product.id]
    )
      ? selectedSizes[product.id]
      : sizes[0] || "";

    const selectedVariant = activeVariants.find(
      (variant) =>
        variant.color === selectedColor &&
        variant.size === selectedSize
    ) || null;

    return {
      ...product,
      colors,
      selectedColor,
      sizes,
      selectedSize,
      selectedVariant,
    };

  });

}, [
  groupedProducts,
  selectedColors,
  selectedSizes,
]);


const sortedProducts = useMemo(() => {
console.log('before sort products__',products)
  const result = [...products];

  if (sortBy === "Price: Low to High") {
    result.sort(
      (a, b) =>
        getVariantPrice(a.selectedVariant) -
        getVariantPrice(b.selectedVariant)
    );
  }

  if (sortBy === "Price: High to Low") {
    result.sort(
      (a, b) =>
        getVariantPrice(b.selectedVariant) -
        getVariantPrice(a.selectedVariant)
    );
  }

  return result;

}, [products, sortBy]);

console.log('damas__',sortedProducts)
  // ====================================================
  // WISHLIST
  // ====================================================
// const toggleWishlist = useCallback(
//   async (item) => {
//     const variant = item?.selectedVariant;
//     const variantId = variant?.id;

//     if (!variantId) {
//       console.log("Variant ID missing");
//       return;
//     }

//     // Block double taps on the same variant
//     if (pendingRef.current.has(variantId)) return;
//     pendingRef.current.add(variantId);

//     try {
//       const isWishlisted = Boolean(variant.wishlistSelected);
//       let response;

//       if (isWishlisted) {
//         const deleteItem = (wishlistItems ?? []).find(
//           (ele) => Number(ele.variant_id) === Number(variantId)
//         );

//         if (!deleteItem?.id) {
//           console.log("Wishlist item ID not found for variant:", variantId);
//           return;
//         }

//         response = await dispatch(
//           actions.deleteWishlistItem(deleteItem.id, variantId)
//         );
//       } else {
//         response = await dispatch(actions.addItemstoWishlist(variantId));
//       }

//       if (!response?.success) {
//         console.log("Wishlist operation failed:", response?.message);
//       }
//     } catch (error) {
//       console.log("Wishlist toggle error:", error);
//     } finally {
//       pendingRef.current.delete(variantId);
//     }
//   },
//   [dispatch, wishlistItems]
// );
// const toggleWishlist = useCallback(async (item) => {
//  const variantId = item?.selectedVariant?.id;
//   try {
//     const variant = item?.selectedVariant;
//     const variantId = variant?.id;

//     if (!variantId) {
//       console.log("Variant ID missing");
//       return;
//     }
   
//     const isWishlisted = Boolean(variant.wishlistSelected);

//     console.log("Current wishlist items:", item);

//     let response;

//     if (isWishlisted) {
//       const deleteItem = wishlistItems.find(
//         (ele) => Number(ele.variant_id) === Number(variantId)
//       );

//       if (!deleteItem?.id) {
//         console.log("Wishlist item ID not found for variant:", variantId);
//         return;
//       }

//       console.log("Deleting wishlist item ID:", deleteItem.id);

//       response = await dispatch(
//         actions.deleteWishlistItem(
//           deleteItem.id
//         )
//       );

//     } else {
//       response = await dispatch(
//         actions.addItemstoWishlist(
//           variantId,
//           categoryId,
//           subcategoryId
//         )
//       );
//     }

//     if (!response?.success) {
//       console.log("Wishlist operation failed:", response?.message);
//       return;
//     }

//   } catch (error) {
//     console.log("Wishlist toggle error:", error);
//   }finally{
//       setPendingIds(p => { const { [variantId]: _, ...rest } = p; return rest; });
//   }
// }, [
//   dispatch,
//   categoryId,
//   subcategoryId,
//   wishlistItems
// ]);


const toggleWishlist = useCallback(async (item) => {
  const variantId = Number(item?.selectedVariant?.id);
  if (!variantId || pendingRef.current.has(variantId)) return;
  pendingRef.current.add(variantId);

  try {
    const existing = wishlistItems.find(e => Number(e.variant_id) === variantId);
    const response = await dispatch(
      existing
        ? actions.deleteWishlistItem(existing)
        : actions.addItemstoWishlist(variantId, categoryId, subcategoryId)
    );
    if (!response?.success) console.log("Wishlist failed:", response?.message);
  } finally {
    pendingRef.current.delete(variantId);
  }
}, [dispatch, wishlistItems, categoryId, subcategoryId]);
  // ====================================================
  // SELECT COLOR
  // ====================================================

const selectColor = useCallback((product, color) => {

  const availableSizes = [
    ...new Set(
      product.variants
        .filter((variant) => variant.color === color)
        .map((variant) => variant.size)
        .filter(Boolean)
    ),
  ];

  setSelectedColors((previous) => ({
    ...previous,
    [product.id]: color,
  }));

  setSelectedSizes((previous) => ({
    ...previous,
    [product.id]: availableSizes[0] || "",
  }));

}, []);



  // ====================================================
  // SELECT SIZE
  // ====================================================

  const selectSize = useCallback((productId, size) => {

    setSelectedSizes((previous) => ({
      ...previous,
      [productId]: size,
    }));

  }, []);


  // ====================================================
  // QUICK ADD TO CART
  // ====================================================

  // const handleQuickAdd = useCallback((product) => {

  //   const variant = product.selectedVariant;

  //   if (!variant) {

  //     Alert.alert(
  //       "Select a variant",
  //       "Please select an available color and size."
  //     );

  //     return;

  //   }

  //   Alert.alert(
  //     "Add to bag",

  //     `${product.name}\n${variant.color} / ${variant.size}\n${formatPrice(
  //       getVariantPrice(variant)
  //     )}`,

  //     [
  //       {
  //         text: "Cancel",
  //         style: "cancel",
  //       },

  //       {
  //         text: "Add",

  //         onPress: () => {

  //           // TODO: Integrate your add-to-cart Redux action.
  //           //
  //           // dispatch(addToCart({
  //           //   productId: product.id,
  //           //   variantId: variant.id,
  //           //   quantity: 1,
  //           // }));

  //           console.log("ADD TO CART:", {
  //             productId: product.id,
  //             variantId: variant.id,
  //             sku: variant.sku,
  //             color: variant.color,
  //             size: variant.size,
  //             price: getVariantPrice(variant),
  //           });

  //         },

  //       },

  //     ]

  //   );

  // }, []);
const handleQuickAdd = useCallback(async (product) => {
  const variantId = Number(product?.selectedVariant?.id);

  if (!variantId) {
    Alert.alert("Select a variant", "Please select an available color and size.");
    return;
  }
  if (cartVariantIds.has(variantId)) {
    Alert.alert("Already in bag", "This color and size is already in your bag.");
    return;
  }
  if (addingRef.current.has(variantId)) return;
  addingRef.current.add(variantId);

  try {
    const response = await dispatch(actions.addtoCartFromVariant(variantId));
    if (!response?.success) Alert.alert("Couldn't add to bag", response?.message);
  } finally {
    addingRef.current.delete(variantId);
  }
}, [dispatch, cartVariantIds]);

  // ====================================================
  // FILTER
  // ====================================================

  const handleFilter = () => {

    Alert.alert(
      "Filters",
      "Connect your product filter modal here."
    );

  };


  // ====================================================
  // SORT
  // ====================================================

  const handleSort = () => {

    setSortBy((previous) => {

      if (previous === "Popular") {
        return "Price: Low to High";
      }

      if (previous === "Price: Low to High") {
        return "Price: High to Low";
      }

      return "Popular";

    });

  };


  // ====================================================
  // PRODUCT IMAGE FALLBACK
  // ====================================================

  const renderImagePlaceholder = (color) => {

    const isLight =
      color === "White" ||
      color === "Yellow" ||
      !color;

    return (

      <View
        style={[
          styles.imagePlaceholder,
          {
            backgroundColor:
              COLOR_MAP[color] || "#EAE8E3",
          },
        ]}
      >

        <Ionicons
          name="shirt-outline"
          size={55}
          color={isLight ? "#777777" : "#FFFFFF"}
        />

        <Text
          style={[
            styles.placeholderText,
            {
              color: isLight ? "#555555" : "#FFFFFF",
            },
          ]}
        >
          IMAGE COMING SOON
        </Text>

      </View>

    );

  };


  // ====================================================
  // RENDER PRODUCT CARD
  // ====================================================
  const handleProductImagePress = (item) => {
  const selectedVariant = item.selectedVariant;

  const productId =
    selectedVariant?.productId ??
    selectedVariant?.product_id ??
    item.id;

  const variantId = selectedVariant?.id;

  if (!productId || !variantId) {
    console.log("Product or variant ID is missing");
    return;
  }

navigation.navigate("Shop", {
  screen: "ProductVariantScreen",
  params: {
    productId: productId,
    variantId: variantId,
  },
});
};

  const renderProduct = ({ item }) => {
    //   const isWishlisted = item.selectedVariant.wishlistSelected;
      const isWishlisted = wishlistVariantIds.has(Number(item?.selectedVariant?.id));
      console.log('jagan__',isWishlisted)

    const selectedVariant = item.selectedVariant;

    const displayPrice = getVariantPrice(selectedVariant);

    const originalPrice = Number(
      selectedVariant?.price || 0
    );

    const discounted = hasDiscount(selectedVariant);

    // Use only the selected variant's image.
    // Never show an image from another color.

    const imageUri = getVariantImage(selectedVariant);

    const imageKey = String(selectedVariant?.id || "");

    const imageFailed = failedImages[imageKey];
    console.log('sonia tu jania tu__',imageUri)

    return (

      <View style={styles.productCard}>

        {/* ====================================== */}
        {/* IMAGE */}
        {/* ====================================== */}

        <View style={styles.imageContainer}>
            <Pressable
            style={styles.imagePressable}
            onPress={() => handleProductImagePress(item)}
            >
                {imageUri && !imageFailed ? (
                <Image
                    key={imageKey}
                    source={{ uri: imageUri }}
                    style={styles.productImage}
                    resizeMode="cover"
                    onError={() => {
                    setFailedImages((previous) => ({
                        ...previous,
                        [imageKey]: true,
                    }));
                    }}
                />
                ) : (
                renderImagePlaceholder(item.selectedColor)
                )}
            </Pressable>
          {/* {imageUri && !imageFailed ? (
            <>
            <Image
              key={imageKey}
              source={{ uri: imageUri }}
              style={styles.productImage}
              resizeMode="cover"
              onError={() => {

                setFailedImages((previous) => ({
                  ...previous,
                  [imageKey]: true,
                }));

              }}
            />
              </>
          ) : (

            renderImagePlaceholder(item.selectedColor)

          )} */}


          {/* SELLER TYPE */}

          {selectedVariant?.seller_type ||
          selectedVariant?.sellerType ? (

            <View style={styles.productBadge}>

              <Text style={styles.productBadgeText}>
                {(
                  selectedVariant.seller_type ||
                  selectedVariant.sellerType
                ).toUpperCase()}
              </Text>

            </View>

          ) : null}


          {/* WISHLIST */}

            <TouchableOpacity
            style={styles.wishlistButton}
            onPress={(event) => {
                event.stopPropagation();
                toggleWishlist(item);
            }}
            activeOpacity={0.8}
            >
            <Ionicons
                name={isWishlisted ? "heart" : "heart-outline"}
                size={21}
                color={isWishlisted ? "#C51D23" : "#171717"}
            />
            </TouchableOpacity>


          {/* QUICK ADD */}

     {/* QUICK ADD */}
          <TouchableOpacity
            style={[
              styles.quickAddButton,
              cartVariantIds.has(Number(item.selectedVariant?.id)) && styles.quickAddButtonAdded,
            ]}
            onPress={() => handleQuickAdd(item)}
            activeOpacity={0.85}
          >
            <Ionicons
              name={cartVariantIds.has(Number(item.selectedVariant?.id)) ? "checkmark" : "add"}
              size={27}
              color="#FFFFFF"
            />
          </TouchableOpacity>

        </View>


        {/* ====================================== */}
        {/* PRODUCT DETAILS */}
        {/* ====================================== */}

        <View style={styles.productInfo}>

          {/* PRODUCT NAME */}

          <Text
            style={styles.productName}
            numberOfLines={2}
          >
            {item.name}
          </Text>


          {/* FIT */}

          <Text style={styles.fitText} numberOfLines={1}>
            {selectedVariant?.fit || "Select a variant"}
          </Text>


          {/* ================================== */}
          {/* PRICE */}
          {/* ================================== */}

          <View style={styles.priceRow}>

            <Text style={styles.price}>
              {formatPrice(displayPrice)}
            </Text>

            {discounted ? (

              <Text style={styles.oldPrice}>
                {formatPrice(originalPrice)}
              </Text>

            ) : null}

          </View>


          {/* ================================== */}
          {/* COLORS */}
          {/* ================================== */}

          <View style={styles.optionHeader}>

            <Text style={styles.optionLabel}>
              COLOR
            </Text>

            <Text style={styles.optionValue}>
              {item.selectedColor || "Unavailable"}
            </Text>

          </View>


          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.swatchesRow}
          >

            {item.colors.map((color) => {

              const isSelected =
                item.selectedColor === color;

              return (

                <TouchableOpacity
                  key={color}
                  onPress={() => selectColor(item, color)}
                  style={[
                    styles.swatchOuter,
                    isSelected && styles.swatchSelected,
                  ]}
                  activeOpacity={0.8}
                >

                  <View
                    style={[
                      styles.swatch,
                      {
                        backgroundColor:
                          COLOR_MAP[color] || "#CCCCCC",
                      },
                      color === "White" && styles.whiteSwatch,
                    ]}
                  />

                </TouchableOpacity>

              );

            })}

          </ScrollView>


          {/* ================================== */}
          {/* SIZES */}
          {/* ================================== */}

          <View style={styles.sizeHeader}>

            <Text style={styles.optionLabel}>
              SIZE
            </Text>

            <Text style={styles.sizeCount}>
              {item.sizes.length} available
            </Text>

          </View>


          <View style={styles.sizeContainer}>

            {item.sizes.length > 0 ? (

              item.sizes.map((size) => {

                const isSelected =
                  item.selectedSize === size;

                return (

                  <TouchableOpacity
                    key={size}
                    onPress={() => selectSize(item.id, size)}
                    style={[
                      styles.sizeButton,
                      isSelected && styles.sizeButtonSelected,
                    ]}
                    activeOpacity={0.8}
                  >

                    <Text
                      style={[
                        styles.sizeButtonText,
                        isSelected &&
                          styles.sizeButtonTextSelected,
                      ]}
                    >
                      {size}
                    </Text>

                  </TouchableOpacity>

                );

              })

            ) : (

              <Text style={styles.noVariantText}>
                No sizes available
              </Text>

            )}

          </View>


          {/* ================================== */}
          {/* SKU */}
          {/* ================================== */}

          <Text style={styles.skuText} numberOfLines={1}>
            SKU: {selectedVariant?.sku || "N/A"}
          </Text>

        </View>

      </View>

    );

  };


  // ====================================================
  // MAIN RENDER
  // ====================================================

  return (

    <SafeAreaView
      style={styles.safeArea}
        edges={['left', 'right', 'bottom']}
    >

      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FAFAFA"
      />


      {/* ============================================== */}
      {/* TOP NAVIGATION */}
      {/* ============================================== */}

      {/* <View style={styles.topBar}>

        <TouchableOpacity
          style={styles.topBarSpacer}
          onPress={() => navigation?.goBack?.()}
        >

          <Ionicons
            name="arrow-back"
            size={22}
            color="#171717"
          />

        </TouchableOpacity>


        <Text style={styles.logoText}>
          Shop{"\n"}Home
        </Text>


        <View style={styles.topActions}>

          <TouchableOpacity
            style={styles.topIcon}
            onPress={() =>
              navigation?.navigate?.("Search")
            }
          >

            <Ionicons
              name="search-outline"
              size={22}
              color="#171717"
            />

          </TouchableOpacity>


          <TouchableOpacity style={styles.topIcon}>

            <Ionicons
              name="notifications-outline"
              size={22}
              color="#171717"
            />

            <View style={styles.notificationDot} />

          </TouchableOpacity>


          <TouchableOpacity style={styles.avatar}>

            <Ionicons
              name="person"
              size={19}
              color="#555555"
            />

          </TouchableOpacity>

        </View>

      </View> */}


      {/* ============================================== */}
      {/* PRODUCT LIST */}
      {/* ============================================== */}

      <FlatList

        data={sortedProducts}

        keyExtractor={(item) => `product-${item.id}`}

        renderItem={renderProduct}
         extraData={wishlistVariantIds}
        numColumns={2}

        columnWrapperStyle={styles.productRow}

        showsVerticalScrollIndicator={false}

        contentContainerStyle={styles.listContent}

        ListEmptyComponent={

          <View style={styles.emptyContainer}>

            <Ionicons
              name="shirt-outline"
              size={55}
              color="#BBBBBB"
            />

            <Text style={styles.emptyTitle}>
              No products available
            </Text>

            <Text style={styles.emptyDescription}>
              We couldn't find any active products in this collection.
            </Text>

          </View>

        }

        ListHeaderComponent={

          <View>

            {/* COLLECTION HEADING */}

            <View style={styles.collectionHeader}>

              <View>

                <Text style={styles.seasonText}>
                  COLLECTION
                </Text>

                <Text
                  style={styles.collectionTitle}
                  numberOfLines={1}
                >
                  {subcategoryName || "T-Shirts & Shirts"}
                </Text>

              </View>


              <View style={styles.collectionRight}>

                <Text style={styles.availableText}>
                  {products.length} Products
                </Text>

                <Text style={styles.silhouetteText}>
                  UNISEX COLLECTION
                </Text>

              </View>

            </View>


            {/* FILTER CHIPS */}

            <ScrollView

              horizontal

              showsHorizontalScrollIndicator={false}

              style={styles.filterScroll}

              contentContainerStyle={styles.filterContent}

            >

              <TouchableOpacity
                style={styles.activeFilter}
                onPress={handleFilter}
              >

                <Ionicons
                  name="options-outline"
                  size={16}
                  color="#FFFFFF"
                />

                <Text style={styles.activeFilterText}>
                  Filter ({filterCount})
                </Text>

                <View style={styles.orangeDot} />

              </TouchableOpacity>


              <TouchableOpacity
                style={styles.filterChip}
                onPress={handleSort}
              >

                <Text style={styles.filterText}>
                  Sort: {sortBy}
                </Text>

                <Ionicons
                  name="chevron-down"
                  size={13}
                  color="#555555"
                />

              </TouchableOpacity>


              <TouchableOpacity
                style={styles.filterChip}
                onPress={handleFilter}
              >

                <Text style={styles.filterText}>
                  Color
                </Text>

                <Ionicons
                  name="chevron-down"
                  size={13}
                  color="#555555"
                />

              </TouchableOpacity>


              <TouchableOpacity
                style={styles.filterChip}
                onPress={handleFilter}
              >

                <Text style={styles.filterText}>
                  Fit
                </Text>

                <Ionicons
                  name="chevron-down"
                  size={13}
                  color="#555555"
                />

              </TouchableOpacity>

            </ScrollView>


            {/* EDITORIAL BANNER */}

            <View style={styles.editorialBanner}>

              <View style={styles.bannerDot} />

              <Text style={styles.bannerText}>
                Curated heavyweight textiles in muted{"\n"}
                earth dyes
              </Text>

              <TouchableOpacity>

                <Text style={styles.lookbookText}>
                  LOOKBOOK{"\n"}04
                </Text>

              </TouchableOpacity>

            </View>

          </View>

        }


        ListFooterComponent={
          <View style={{ height: 190 }} />
        }

      />


      {/* ============================================== */}
      {/* FLOATING FILTER SUMMARY */}
      {/* ============================================== */}

      {products.length > 0 ? (

        <View style={styles.floatingFilter}>

          <View style={styles.floatingLeft}>

            <Ionicons
              name="options-outline"
              size={19}
              color="#F07845"
            />

            <View style={styles.floatingTextContainer}>

              <Text style={styles.floatingTitle}>
                {subcategoryName || "All Products"}
              </Text>

              <Text style={styles.floatingSubtitle}>
                Showing {products.length} products
              </Text>

            </View>

          </View>


          <TouchableOpacity
            onPress={() => {

              setSelectedColors({});
              setSelectedSizes({});
              setSortBy("Popular");

            }}
          >

            <Text style={styles.resetText}>
              Reset
            </Text>

          </TouchableOpacity>


          <TouchableOpacity
            style={styles.refineButton}
            onPress={handleFilter}
          >

            <Text style={styles.refineText}>
              Refine
            </Text>

            <Ionicons
              name="arrow-forward"
              size={15}
              color="#111111"
            />

          </TouchableOpacity>

        </View>

      ) : null}

    </SafeAreaView>

  );

};


// ======================================================
// EXPORT
// ======================================================

export default BrowseSubcategoryScreen;


// ======================================================
// STYLES
// ======================================================

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },


  // ============================================
  // TOP BAR
  // ============================================

  topBar: {
    height: 66,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    backgroundColor: "#FAFAFA",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },

  topBarSpacer: {
    width: 55,
    justifyContent: "center",
  },

  logoText: {
    fontSize: 17,
    lineHeight: 20,
    fontWeight: "800",
    color: "#171717",
    textAlign: "center",
  },

  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 17,
  },

  topIcon: {
    position: "relative",
    padding: 3,
  },

  notificationDot: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: "#A84223",
    right: 0,
    top: 0,
  },

  avatar: {
    height: 34,
    width: 34,
    borderRadius: 20,
    backgroundColor: "#E6E0D8",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },


  // ============================================
  // LIST
  // ============================================

  listContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 14,
    paddingBottom: 20,
  },


  // ============================================
  // COLLECTION HEADER
  // ============================================

  collectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 12,
  },

  seasonText: {
    color: "#555555",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.3,
    marginBottom: 7,
  },

  collectionTitle: {
    color: "#171717",
    fontSize: 23,
    fontWeight: "700",
    letterSpacing: -0.8,
    maxWidth: width * 0.55,
  },

  collectionRight: {
    alignItems: "flex-end",
    paddingBottom: 3,
  },

  availableText: {
    color: "#A83C1C",
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 12,
  },

  silhouetteText: {
    color: "#555555",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },


  // ============================================
  // FILTER
  // ============================================

  filterScroll: {
    marginHorizontal: -HORIZONTAL_PADDING,
    marginBottom: 13,
  },

  filterContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 8,
  },

  activeFilter: {
    height: 32,
    borderRadius: 20,
    paddingHorizontal: 12,
    backgroundColor: "#080808",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  activeFilterText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },

  orangeDot: {
    height: 6,
    width: 6,
    borderRadius: 4,
    backgroundColor: "#F07845",
  },

  filterChip: {
    height: 32,
    borderRadius: 20,
    paddingHorizontal: 12,
    backgroundColor: "#EEEEEE",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  filterText: {
    color: "#222222",
    fontSize: 11,
    fontWeight: "500",
  },


  // ============================================
  // EDITORIAL BANNER
  // ============================================

  editorialBanner: {
    minHeight: 59,
    backgroundColor: "#F1F1F1",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    marginBottom: 12,
    gap: 9,
  },

  bannerDot: {
    height: 7,
    width: 7,
    borderRadius: 5,
    backgroundColor: "#A84325",
  },

  bannerText: {
    flex: 1,
    color: "#333333",
    fontSize: 12,
    lineHeight: 18,
  },

  lookbookText: {
    color: "#A84325",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    lineHeight: 13,
  },


  // ============================================
  // PRODUCT GRID
  // ============================================

  productRow: {
    justifyContent: "space-between",
    marginBottom: 18,
    gap: CARD_GAP,
  },

  productCard: {
    width: CARD_WIDTH,
    backgroundColor: "#FAFAFA",
  },


  // ============================================
  // PRODUCT IMAGE
  // ============================================

  imageContainer: {
    width: "100%",
    height: CARD_WIDTH * 1.35,
    backgroundColor: "#EAE8E3",
    position: "relative",
    overflow: "hidden",
  },

  productImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  placeholderText: {
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
  },


  // ============================================
  // PRODUCT BADGE
  // ============================================

  productBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#F5D4C6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },

  productBadgeText: {
    color: "#542A1D",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.6,
  },


  // ============================================
  // WISHLIST
  // ============================================

  wishlistButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 33,
    height: 33,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.94)",
    alignItems: "center",
    justifyContent: "center",
  },


  // ============================================
  // QUICK ADD
  // ============================================

  quickAddButton: {
    position: "absolute",
    right: 8,
    bottom: 8,
    width: 37,
    height: 37,
    borderRadius: 20,
    backgroundColor: "#050505",
    alignItems: "center",
    justifyContent: "center",
  },


  // ============================================
  // PRODUCT INFO
  // ============================================

  productInfo: {
    paddingTop: 8,
  },

  productName: {
    color: "#222222",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 17,
    minHeight: 34,
  },

  fitText: {
    fontSize: 10,
    color: "#888888",
    marginTop: 3,
    marginBottom: 4,
  },


  // ============================================
  // PRICE
  // ============================================

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 7,
  },

  price: {
    color: "#171717",
    fontSize: 17,
    fontWeight: "800",
  },

  oldPrice: {
    color: "#888888",
    fontSize: 11,
    textDecorationLine: "line-through",
  },


  // ============================================
  // COLOR SWATCHES
  // ============================================

  optionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 3,
  },

  optionLabel: {
    color: "#555555",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },

  optionValue: {
    color: "#777777",
    fontSize: 9,
    fontWeight: "500",
  },

  swatchesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 30,
    paddingVertical: 4,
  },

  swatchOuter: {
    height: 22,
    width: 22,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },

  swatchSelected: {
    borderColor: "#171717",
  },

  swatch: {
    height: 15,
    width: 15,
    borderRadius: 8,
  },

  whiteSwatch: {
    borderWidth: 1,
    borderColor: "#CCCCCC",
  },


  // ============================================
  // SIZE SELECTION
  // ============================================

  sizeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
quickAddButtonAdded: {
  backgroundColor: "#426B48",
},
  sizeCount: {
    fontSize: 9,
    color: "#999999",
  },

  sizeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 6,
  },

  sizeButton: {
    minWidth: 30,
    height: 28,
    paddingHorizontal: 6,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },

  sizeButtonSelected: {
    backgroundColor: "#111111",
    borderColor: "#111111",
  },

  sizeButtonText: {
    fontSize: 10,
    color: "#444444",
    fontWeight: "600",
  },

  sizeButtonTextSelected: {
    color: "#FFFFFF",
  },

  noVariantText: {
    color: "#999999",
    fontSize: 10,
  },


  // ============================================
  // SKU
  // ============================================

  skuText: {
    fontSize: 8,
    color: "#AAAAAA",
    marginTop: 7,
    marginBottom: 5,
  },


  // ============================================
  // EMPTY STATE
  // ============================================

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 65,
    paddingHorizontal: 25,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222222",
    marginTop: 15,
  },

  emptyDescription: {
    fontSize: 12,
    color: "#888888",
    textAlign: "center",
    marginTop: 7,
    lineHeight: 19,
  },


  // ============================================
  // FLOATING FILTER
  // ============================================

  floatingFilter: {
    position: "absolute",
    bottom: 83,
    left: 16,
    right: 16,
    height: 57,
    borderRadius: 32,
    backgroundColor: "#050505",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 13,
    elevation: 9,
    shadowColor: "#000000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 5,
    },
  },

  floatingLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  floatingTextContainer: {
    flex: 1,
  },

  floatingTitle: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
  },

  floatingSubtitle: {
    color: "#999999",
    fontSize: 9,
    marginTop: 3,
  },

  resetText: {
    color: "#FFFFFF",
    fontSize: 11,
    marginHorizontal: 10,
  },

  refineButton: {
    height: 35,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  refineText: {
    color: "#111111",
    fontSize: 11,
    fontWeight: "800",
  },

});