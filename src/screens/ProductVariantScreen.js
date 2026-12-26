
import React, { useEffect, useMemo, useRef, useState } from "react";

import {
  View,
  Text,
  Image,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  StatusBar,
  Animated,
  Dimensions,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import useWishlist from "../utils/useWishlist";
// import {
//   fetchProductVariantDetails,
// } from "../redux/thunks/adminProduct.thunk";
import * as actions from "../redux/actions"
// --------------------------------------------------
// CONFIG
// --------------------------------------------------

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const API_IMAGE_BASE =
  "https://placard-riverbank-paternity.ngrok-free.dev/api/ecommerce/";

const COLORS = {
  background: "#F8F8FA",
  white: "#FFFFFF",
  black: "#080808",
  text: "#202124",
  secondary: "#777777",
  orange: "#B34318",
  lightGrey: "#F0F0F2",
  "light-blue":"#2a8ccd",
  border: "#E8E8EA",
  green: "#6D7966",
};

const COLOR_MAP = {
  "Washed Charcoal": "#292B2D",
  Charcoal: "#303235",
  Black: "#17191B",
  White: "#F0EDE5",
  Cream: "#E8E3D8",
  Olive: "#747C69",
  Green: "#687563",
  "light-blue":"#2a8ccd",
  Navy: "#263447",
  Blue: "#263447",
  Beige: "#D6C6A8",
  Brown: "#805638",
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getImageUri = (path) => {
  if (!path) return null;

  if (
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) {
    return path;
  }

  return `${API_IMAGE_BASE}${path.replace(/^\/+/, "")}`;
};

const getVariantImages = (variant) => {
  if (!variant?.images?.length) return [];

  return variant.images
    .sort(
      (a, b) =>
        (a.displayOrder ?? a.display_order ?? 0) -
        (b.displayOrder ?? b.display_order ?? 0)
    )
    .map((image) =>
      getImageUri(
        image.imageUrl ||
        image.image_url ||
        image.url
      )
    )
    .filter(Boolean);
};

const getPrice = (variant) => {
  return Number(
    variant?.salePrice ??
    variant?.sale_price ??
    variant?.price ??
    0
  );
};

const getOriginalPrice = (variant) => {
  return Number(
    variant?.price ??
    variant?.salePrice ??
    variant?.sale_price ??
    0
  );
};

const formatPrice = (price) => {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
};

const getDiscount = (variant) => {
  const original = getOriginalPrice(variant);
  const current = getPrice(variant);

  if (!original || current >= original) return 0;

  return Math.round(
    ((original - current) / original) * 100
  );
};

// --------------------------------------------------
// SKELETON COMPONENT
// --------------------------------------------------

function SkeletonBlock({
  width = "100%",
  height = 16,
  radius = 6,
  style,
}) {
  const opacity = useRef(
    new Animated.Value(0.35)
  ).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 650,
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
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: "#E4E4E6",
          opacity,
        },
        style,
      ]}
    />
  );
}

// --------------------------------------------------
// PRODUCT SCREEN SKELETON
// --------------------------------------------------

function ProductVariantSkeleton() {
  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top"]}
    >
      <View style={styles.header}>
        <SkeletonBlock width={25} height={25} radius={20} />

        <SkeletonBlock width={105} height={36} />

        <SkeletonBlock width={65} height={30} radius={20} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 115,
        }}
      >
        {/* Hero image */}
        <SkeletonBlock
          width="100%"
          height={SCREEN_WIDTH * 1.3}
          radius={0}
        />

        <View style={styles.skeletonContent}>
          <View style={styles.skeletonRow}>
            <SkeletonBlock width={110} height={12} />
            <SkeletonBlock width={75} height={22} radius={20} />
          </View>

          <SkeletonBlock
            width="88%"
            height={30}
            style={{ marginTop: 18 }}
          />

          <SkeletonBlock
            width="65%"
            height={30}
            style={{ marginTop: 8 }}
          />

          <View style={styles.skeletonRow}>
            <SkeletonBlock width={65} height={30} />
            <SkeletonBlock width={55} height={22} />
            <SkeletonBlock width={65} height={22} radius={20} />
          </View>

          <SkeletonBlock
            height={44}
            style={{ marginTop: 18 }}
            radius={4}
          />

          <View style={{ marginTop: 30 }}>
            <View style={styles.skeletonRow}>
              <SkeletonBlock width={100} height={13} />
              <SkeletonBlock width={120} height={20} />
            </View>

            <View style={styles.skeletonSwatches}>
              {[1, 2, 3, 4].map((item) => (
                <SkeletonBlock
                  key={item}
                  width={43}
                  height={43}
                  radius={30}
                />
              ))}
            </View>
          </View>

          <View style={{ marginTop: 28 }}>
            <SkeletonBlock width={130} height={13} />

            <View style={styles.skeletonSizes}>
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <SkeletonBlock
                  key={item}
                  width="15%"
                  height={43}
                  radius={3}
                />
              ))}
            </View>
          </View>

          <View style={styles.skeletonDelivery}>
            <SkeletonBlock width="48%" height={55} />
            <SkeletonBlock width="48%" height={55} />
          </View>

          {[1, 2, 3].map((item) => (
            <SkeletonBlock
              key={item}
              width="100%"
              height={58}
              style={{ marginTop: 12 }}
              radius={3}
            />
          ))}

          <View style={{ marginTop: 35 }}>
            <SkeletonBlock width={150} height={15} />

            <View style={styles.skeletonRelated}>
              {[1, 2, 3].map((item) => (
                <SkeletonBlock
                  key={item}
                  width={145}
                  height={190}
                  radius={3}
                />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA skeleton */}
      <View style={styles.bottomBar}>
        <SkeletonBlock width={52} height={52} radius={30} />
        <SkeletonBlock
          width="78%"
          height={52}
          radius={30}
        />
      </View>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// ACCORDION
// --------------------------------------------------

function AccordionSection({
  title,
  icon,
  expanded,
  onPress,
  children,
}) {
  return (
    <View style={styles.accordion}>
      <TouchableOpacity
        style={styles.accordionHeader}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View style={styles.accordionTitleRow}>
          <Ionicons
            name={icon}
            size={19}
            color={COLORS.text}
          />

          <Text style={styles.accordionTitle}>
            {title}
          </Text>
        </View>

        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={19}
          color={COLORS.text}
        />
      </TouchableOpacity>

      {expanded && (
        <View style={styles.accordionContent}>
          {children}
        </View>
      )}
    </View>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>
        {label}
      </Text>

      <Text style={styles.detailValue}>
        {value || "Not specified"}
      </Text>
    </View>
  );
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function ProductVariantScreen({
  navigation,
  route,
}) {
  const dispatch = useDispatch();
  const {
      productId,
      variantId: initialVariantId,
      productVariants = [],
    } = route.params || {};
  const cartItems = useSelector((s) => s.cart?.allCartItemsList);
 const productVariantDetail = useSelector((state)=>state.category.allProductVariantsListByProdVariants)
  const {
    variantDetails,
    loading,
    error,
  } = useSelector(
    (state) => state.category
  );
  const addedCartStatus= useSelector((state)=>state.cart?.addedCartStatus);
  // const wishlistVariantIds = useMemo(
  //   () => new Set((wishlistItems ?? []).map((w) => Number(w.variant_id))),
  //   [wishlistItems]
  // );
  const [selectedVariantId, setSelectedVariantId] =
  useState(initialVariantId);
  console.log('product variant screen__',variantDetails,productId,initialVariantId)
const { isWishlisted, toggleWishlist } = useWishlist();
const wishlisted = isWishlisted(selectedVariantId);
  const [activeImageIndex, setActiveImageIndex] =
    useState(0);

  const [expandedSections, setExpandedSections] =
    useState({
      fabric: true,
      fit: false,
      sustainability: false,
    });

  const isInBag = (cartItems ?? []).some(
  (i) => Number(i.variantId ?? i.variant_id) === Number(selectedVariantId)
);
// const isWishlisted = wishlistVariantIds.has(Number(selectedVariantId));
// const [isWishlisted, setIsWishlisted] =
//     useState(wishlistVariantIds.has(Number(selectedVariantId)));
  // --------------------------------------------------
  // FETCH VARIANT DETAILS
  // --------------------------------------------------

  useEffect(() => {
    if (productId && selectedVariantId) {
      dispatch(
        actions.fetchProductVariantByProductandVariantId(
          productId,
         selectedVariantId,
        )
      );
    }
  }, [dispatch, productId, selectedVariantId]);

  // --------------------------------------------------
  // VARIANT DATA
  // --------------------------------------------------

  const images = useMemo(
    () => getVariantImages(variantDetails),
    [variantDetails]
  );

  const selectedColor =
    variantDetails?.color || "Unavailable";

  const selectedSize =
    variantDetails?.size || "Unavailable";

  const productName =
    variantDetails?.productName ||
    variantDetails?.product?.name ||
    "Product Details";

  const currentPrice = getPrice(variantDetails);
  const originalPrice = getOriginalPrice(variantDetails);
  const discount = getDiscount(variantDetails);

  const colors = useMemo(() => {
    const values = productVariants
      .map((item) => item.color)
      .filter(Boolean);

    return [...new Set(values)];
  }, [productVariants]);

  const sizes = useMemo(() => {
    const values = productVariants
      .filter((item) => {
        const color = item.color || "";
        return (
          color.toLowerCase() ===
          selectedColor.toLowerCase()
        );
      })
      .map((item) => item.size)
      .filter(Boolean);

    const unique = [...new Set(values)];

    return unique.length
      ? unique
      : [selectedSize];
  }, [productVariants, selectedColor, selectedSize]);
  
  console.log('sizes are well__',sizes)
  // --------------------------------------------------
  // CHANGE VARIANT
  // --------------------------------------------------

  const changeVariant = (color, size) => {
    const matchedVariant = productVariants.find(
      (item) =>
        String(item.color).toLowerCase() ===
          String(color).toLowerCase() &&
        String(item.size).toLowerCase() ===
          String(size).toLowerCase()
    );

    if (!matchedVariant?.id) return;

    setSelectedVariantId(matchedVariant.id);
    setActiveImageIndex(0);
  };

  // --------------------------------------------------
  // ACCORDION
  // --------------------------------------------------

  const toggleSection = (section) => {
    setExpandedSections((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  };

  // --------------------------------------------------
  // IMAGE CAROUSEL
  // --------------------------------------------------

  const handleImageScroll = (event) => {
    const index = Math.round(
      event.nativeEvent.contentOffset.x / SCREEN_WIDTH
    );

    setActiveImageIndex(index);
  };

  // --------------------------------------------------
  // INITIAL LOADING
  // --------------------------------------------------

  if (loading && !variantDetails) {
    return <ProductVariantSkeleton />;
  }

  if (error && !variantDetails) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={COLORS.orange}
        />

        <Text style={styles.errorTitle}>
          Unable to load product
        </Text>

        <Text style={styles.errorMessage}>
          {String(error)}
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={() =>
          dispatch(
                actions.fetchProductVariantByProductandVariantId(
                productId,
                selectedVariantId,
                )
            )
          }
        >
          <Text style={styles.retryText}>
            Try Again
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!variantDetails) {
    return null;
  }

  // --------------------------------------------------
  // SCREEN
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
        <TouchableOpacity
          style={styles.headerIcon}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="chevron-back"
            size={27}
            color={COLORS.text}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Product{"\n"}Details
        </Text>

        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.headerIcon}
            onPress={() => {
              // Connect your native share functionality here.
            }}
          >
            <Ionicons
              name="share-social-outline"
              size={21}
              color={COLORS.text}
            />
          </TouchableOpacity>

          <View style={styles.avatar}>
            <Ionicons
              name="person"
              size={20}
              color={COLORS.secondary}
            />
          </View>
        </View>
      </View> */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 125,
        }}
      >
        {/* HERO IMAGE CAROUSEL */}
        <View style={styles.heroContainer}>
          {images.length > 0 ? (
            <FlatList
              data={images}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item, index) =>
                `${item}-${index}`
              }
              onMomentumScrollEnd={handleImageScroll}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item }}
                  style={styles.heroImage}
                  resizeMode="cover"
                />
              )}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons
                name="image-outline"
                size={55}
                color="#AAAAAA"
              />
              <Text style={styles.placeholderText}>
                Product image unavailable
              </Text>
            </View>
          )}

          <View style={styles.sustainableBadge}>
            <Text style={styles.sustainableText}>
              SUSTAINABLE EDIT
            </Text>
          </View>

          {/* IMAGE DOTS */}
          {images.length > 1 && (
            <View style={styles.imageDots}>
              {images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.imageDot,
                    activeImageIndex === index &&
                      styles.activeImageDot,
                  ]}
                />
              ))}
            </View>
          )}

          <View style={styles.imageCounter}>
            <Text style={styles.imageCounterText}>
              {images.length
                ? `${activeImageIndex + 1} / ${images.length}`
                : "0 / 0"}
            </Text>
          </View>
        </View>

        {/* PRODUCT INFORMATION */}
        <View style={styles.content}>
          {/* BRAND AND RATING */}
          <View style={styles.brandRow}>
            <Text style={styles.brandText}>
              {variantDetails.brand || "ATELIER CORE • SS24"}
            </Text>

            <View style={styles.ratingBadge}>
              <Ionicons
                name="star"
                size={14}
                color="#B44A25"
              />

              <Text style={styles.ratingText}>
                {variantDetails.rating || "4.9"}
              </Text>

              <Text style={styles.ratingCount}>
                ({variantDetails.reviewCount || 128})
              </Text>
            </View>
          </View>

          {/* PRODUCT NAME */}
          <Text style={styles.productTitle}>
            {variantDetails?.productVariantName}
          </Text>

          {/* PRICE */}
          <View style={styles.priceRow}>
            <Text style={styles.currentPrice}>
              {formatPrice(currentPrice)}
            </Text>

            {discount > 0 && (
              <>
                <Text style={styles.oldPrice}>
                  {formatPrice(originalPrice)}
                </Text>

                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>
                    {discount}% OFF
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* MODEL INFORMATION */}
          <View style={styles.modelInfo}>
            <MaterialCommunityIcons
              name="tape-measure"
              size={18}
              color={COLORS.orange}
            />

            <Text style={styles.modelText}>
              Model is <Text style={styles.modelBold}>6'1"</Text>
              {" "}wearing size{" "}
              <Text style={styles.modelBold}>
                {selectedSize}
              </Text>
              {" "} (True Boxy Fit)
            </Text>
          </View>

          {/* COLOR SELECTOR */}
          <View style={styles.section}>
            <View style={styles.selectorHeader}>
              <Text style={styles.sectionLabel}>
                COLOR VARIANT
              </Text>

              <Text style={styles.selectedOption}>
                {selectedColor}
              </Text>
            </View>

            <View style={styles.colorRow}>
              {(colors.length ? colors : [selectedColor]).map(
                (color) => {
                  const isSelected =
                    color.toLowerCase() ===
                    selectedColor.toLowerCase();

                  return (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.colorOuter,
                        isSelected && styles.colorOuterSelected,
                      ]}
                      onPress={() =>
                        changeVariant(color, selectedSize)
                      }
                      activeOpacity={0.8}
                    >
                      <View
                        style={[
                          styles.colorSwatch,
                          {
                            backgroundColor:
                              COLOR_MAP[color] || "#CCCCCC",
                          },
                        ]}
                      >
                        {isSelected && (
                          <Ionicons
                            name="checkmark"
                            size={19}
                            color={
                              color === "White" ||
                              color === "Cream"
                                ? "#222222"
                                : "#FFFFFF"
                            }
                          />
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                }
              )}
            </View>
          </View>

          {/* SIZE SELECTOR */}
          <View style={styles.section}>
            <View style={styles.selectorHeader}>
              <View style={styles.sizeLabelRow}>
                <Text style={styles.sectionLabel}>
                  SELECT SIZE
                </Text>
              
                <Text style={styles.selectedSizeLabel}>
                  • Size {selectedSize} Selected
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => {
                  // Connect your size guide modal here.
                }}
              >
                <Text style={styles.sizeGuide}>
                  ▤ Size Guide
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sizeRow}>
              {["XS", "S", "M", "L", "XL", "XXL"].map(
                (size) => {
                  const isAvailable = sizes.some(
                    (availableSize) =>
                      String(availableSize).toUpperCase() === size
                  );

                  const isSelected =
                    selectedSize.toUpperCase() === size;

                  return (
                    <TouchableOpacity
                      key={size}
                      disabled={!isAvailable}
                      onPress={() =>
                        changeVariant(selectedColor, size)
                      }
                      style={[
                        styles.sizeButton,
                        isSelected && styles.sizeButtonSelected,
                        !isAvailable && styles.sizeButtonDisabled,
                      ]}
                    >
                      <Text
                        style={[
                          styles.sizeButtonText,
                          isSelected &&
                            styles.sizeButtonTextSelected,
                          !isAvailable &&
                            styles.sizeButtonTextDisabled,
                        ]}
                      >
                        {size}
                      </Text>
                    </TouchableOpacity>
                  );
                }
              )}
            </View>
          </View>

          {/* DELIVERY AND RETURNS */}
          <View style={styles.deliveryRow}>
            <View style={styles.deliveryCard}>
              <Ionicons
                name="car-outline"
                size={22}
                color={COLORS.orange}
              />

              <View>
                <Text style={styles.deliveryTitle}>
                  Complimentary
                </Text>
                <Text style={styles.deliverySubtitle}>
                  Express delivery
                </Text>
              </View>
            </View>

            <View style={styles.deliveryCard}>
              <Ionicons
                name="refresh-circle-outline"
                size={23}
                color={COLORS.orange}
              />

              <View>
                <Text style={styles.deliveryTitle}>
                  Free 30-Day
                </Text>
                <Text style={styles.deliverySubtitle}>
                  Hassle-free returns
                </Text>
              </View>
            </View>
          </View>

          {/* FABRIC AND CARE */}
          <AccordionSection
            title="Fabric & Care"
            icon="shirt-outline"
            expanded={expandedSections.fabric}
            onPress={() => toggleSection("fabric")}
          >
            <DetailRow
              label="Composition"
              value={
                variantDetails.composition ||
                "100% Organic Combed Cotton"
              }
            />

            <DetailRow
              label="Knit Density"
              value={
                variantDetails.knitDensity ||
                "280 GSM Heavyweight Jersey"
              }
            />

            <DetailRow
              label="Washing"
              value={
                variantDetails.washing ||
                "Machine wash cold, air flat dry"
              }
            />

            <DetailRow
              label="Origin"
              value={
                variantDetails.origin ||
                "Crafted in Barcelos, Portugal"
              }
            />
          </AccordionSection>

          {/* SILHOUETTE AND FIT */}
          <AccordionSection
            title="Silhouette & Fit"
            icon="shirt-outline"
            expanded={expandedSections.fit}
            onPress={() => toggleSection("fit")}
          >
            <DetailRow
              label="Fit"
              value={variantDetails.fit || "Oversized"}
            />

            <DetailRow
              label="Silhouette"
              value={
                variantDetails.silhouette ||
                "Relaxed boxy silhouette"
              }
            />

            <DetailRow
              label="SKU"
              value={variantDetails.sku}
            />
          </AccordionSection>

          {/* SUSTAINABILITY */}
          <AccordionSection
            title="Sustainability Standards"
            icon="leaf-outline"
            expanded={expandedSections.sustainability}
            onPress={() => toggleSection("sustainability")}
          >
            <DetailRow
              label="Material"
              value={
                variantDetails.material ||
                "Organic cotton"
              }
            />

            <DetailRow
              label="Production"
              value={
                variantDetails.production ||
                "Responsible manufacturing"
              }
            />
          </AccordionSection>

          {/* WEAR IT WITH */}
          {variantDetails.relatedProducts?.length > 0 && (
            <View style={styles.relatedSection}>
              <View style={styles.relatedHeader}>
                <Text style={styles.sectionLabel}>
                  WEAR IT WITH
                </Text>

                <Text style={styles.relatedLink}>
                  Curated Essentials
                </Text>
              </View>

              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={variantDetails.relatedProducts}
                keyExtractor={(item) =>
                  String(item.id)
                }
                renderItem={({ item }) => (
                  <View style={styles.relatedCard}>
                    <Image
                      source={{
                        uri: getImageUri(item.image),
                      }}
                      style={styles.relatedImage}
                    />

                    <Text
                      style={styles.relatedName}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>

                    <Text style={styles.relatedPrice}>
                      {formatPrice(item.price)}
                    </Text>
                  </View>
                )}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* FIXED BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => toggleWishlist(selectedVariantId)}
        >
          <Ionicons
            name={
              wishlisted ? "heart" : "heart-outline"
            }
            size={24}
            color={wishlisted ? "#C51D23" : COLORS.black}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addToBagButton}
          activeOpacity={0.85}
           onPress={() =>
              isInBag
                ? navigation.navigate("Bag") // your cart route name
                : dispatch(actions.addtoCartFromVariant(selectedVariantId))
            }
        >
          <Text style={styles.addToBagText}>
          {isInBag ? "Go to Bag" : `Add to Bag  •  ${formatPrice(currentPrice)}`}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Variant refresh indicator */}
      {loading && variantDetails && (
        <View style={styles.refreshOverlay}>
          <ActivityIndicator
            size="small"
            color={COLORS.white}
          />
        </View>
      )}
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

  header: {
    height: 62,
    backgroundColor: COLORS.background,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },

  headerIcon: {
    width: 40,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 19,
    lineHeight: 22,
    fontWeight: "600",
    textAlign: "center",
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 20,
    backgroundColor: "#E6E0D8",
    alignItems: "center",
    justifyContent: "center",
  },

  heroContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.3,
    backgroundColor: "#E6E4DE",
    position: "relative",
  },

  heroImage: {
    width: SCREEN_WIDTH,
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAE9E5",
  },

  placeholderText: {
    marginTop: 8,
    color: COLORS.secondary,
    fontSize: 13,
  },

  sustainableBadge: {
    position: "absolute",
    top: 13,
    left: 16,
    backgroundColor: "#FFFFFFE8",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },

  sustainableText: {
    color: COLORS.orange,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.7,
  },

  imageDots: {
    position: "absolute",
    bottom: 14,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFFE8",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  imageDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
    backgroundColor: "#C3C3C3",
  },

  activeImageDot: {
    width: 8,
    height: 8,
    backgroundColor: COLORS.black,
  },

  imageCounter: {
    position: "absolute",
    bottom: 13,
    right: 16,
    paddingHorizontal: 11,
    paddingVertical: 6,
    backgroundColor: "#FFFFFFE8",
    borderRadius: 20,
  },

  imageCounterText: {
    fontSize: 11,
    color: COLORS.text,
    fontWeight: "500",
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 17,
  },

  brandRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  brandText: {
    color: "#777777",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.6,
  },

  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 15,
    backgroundColor: "#EEEEF0",
  },

  ratingText: {
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 12,
  },

  ratingCount: {
    color: "#666666",
    fontSize: 11,
  },

  productTitle: {
    marginTop: 12,
    color: COLORS.text,
    fontSize: 29,
    lineHeight: 36,
    fontWeight: "700",
    letterSpacing: -0.8,
  },

  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },

  currentPrice: {
    color: COLORS.text,
    fontSize: 29,
    fontWeight: "600",
  },

  oldPrice: {
    color: "#888888",
    fontSize: 17,
    textDecorationLine: "line-through",
  },

  discountBadge: {
    backgroundColor: "#FCE0D8",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  discountText: {
    color: "#7E2E17",
    fontSize: 11,
    fontWeight: "700",
  },

  modelInfo: {
    marginTop: 13,
    backgroundColor: "#F0F0F2",
    minHeight: 43,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  modelText: {
    color: "#555555",
    fontSize: 13,
  },

  modelBold: {
    color: COLORS.text,
    fontWeight: "700",
  },

  section: {
    marginTop: 27,
  },

  selectorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionLabel: {
    color: "#777777",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },

  selectedOption: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "600",
  },

  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginTop: 12,
  },

  colorOuter: {
    width: 45,
    height: 45,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },

  colorOuterSelected: {
    borderColor: COLORS.black,
  },

  colorSwatch: {
    width: 33,
    height: 33,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  sizeLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  selectedSizeLabel: {
    color: COLORS.orange,
    fontSize: 11,
    fontWeight: "600",
  },

  sizeGuide: {
    color: COLORS.orange,
    fontSize: 11,
    fontWeight: "600",
  },

  sizeRow: {
    flexDirection: "row",
    gap: 4,
    marginTop: 10,
  },

  sizeButton: {
    flex: 1,
    height: 43,
    backgroundColor: "#EEEEF0",
    alignItems: "center",
    justifyContent: "center",
  },

  sizeButtonSelected: {
    backgroundColor: COLORS.black,
  },

  sizeButtonDisabled: {
    opacity: 0.4,
  },

  sizeButtonText: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.text,
  },

  sizeButtonTextSelected: {
    color: COLORS.white,
  },

  sizeButtonTextDisabled: {
    color: "#999999",
  },

  deliveryRow: {
    flexDirection: "row",
    gap: 5,
    marginTop: 21,
    marginBottom: 19,
  },

  deliveryCard: {
    flex: 1,
    minHeight: 54,
    backgroundColor: "#F0F0F2",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 5,
  },

  deliveryTitle: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: "700",
  },

  deliverySubtitle: {
    color: "#777777",
    fontSize: 10,
    marginTop: 2,
  },

  accordion: {
    backgroundColor: "#F0F0F2",
    marginBottom: 5,
  },

  accordionHeader: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },

  accordionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  accordionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "600",
  },

  accordionContent: {
    paddingHorizontal: 12,
    paddingBottom: 10,
  },

  detailRow: {
    minHeight: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  detailLabel: {
    color: "#666666",
    fontSize: 12,
    flex: 1,
  },

  detailValue: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "500",
    flex: 1.6,
    textAlign: "right",
  },

  relatedSection: {
    marginTop: 37,
  },

  relatedHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  relatedLink: {
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: "500",
  },

  relatedCard: {
    width: 145,
    marginRight: 12,
  },

  relatedImage: {
    width: 145,
    height: 190,
    backgroundColor: "#EAE8E3",
  },

  relatedName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 7,
  },

  relatedPrice: {
    color: "#444444",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 5,
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    minHeight: 78,
    backgroundColor: COLORS.background,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 9,
  },

  favoriteButton: {
    width: 53,
    height: 53,
    borderRadius: 30,
    backgroundColor: "#EEEEF0",
    alignItems: "center",
    justifyContent: "center",
  },

  addToBagButton: {
    flex: 1,
    height: 53,
    borderRadius: 30,
    backgroundColor: COLORS.black,
    alignItems: "center",
    justifyContent: "center",
  },

  addToBagText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "600",
  },

  // Skeleton styles

  skeletonContent: {
    padding: 16,
  },

  skeletonRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },

  skeletonSwatches: {
    flexDirection: "row",
    gap: 14,
    marginTop: 14,
  },

  skeletonSizes: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  skeletonDelivery: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
  },

  skeletonRelated: {
    flexDirection: "row",
    gap: 12,
    marginTop: 14,
  },

  errorContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
    marginTop: 12,
  },

  errorMessage: {
    color: COLORS.secondary,
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
  },

  retryButton: {
    marginTop: 20,
    paddingHorizontal: 25,
    paddingVertical: 12,
    backgroundColor: COLORS.black,
    borderRadius: 25,
  },

  retryText: {
    color: COLORS.white,
    fontWeight: "600",
  },

  refreshOverlay: {
    position: "absolute",
    top: 70,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 20,
    backgroundColor: "#222222",
    alignItems: "center",
    justifyContent: "center",
  },
});
