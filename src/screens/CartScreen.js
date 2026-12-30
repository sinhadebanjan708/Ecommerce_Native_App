
import React, { useMemo, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { getAuthSession } from "../utils/authStorage";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import * as actions from "../redux/actions"
import CartSkeleton from "../skeletionLoader/CartSkeleton";
import { storeTotalAmount,storeSubTotalAmount } from "../redux/slices/cartSlice";
// --------------------------------------------------
// DEMO DATA
// Replace these arrays with your Redux cart/wishlist
// data when connecting your existing APIs.
// --------------------------------------------------

const INITIAL_CART = [
  {
    id: 1,
    name: "Oversized Heavyweight Tee",
    brand: "ATELIER STUDIO",
    color: "Washed Charcoal",
    size: "L",
    price: 45,
    quantity: 1,
    tag: "Core",
    image: null,
  },
  {
    id: 2,
    name: "Relaxed Pleated Chinos",
    brand: "ATELIER TAILORING",
    color: "Camel",
    size: "32",
    price: 88,
    quantity: 1,
    tag: "New",
    image: null,
  },
];

const INITIAL_WISHLIST = [
  {
    id: 3,
    name: "Raw Wool Trench",
    brand: "ATELIER OUTERWEAR",
    price: 240,
    image: null,
  },
  {
    id: 4,
    name: "Chunky Lug Derby",
    brand: "ATELIER FOOTWEAR",
    price: 165,
    image: null,
  },
];

const money = (value) => `₹${Number(value || 0).toFixed(2)}`;

export default function CartScreen({ navigation }) {
  const address = useSelector((state)=>state.auth.address)
    const wishlistItemsReducer= useSelector((state)=>state.wishlist?.wishlistItemsList);
    const IMAGE_BASE_URL = "https://placard-riverbank-paternity.ngrok-free.dev/api/ecommerce";
  const dispatch = useDispatch();
  const allCartItemsList = useSelector((state)=>state.cart.allCartItemsList)
  const {totalAmount,loading,
    totalQuantity,
 } = useSelector((state)=>state.cart)
  const [cartItems, setCartItems] = useState(allCartItemsList);
  const [wishlistItems, setWishlistItems] = useState([]);

  const [promoInput, setPromoInput] = useState("SUMMER20");
  const [appliedPromo, setAppliedPromo] = useState("SUMMER20");
  const [promoDiscount, setPromoDiscount] = useState(26.60);

  const [notificationCount] = useState(1);
 let tax = 8.50;
 const getImageUrl = (path) => {
  if (typeof path !== "string" || !path.trim()) {
    return null;
  }

  if (path.startsWith("http")) {
    return path;
  }

  return `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;
};

useFocusEffect(
  React.useCallback(() => {
    dispatch(actions.fetchAllCartItems())
    dispatch(actions.fetchAllWishlistItems());
  }, [dispatch])
  );

React.useEffect(()=>{
    if(wishlistItemsReducer && wishlistItemsReducer.length > 0){
        setWishlistItems(wishlistItemsReducer)
    }else{
        setWishlistItems([])
    }
  },[wishlistItemsReducer])

  React.useEffect(()=>{
    if(allCartItemsList && allCartItemsList.length > 0){
        setCartItems(allCartItemsList)
    }else{
        setCartItems([])
    }
  },[allCartItemsList])

  React.useEffect(() => {
  dispatch(storeTotalAmount(Number(totalAmount) + tax));
}, [totalAmount, dispatch]);


  console.log('cart items list__',wishlistItemsReducer,wishlistItems)
  // --------------------------------------------------
  // CALCULATIONS
  // --------------------------------------------------
  console.log('total amount___',totalAmount)
  const subtotal = useMemo(() => {
    return cartItems.reduce(
      (total, item) =>
        total + Number(item.item_total) * item.quantity,
      0
    );
  }, [cartItems]);

React.useEffect(() => {
  dispatch(storeSubTotalAmount(subtotal));
}, [subtotal, dispatch]);

  const totalItems = useMemo(() => {
    return cartItems.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }, [cartItems]);

  const discount = Math.min(promoDiscount, totalAmount);

 

  let shipping = totalAmount >= 145 ? 0 : 12;

  const total = Math.max(0, totalAmount) + tax + shipping;

  const remainingForFreeShipping = Math.max(0, 145 - totalAmount);

  const shippingProgress = Math.min(totalAmount / 145, 1);

  const addTaxPaymentTotalAmount = async(amountTotal)=>{
    if(amountTotal == 0 || amountTotal == 0.0){
        return money(Number(amountTotal))
    }else if(amountTotal > 0){
        return money(Number(amountTotal) + tax)
    }
  }

  // --------------------------------------------------
  // CART ACTIONS
  // --------------------------------------------------
  if (loading) {
  return <CartSkeleton />;
}
const updateQuantity = async (variant, action) => {
  console.log("variant__", variant.id);

  const nextQuantity =
    action === "increase"
      ? variant.quantity + 1
      : variant.quantity - 1;

  // Quantity reaches zero: delete item and stop execution
  if (nextQuantity <= 0) {
    try {
      await dispatch(
        actions.deleteCartlistItem(variant.id)
      ).unwrap();

      setCartItems((previous) =>
        previous.filter((item) => item.id !== variant.id)
      );
    } catch (error) {
      console.log("Failed to delete wishlist item:", error);
    }

    return; // Important: prevents the quantity API from executing
  }

  // Increase quantity
  if (action === "increase") {
    await dispatch(
      actions.updateCartQuantityandSize(
        nextQuantity,
        variant.variant.size,
        variant.id
      )
    );
  } else {
    // Decrease quantity
    await dispatch(
      actions.updateCartQuantityandSize(
        nextQuantity,
        variant.variant.size,
        variant.id
      )
    );
  }

  setCartItems((previous) =>
    previous.map((item) =>
      item.id === variant.id
        ? { ...item, quantity: nextQuantity }
        : item
    )
  );
};
// const updateQuantity = async (variant, action) => {
//   const nextQuantity =
//     action === "increases"
//       ? variant.quantity + 1
//       : variant.quantity - 1;

//   // If quantity decreases from 1 to 0, delete wishlist item
//   if (action !== "increases" && nextQuantity === 0) {
//     try {
//       await dispatch(
//         actions.deleteCartlistItem(variant.id)
//       )

//       setCartItems((previous) =>
//         previous.filter((item) => item.id !== variant.id)
//       );
//     } catch (error) {
//       console.log("Wishlist item deletion failed:", error);
//     }

//     return;
//   }

//   // Increase quantity API
//   if (action === "increases") {
//     dispatch(
//       actions.updateCartQuantityandSize(
//         Math.max(1, nextQuantity),
//         variant.variant.size,
//         variant.id
//       )
//     );
//   } 
//   // Decrease quantity API
//   else {
//     dispatch(
//       actions.updateCartQuantityandSize(
//         Math.max(1, nextQuantity),
//         variant.variant.size,
//         variant.id
//       )
//     );
//   }

//   // Update local state
//   setCartItems((previous) =>
//     previous.map((item) =>
//       item.id === variant.id
//         ? { ...item, quantity: Math.max(1, nextQuantity) }
//         : item
//     )
//   );
// };
  const removeCartItem = (id) => {
      dispatch(actions.deleteCartlistItem(id))
      setCartItems((previous) =>
        previous.filter((item) => item.id !== id)
    );
  };

  const moveToBag = async (item) => {
    await dispatch(actions.addtoCart(item.id));
    setCartItems((previous) => {
      const existing = previous.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existing) {
        return previous.map((cartItem) =>
          cartItem.id === item.id
            ? {
                ...cartItem,
                quantity: cartItem.quantity + 1,
              }
            : cartItem
        );
      }

      return [
        ...previous,
        {
          ...item,
          quantity: 1,
          color: item.color || "",
          size: item.size || "",
        },
      ];
    });

    setWishlistItems((previous) =>
      previous.filter(
        (wishlistItem) => wishlistItem.id !== item.id
      )
    );
  };

  const removeWishlistItem = (id) => {
    
    setWishlistItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  // --------------------------------------------------
  // PROMO
  // --------------------------------------------------

  const applyPromo = () => {
    if (promoInput.trim().toUpperCase() === "SUMMER20") {
      setAppliedPromo("SUMMER20");
      setPromoDiscount(subtotal * 0.2);
    } else {
      setAppliedPromo("");
      setPromoDiscount(0);
    }
  };

  // --------------------------------------------------
  // PRODUCT IMAGE
  // --------------------------------------------------

  const ProductImage = ({ uri, tag }) => (
    <View style={styles.productImageContainer}>
      {uri ? (
        <Image
         source={{
            uri: getImageUrl(uri?.[0]?.image_url),
          }}
          style={styles.productImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Ionicons
            name="image-outline"
            size={28}
            color="#B8B8B8"
          />
        </View>
      )}

      {tag ? (
        <View style={styles.productTag}>
          <Text style={styles.productTagText}>{tag}</Text>
        </View>
      ) : null}
    </View>
  );

  // --------------------------------------------------
  // CART PRODUCT CARD
  // --------------------------------------------------

  const renderCartItem = (item) => {
    const variant= item.variant
    return <View style={styles.cartProductCard} key={item.id}>
      <ProductImage
        uri={item.images}
        tag={variant.tag}
      />

      <View style={styles.cartProductDetails}>
        <View style={styles.productTopRow}>
          <Text style={styles.productBrand}>
            {variant.brand}
          </Text>

          <Pressable
            onPress={() => removeCartItem(item.id)}
            hitSlop={10}
          >
            <Ionicons
              name="trash-outline"
              size={17}
              color="#555"
            />
          </Pressable>
        </View>

        <View style={styles.productDescription}>
          <Text
            style={styles.productName}
            numberOfLines={2}
          >
            {item.product.name}
          </Text>

          <Text style={styles.productVariant}>
            {variant.color}
            {variant.color && variant.size ? " · " : ""}
            Size {variant.size}
          </Text>
        </View>
        <View style={styles.productDescription}>
            <Text style={styles.skuName}>{variant.sku}</Text>
        </View>

        <View style={styles.productBottomRow}>
          <Text style={styles.productPrice}>
            {money(variant.sale_price)}
          </Text>

          <View style={styles.quantityControl}>
            <Pressable
              onPress={() =>
                updateQuantity(item, "decrease")
              }
              hitSlop={8}
            >
              <Ionicons
                name="remove"
                size={17}
                color="#222"
              />
            </Pressable>

            <Text style={styles.quantityText}>
              {item.quantity}
            </Text>

            <Pressable
              onPress={() =>
                updateQuantity(item, "increase")
              }
              hitSlop={8}
            >
              <Ionicons
                name="add"
                size={18}
                color="#222"
              />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  };

  const handleProceedToCheckout = async () => {
  try {
    const session = await getAuthSession();
    // Check login status
    const isLoggedIn = Boolean(
      session?.accessToken && session?.refreshToken
    );

    // Support the existing user/session field names
    const userInformation =
      session?.userInformation ||
      session?.user ||
      session?.loggedInUser;

    const address = session?.address;

    console.log('cart_screen',session?.address)

    const hasUserInformation =
      userInformation &&
      typeof userInformation === "object" &&
      Object.keys(userInformation).length > 0;

    // const hasAddress =
    //   address &&
    //   typeof address === "object" &&
    //   Object.keys(address).length > 0;
    const hasAddress =
  address &&
  (Array.isArray(address) ? address.length > 0 : Object.keys(address).length > 0);

if (hasAddress) {
  await SecureStore.setItemAsync("user-address", JSON.stringify(address));
}
// otherwise keep whatever is already stored
    // Logged in + user information + address available
    if (isLoggedIn && hasUserInformation && hasAddress) {
      navigation.navigate("Bag", {
        screen: "CheckoutOrderSummaryScreen",
      });
    } else {
      // Not logged in or missing user/address information
      navigation.navigate("Bag", {
        screen: "CheckoutLoginScreen",
      });
    }
  } catch (error) {
    console.log("Checkout session error:", error);

    // If session cannot be read, don't bypass address collection
    navigation.navigate("Bag", {
      screen: "CheckoutLoginScreen",
    });
  }
};
  // --------------------------------------------------
  // WISHLIST CARD
  // --------------------------------------------------

  const renderWishlistItem = (item) => {
    console.log('wishlist item___',item)
   return <View style={styles.wishlistCard}
    // key={item.variant?.id}
    >
      <View style={styles.wishlistImageContainer}>
        {item?.variant?.images ? (
          <Image
            source={{
            uri: getImageUrl(item?.variant.images[0]?.image_url),
          }}
            style={styles.wishlistImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons
              name="image-outline"
              size={28}
              color="#B8B8B8"
            />
          </View>
        )}

        <Pressable
          style={styles.wishlistHeart}
          onPress={() => removeWishlistItem(item.id)}
        >
          <Ionicons
            name="heart"
            size={19}
            color="#A94720"
          />
        </Pressable>
      </View>

      <View style={styles.wishlistDetails}>
        <Text style={styles.wishlistBrand}>
          {item?.variant?.sku}
        </Text>
        <Text style={styles.wishlistBrand}>
          {item?.variant?.color}
        </Text>
        <Text
          style={styles.wishlistName}
          numberOfLines={1}
        >
          {item?.productVariantName}
        </Text>

        <View style={styles.wishlistBottom}>
          <Text style={styles.wishlistPrice}>
            ₹{item?.variant?.sale_price}
          </Text>

          <Pressable
            style={styles.moveToBagButton}
            onPress={() => moveToBag(item)}
          >
            <Text style={styles.moveToBagText}>
              MOVE TO BAG
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  }

  // --------------------------------------------------
  // MAIN SCREEN
  // --------------------------------------------------

  return (
    <SafeAreaView
      style={styles.screen}
      edges={["top", "left", "right"]}
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F8F8FA"
      />

         <View style={styles.shippingCard}>
          <View style={styles.shippingTitleRow}>
            <View style={styles.shippingTitle}>
              <Ionicons
                name="car-outline"
                size={20}
                color="#A94720"
              />

              <Text style={styles.shippingHeading}>
                Express Shipping
              </Text>
            </View>

            <View style={styles.almostBadge}>
              <Text style={styles.almostBadgeText}>
                ALMOST THERE
              </Text>
            </View>
          </View>

          <Text style={styles.shippingDescription}>
            {remainingForFreeShipping > 0 ? (
              <>
                Add{" "}
                <Text style={styles.shippingBold}>
                  {money(remainingForFreeShipping)}
                </Text>{" "}
                more for Free Express Delivery!
              </>
            ) : (
              "You've unlocked Free Express Delivery!"
            )}
          </Text>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${shippingProgress * 100}%`,
                },
              ]}
            />
          </View>

          <View style={styles.shippingFooter}>
            <Text style={styles.shippingFooterText}>
              {money(subtotal)} unlocked
            </Text>

            <Text style={styles.shippingFooterText}>
              Goal: ₹145.00
            </Text>
          </View>
        </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* EXPRESS SHIPPING */}

       

        {/* BAG TITLE */}

        <View style={styles.sectionHeadingRow}>
          <View style={styles.sectionTitleGroup}>
            <Text style={styles.sectionHeading}>
              Your Bag
            </Text>

            <Text style={styles.itemCount}>
              ({totalItems} items)
            </Text>
          </View>
        </View>

        {/* CART ITEMS */}

        {cartItems.length > 0 ? (
          cartItems.map(renderCartItem)
        ) : (
          <View style={styles.emptyCart}>
            <Ionicons
              name="bag-outline"
              size={38}
              color="#999"
            />
            <Text style={styles.emptyCartText}>
              Your shopping bag is empty
            </Text>
          </View>
        )}

        {/* PROMOTION */}
     {totalAmount > 0 &&
        <View style={styles.promoCard}>
          <Text style={styles.promoLabel}>
            PROMOTION OR GIFT CARD
          </Text>

          <View style={styles.promoInputRow}>
            <TextInput
              style={styles.promoInput}
              placeholder="Enter promo code"
              placeholderTextColor="#999"
              value={promoInput}
              onChangeText={setPromoInput}
              autoCapitalize="characters"
            />

            <Pressable
              style={styles.applyButton}
              onPress={applyPromo}
            >
              <Text style={styles.applyButtonText}>
                APPLY
              </Text>
            </Pressable>
          </View>

          {appliedPromo ? (
            <View style={styles.appliedPromo}>
              <Ionicons
                name="ribbon-outline"
                size={15}
                color="#A94720"
              />

              <Text style={styles.appliedPromoText}>
                {appliedPromo} (-{money(discount)})
              </Text>

              <Pressable
                onPress={() => {
                  setAppliedPromo("");
                  setPromoDiscount(0);
                }}
              >
                <Ionicons
                  name="close"
                  size={18}
                  color="#552719"
                />
              </Pressable>
            </View>
          ) : null}
        </View>
       }
        {/* ORDER SUMMARY */}
        {totalAmount > 0 &&
        <View style={styles.summaryCard}>
          <Text style={styles.summaryHeading}>
            Order Summary
          </Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Subtotal
            </Text>

            <Text style={styles.summaryValue}>
              {money(totalAmount)}
            </Text>
          </View>

          {/* <View style={styles.summaryRow}>
            <View style={styles.discountLabelRow}>
              <Text style={styles.discountLabel}>
                Discount
              </Text>

              {appliedPromo ? (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountBadgeText}>
                    20% OFF
                  </Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.discountValue}>
              -{money(discount)}
            </Text>
          </View> */}

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Estimated Tax
            </Text>

            <Text style={styles.summaryValue}>
              {money(tax)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <View style={styles.shippingLabelRow}>
              <Text style={styles.summaryLabel}>
                Standard Shipping
              </Text>

              <Ionicons
                name="help-circle-outline"
                size={13}
                color="#777"
              />
            </View>

            <Text style={styles.freeShipping}>
              {shipping === 0 ? "FREE" : money(shipping)}
            </Text>
          </View>

          <View style={styles.totalDivider} />

          <View style={styles.totalRow}>
            <View>
              <Text style={styles.totalLabel}>
                Total
              </Text>

              <Text style={styles.totalSubtext}>
                Includes taxes & duties
              </Text>
            </View>

            <Text style={styles.totalAmount}>
              {money(total)}
            </Text>
          </View>
        </View>
         }
        {/* WISHLIST */}

        <View style={styles.wishlistSection}>
          <View style={styles.wishlistHeadingRow}>
            <View style={styles.wishlistTitleGroup}>
              <Ionicons
                name="heart-outline"
                size={21}
                color="#A94720"
              />

              <Text style={styles.wishlistHeading}>
                Saved in Wishlist
              </Text>

              <Text style={styles.itemCount}>
                ({wishlistItems?.length})
              </Text>
            </View>

            <Pressable
              onPress={() =>
                navigation?.navigate("Saved")
              }
            >
              <Text style={styles.viewAll}>
                VIEW ALL
              </Text>
            </Pressable>
          </View>

          <View style={styles.wishlistGrid}>
           {wishlistItems.map((item) => (
                <React.Fragment key={String(item.id)}>
                    {renderWishlistItem(item)}
                </React.Fragment>
                ))}
            {wishlistItems.length === 0 && (
                <View
                    style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    paddingVertical: 40,
                    }}
                >
                    <Text>No Saved Variants Found</Text>
                </View>
                )}
          </View>
        </View>

        {/* TRUST FEATURES */}

        <View style={styles.trustRow}>
          <View style={styles.trustCard}>
            <Ionicons
              name="sync-circle-outline"
              size={21}
              color="#A94720"
            />

            <View>
              <Text style={styles.trustTitle}>
                30-Day Returns
              </Text>

              <Text style={styles.trustSubtitle}>
                Hassle-free pickups
              </Text>
            </View>
          </View>

          <View style={styles.trustCard}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color="#A94720"
            />

            <View>
              <Text style={styles.trustTitle}>
                Secure Pay
              </Text>

              <Text style={styles.trustSubtitle}>
                256-bit encryption
              </Text>
            </View>
          </View>
        </View>

        <View style={{ height: 15 }} />
      </ScrollView>

      {/* STICKY CHECKOUT FOOTER */}

      <View style={styles.checkoutFooter}>
        <View style={styles.checkoutTotal}>
          <Text style={styles.checkoutCaption}>
            TOTAL ({totalItems} ITEMS)
          </Text>

          <Text style={styles.checkoutPrice}>
            {addTaxPaymentTotalAmount(Number(totalAmount))}
          </Text>
        </View>

        <Pressable
          style={[
            styles.checkoutButton,
            cartItems.length === 0 && styles.disabledCheckout,
          ]}
          disabled={cartItems.length === 0}
          onPress={handleProceedToCheckout}
        >
          <Text style={styles.checkoutButtonText}>
            Proceed to Checkout
          </Text>

          <Ionicons
            name="arrow-forward"
            size={19}
            color="#FFFFFF"
          />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8F8FA",
  },

  // HEADER

  header: {
    height: 64,
    backgroundColor: "#F8F8FA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#EEEEEE",
  },

  headerSide: {
    width: 42,
  },

  headerTitle: {
    fontSize: 17,
    lineHeight: 21,
    fontWeight: "700",
    color: "#171717",
    textAlign: "center",
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  headerIcon: {
    width: 30,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },

  notificationDot: {
    position: "absolute",
    top: 5,
    right: 3,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#A94720",
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#D9D1C7",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 15,
    marginTop:0
  },

  // SHIPPING

shippingCard: {
  backgroundColor: "#F0F0F2",
  borderRadius: 27,
  padding: 13,
  marginTop:35,
  margin:13,
//   marginBottom: 17,

},

  shippingTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  shippingTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  shippingHeading: {
    fontSize: 17,
    fontWeight: "600",
    color: "#222",
  },

  almostBadge: {
    backgroundColor: "#F9E5DF",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },

  almostBadgeText: {
    color: "#A94720",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  shippingDescription: {
    fontSize: 13,
    color: "#555",
    marginTop: 6,
    marginBottom: 8,
  },

  shippingBold: {
    fontSize: 17,
    fontWeight: "800",
    color: "#111",
  },

  progressBackground: {
    height: 8,
    backgroundColor: "#DADADD",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#050505",
    borderRadius: 10,
  },

  shippingFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },

  shippingFooterText: {
    fontSize: 11,
    color: "#444",
  },

  // SECTION HEADINGS

  sectionHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  sectionTitleGroup: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
  },

  sectionHeading: {
    fontSize: 20,
    fontWeight: "800",
    color: "#171717",
  },

  itemCount: {
    fontSize: 12,
    color: "#666",
  },

  reserveText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: "#444",
  },

  // CART CARD

  cartProductCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 26,
    padding: 10,
    marginBottom: 9,
    minHeight: 151,
    gap: 12,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.025,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },

  productImageContainer: {
    width: 96,
    height: 128,
    borderRadius: 16,
    backgroundColor: "#EBE9E5",
    overflow: "hidden",
    position: "relative",
  },

  productImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAE8E4",
  },

  productTag: {
    position: "absolute",
    left: 5,
    bottom: 5,
    backgroundColor: "#E6E2DD",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },

  productTagText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#222",
  },

  cartProductDetails: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: 2,
  },

  productTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  productBrand: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.4,
    color: "#555",
  },

  productDescription: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 5,
  },

  skuName: {
    fontSize: 16,
    fontWeight: "400",
    color: "#191919",
  },

  productVariant: {
    fontSize: 12,
    color: "#666",
    marginTop: 3,
  },

  productBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  productPrice: {
    fontSize: 17,
    fontWeight: "800",
    color: "#171717",
  },

  quantityControl: {
    height: 33,
    minWidth: 90,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: "#F1F1F3",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  quantityText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#222",
  },

  emptyCart: {
    alignItems: "center",
    padding: 35,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    marginBottom: 15,
  },

  emptyCartText: {
    marginTop: 10,
    color: "#777",
    fontSize: 14,
  },

  // PROMO

  promoCard: {
    backgroundColor: "#F0F0F2",
    borderRadius: 28,
    padding: 12,
    marginTop: 10,
    marginBottom: 18,
  },

  promoLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#555",
    letterSpacing: 0.5,
    marginBottom: 8,
  },

  promoInputRow: {
    flexDirection: "row",
    gap: 6,
  },

  promoInput: {
    flex: 1,
    height: 44,
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    paddingHorizontal: 13,
    fontSize: 13,
    color: "#222",
  },

  applyButton: {
    width: 92,
    height: 44,
    backgroundColor: "#000000",
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },

  applyButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  appliedPromo: {
    marginTop: 9,
    height: 29,
    backgroundColor: "#F8E8E4",
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    gap: 7,
  },

  appliedPromoText: {
    flex: 1,
    fontSize: 11,
    fontWeight: "700",
    color: "#542819",
  },

  // ORDER SUMMARY

  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    padding: 13,
    marginBottom: 32,
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.025,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },

  summaryHeading: {
    fontSize: 17,
    fontWeight: "700",
    color: "#171717",
    marginBottom: 11,
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  summaryLabel: {
    fontSize: 13,
    color: "#555",
  },

  summaryValue: {
    fontSize: 13,
    color: "#222",
  },

  discountLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  discountLabel: {
    fontSize: 13,
    color: "#A94720",
  },

  discountBadge: {
    backgroundColor: "#FBE9E4",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },

  discountBadgeText: {
    fontSize: 8,
    fontWeight: "800",
    color: "#A94720",
  },

  discountValue: {
    fontSize: 13,
    color: "#A94720",
  },

  shippingLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  freeShipping: {
    fontSize: 17,
    color: "#A94720",
    fontWeight: "500",
  },

  totalDivider: {
    height: 1,
    backgroundColor: "#F2F2F2",
    marginVertical: 8,
  },

  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  totalLabel: {
    fontSize: 20,
    fontWeight: "800",
    color: "#171717",
  },

  totalSubtext: {
    fontSize: 11,
    color: "#444",
    marginTop: 2,
  },

  totalAmount: {
    fontSize: 29,
    fontWeight: "800",
    color: "#171717",
  },

  // WISHLIST

  wishlistSection: {
    marginBottom: 27,
  },

  wishlistHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  wishlistTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  wishlistHeading: {
    fontSize: 19,
    fontWeight: "800",
    color: "#171717",
  },

  viewAll: {
    fontSize: 9,
    fontWeight: "800",
    color: "#222",
  },

  wishlistGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },

  wishlistCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 23,
    padding: 4,
    overflow: "hidden",
  },

  wishlistImageContainer: {
    height: 205,
    width: "100%",
    borderRadius: 17,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#E9E8E5",
  },

  wishlistImage: {
    width: "100%",
    height: "100%",
  },

  wishlistHeart: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  wishlistDetails: {
    paddingHorizontal: 5,
    paddingTop: 6,
    paddingBottom: 5,
  },

  wishlistBrand: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.4,
    color: "#555",
  },

  wishlistName: {
    fontSize: 12,
    color: "#333",
    marginTop: 3,
  },

  wishlistBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 5,
    gap: 4,
  },

  wishlistPrice: {
    fontSize: 17,
    fontWeight: "800",
    color: "#171717",
  },

  moveToBagButton: {
    backgroundColor: "#F0F0F2",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 15,
  },

  moveToBagText: {
    fontSize: 8,
    fontWeight: "800",
    color: "#222",
  },

  // TRUST

  trustRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },

  trustCard: {
    flex: 1,
    backgroundColor: "#F0F0F2",
    borderRadius: 25,
    paddingHorizontal: 9,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  trustTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#222",
  },

  trustSubtitle: {
    fontSize: 10,
    color: "#555",
    marginTop: 2,
  },

  // CHECKOUT FOOTER

  checkoutFooter: {
    minHeight: 78,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 0.5,
    borderTopColor: "#EAEAEA",
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -3 },
  },

  checkoutTotal: {
    flex: 1,
  },

  checkoutCaption: {
    fontSize: 9,
    fontWeight: "700",
    color: "#555",
    letterSpacing: 0.4,
  },

  checkoutPrice: {
    fontSize: 25,
    fontWeight: "800",
    color: "#171717",
  },

  checkoutButton: {
    height: 51,
    flex: 1.45,
    backgroundColor: "#000000",
    borderRadius: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    elevation: 3,
  },

  checkoutButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  disabledCheckout: {
    opacity: 0.4,
  },
});
