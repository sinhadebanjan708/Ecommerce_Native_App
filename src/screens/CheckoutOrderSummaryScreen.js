import React, { useMemo, useState,useCallback } from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  StatusBar,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { BackHandler, /* keep your other imports */ } from "react-native";
import AddressSelectModal, { getAddressId } from "../screens/AddressSelectModal";
import {getImageUrl} from "../utils/storage"
import * as actions from "../redux/actions"
/**
 * CheckoutReviewScreen
 *
 * Props:
 * - onBack(), onShare(), onChangeAddress(), onAddPaymentMethod()
 * - onPlaceOrder({ deliveryMethod, paymentMethod, total })
 * - avatar: image source for the header (falls back to a placeholder)
 * - address, items, subtotal, tax: replace the demo data with your API/Redux data
 */

// ------------------------------------------------------------------
// Design tokens (measured from the reference on a 390pt frame)
// ------------------------------------------------------------------
const C = {
  bg: "#F8F8FA",
  card: "#F1F1F3",
  white: "#FFFFFF",
  ink: "#161616",
  body: "#5E6265",
  muted: "#85898B",
  line: "#E3E3E6",
  accent: "#A94720",
  accentSoft: "#FFDCD0",
  accentHalo: "#F7E4DD",
};
const PAD = 16;
const R_CARD = 28; // big surfaces
const R_ROW = 26; // selectable rows
const R_INNER = 20; // nested product cards

const DEFAULT_AVATAR = { uri: "https://i.pravatar.cc/120?img=47" };

const money = (value) => `₹${value.toFixed(2)}`;

// ------------------------------------------------------------------
// Small pieces (defined outside the screen so they don't remount on every render)
// ------------------------------------------------------------------
function Radio({ selected }) {
  return (
    <View style={[styles.radio, selected && styles.radioSelected]}>
      {selected ? <View style={styles.radioDot} /> : null}
    </View>
  );
}

function PayTile({ id, icon }) {
  if (id === "razorPay") {
    return (
      <View style={[styles.payTile, styles.payTileRazor]}>
        <Image
          source={require("../../assets/razorpay-icon.jpg")}
          style={styles.razorLogo}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={styles.payTile}>
      <Ionicons name={icon} size={17} color="#2A2E31" />
    </View>
  );
}

const PAYMENT_OPTIONS = [
  { id: "razorPay", title: "Razor Pay", subtitle: "UPI/ DEBIT or CREDIT CARD/NET BANKING", icon: "logo-apple", active: true },
  // { id: "mastercard", title: "Mastercard ···· 4242", subtitle: "Expires 09/27", icon: "card" },
  // { id: "google", title: "Google Pay / UPI", subtitle: "Instant one-tap verification", icon: "wallet" },
  // { id: "cash", title: "Cash on Delivery", subtitle: "Pay in cash or tap at door", icon: "cash" },
];

const STEPS = [
  { label: "ADDRESS", value: "1", done: true },
  { label: "PAYMENT", value: "2", done: true },
  { label: "REVIEW", value: "3", done: false },
];

// ------------------------------------------------------------------
// Screen
// ------------------------------------------------------------------
export default function CheckoutOrderSummaryScreen({
  onBack,
  onShare,
  onChangeAddress,
  onAddPaymentMethod,
  onPlaceOrder,
  avatar = DEFAULT_AVATAR,
  address = {
    type: "HOME",
    name: "Elena Rostova",
    line1: "428 S. Park Avenue, Apt 4B",
    line2: "SoHo District, New York, NY 10012",
    phone: "+1 (555) 739-8201",
  },
  items = [
    {
      id: "1",
      brand: "ATELIER STUDIO",
      name: "Unstructured Silk Blazer",
      details: "Size: EU 40 · Ecru Oat",
      quantity: 1,
      price: 72.0,
      image: require("../../assets/model_tshirts.jpeg"),
    },
    {
      id: "2",
      brand: "EDITION 04",
      name: "Ribbed Merino Pullover",
      details: "Size: M · Terracotta",
      quantity: 1,
      price: 34.9,
      image: require("../../assets/logo.png"),
    },
  ],
  subtotal,
  tax,
}) {
  const dispatch= useDispatch();
  const allCartItemsList = useSelector((state)=>state.cart.allCartItemsList)
   const {totalAmountWithTax,totalAmount
   } = useSelector((state)=>state.cart)
  const userAddress = useSelector((state)=>state.auth.address)
  const user = useSelector((state)=>state.auth.user)
  const navigation = useNavigation();
  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );
  const [addressModalVisible, setAddressModalVisible] = useState(false);
const [pickedAddress, setPickedAddress] = useState(null);
  const [deliveryMethod, setDeliveryMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [itemsExpanded, setItemsExpanded] = useState(true);
  console.log('address__',userAddress,user,totalAmountWithTax)

  const currentAddress =
  pickedAddress ??
  (Array.isArray(userAddress)
    ? userAddress.find((a) => a.is_default) ?? userAddress[0]
    : userAddress);
 useFocusEffect(
    useCallback(() => {
      const handleAndroidBack = () => {
        // Only override Android back for logged-in users.
        if (!isAuthenticated) {
          return false;
        }

        if (navigation.canGoBack()) {
          navigation.navigate("BagHome");
        } else {
          navigation.navigate("BagHome");
        }

        return true;
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        handleAndroidBack
      );

      return () => subscription.remove();
    }, [navigation, isAuthenticated])
  );

  const calculatedSubtotal = useMemo(
    () =>
      typeof subtotal === "number"
        ? subtotal
        : items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items, subtotal]
  );
  const calculatedTax = 8.50
  // const calculatedTax =
  //   typeof tax === "number" ? tax : Number((totalAmount * 0.08).toFixed(2));
  const deliveryFee = 50;
  const total = totalAmount + calculatedTax + deliveryFee;

  console.log('all cart items__',allCartItemsList,currentAddress)

  return (
    <>
    <SafeAreaView style={styles.safeArea}  edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      {/* ───────────── Header ───────────── */}
     {/* ───────────── Stepper ───────────── */}
        <View style={styles.progress}>
          <View style={styles.lineTrack}>
            <View style={styles.lineActive} />
          </View>
          {STEPS.map((step) => (
            <View key={step.label} style={styles.step}>
              <View style={styles.circleSlot}>
                {step.done ? (
                  <View style={styles.circleDone}>
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  </View>
                ) : (
                  <View style={styles.circleHalo}>
                    <View style={styles.circleCurrent}>
                      <Text style={styles.circleNumber}>{step.value}</Text>
                    </View> 
                  </View>
                )}
              </View>
              <Text style={[styles.stepLabel, !step.done && { color: C.accent }]}>{step.label}</Text>
            </View>
          ))}
        </View>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
       

        {/* ───────────── Address ───────────── */}
        <View style={styles.addressCard}>
          <View style={styles.rowBetween}>
            <View style={styles.rowCenter}>
            <Text style={styles.pillAccent}>
                {currentAddress?.delivery_location_type ?? currentAddress?.type ?? "HOME"}
              </Text>
              <Text style={styles.cardTitle}>Delivery Address</Text>
            </View>
            <Pressable onPress={() => setAddressModalVisible(true)} hitSlop={8}>
              <Text style={styles.link}>Change</Text>
            </Pressable>
          </View>

          <Text style={styles.addressName}>
            {currentAddress?.full_name ?? `${user?.first_name} ${user?.last_name}`}
          </Text>
          <Text style={styles.addressLine}>{currentAddress?.address_line1}</Text>
          <Text style={styles.addressLine}>{currentAddress?.city}</Text>
          <View style={styles.phoneRow}>
            <Ionicons name="call-outline" size={15} color={C.muted} />
            <Text style={styles.addressLine}>{user?.phone}</Text>
          </View>
        </View>

        {/* <Pressable
          style={[styles.option, { justifyContent: "space-between" }]}
          onPress={() => setAddressModalVisible(true)}
        >
          <View style={styles.rowCenter}>
            <Ionicons name="location-outline" size={20} color={C.accent} />
            <Text style={styles.optionTitle}>Select another address</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={C.muted} />
        </Pressable> */}

        {/* ───────────── Delivery method ───────────── */}
        <Text style={[styles.eyebrow, { marginTop: 22 }]}>DELIVERY METHOD</Text>

        <Pressable
          onPress={() => setDeliveryMethod("standard")}
          style={[styles.option, deliveryMethod === "standard" && styles.optionSelected]}
        >
          <Radio selected={deliveryMethod === "standard"} />
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>Standard Delivery</Text>
            <Text style={styles.optionSub}>Arrives Mon, May 19 · Tracked</Text>
          </View>
          <Text style={styles.pillNeutral}>+ ₹50</Text>
        </Pressable>

        {/* <Pressable
          onPress={() => setDeliveryMethod("express")}
          style={[styles.option, deliveryMethod === "express" && styles.optionSelected]}
        >
          <Radio selected={deliveryMethod === "express"} />
          <View style={styles.optionText}>
            <View style={styles.rowCenter}>
              <Text style={styles.optionTitle}>Express Next-Day</Text>
              <Ionicons name="flash" size={15} color={C.accent} style={{ marginLeft: 5 }} />
            </View>
            <Text style={styles.optionSub}>Guaranteed Tomorrow by 2 PM</Text>
          </View>
          <Text style={styles.extraPrice}>+$12.00</Text>
        </Pressable> */}

        {/* ───────────── Payment ───────────── */}
        <View style={[styles.rowBetween, { marginTop: 22 }]}>
          <Text style={styles.eyebrow}>PAYMENT CHOICE</Text>
          <Pressable onPress={onAddPaymentMethod} hitSlop={8}>
          </Pressable>
        </View>

        {PAYMENT_OPTIONS.map((opt) => {
          const selected = paymentMethod === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => setPaymentMethod(opt.id)}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Radio selected={selected} />
              <PayTile id={opt.id} icon={opt.icon} />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>{opt.title}</Text>
                <Text style={styles.optionSub}>{opt.subtitle}</Text>
              </View>
              {opt.active ? <Text style={styles.pillAccent}>ACTIVE</Text> : null}
            </Pressable>
          );
        })}

        {/* ───────────── Order items ───────────── */}
        <View style={styles.orderCard}>
          <Pressable style={styles.orderHeader} onPress={() => setItemsExpanded((v) => !v)}>
            <View style={styles.rowCenter}>
              <Text style={styles.cardTitle}>Order Items ({allCartItemsList?.length})</Text>
              {/* <Text style={styles.pillNeutral}>ATELIER ARCHIVE</Text> */}
            </View>
            <Ionicons name={itemsExpanded ? "chevron-up" : "chevron-down"} size={20} color={C.ink} />
          </Pressable>

          {itemsExpanded
            ? allCartItemsList && allCartItemsList.length > 0 && allCartItemsList.map((item) => (
                <View key={item.id} style={styles.product}>
                  <Image source={{  uri: getImageUrl(item?.images[0]?.image_url)}} style={styles.productImage} />
                  <View style={styles.productBody}>
                    <Text style={styles.productBrand}>{item.product.name}</Text>
                    <Text style={styles.productName} numberOfLines={2}>
                      {item.variant.sku}
                    </Text>
                    <Text style={styles.productMeta}>{`size : ${item.size} color : ${item.variant.color}`}</Text>
                    <Text style={styles.productPrice}>{money(item.item_total)}</Text>
                  </View>
                  <Text style={styles.qty}>Qty {item.quantity}</Text>
                </View>
              ))
            : null}
        </View>

        {/* ───────────── Price breakdown ───────────── */}
        <View style={styles.breakdown}>
          <Text style={styles.eyebrowSmall}>PRICE BREAKDOWN</Text>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Items Subtotal</Text>
            <Text style={styles.priceValue}>{money(totalAmount)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Delivery Fee</Text>
            <Text style={[styles.priceValue, styles.priceAccent]}>
              {deliveryFee === 0 ? "FREE" : money(deliveryFee)}
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Estimated Sales Tax (8%)</Text>
            <Text style={styles.priceValue}>{money(calculatedTax)}</Text>
          </View>
          <View style={styles.priceRow}>
            <View style={styles.rowCenter}>
              <Ionicons name="leaf-outline" size={14} color={C.accent} />
              <Text style={styles.carbonText}>Carbon Neutral Offset</Text>
            </View>
            <Text style={styles.included}>INCLUDED</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.vat}>VAT inclusive</Text>
            </View>
            <Text style={styles.totalValue}>{money(total)}</Text>
          </View>
        </View>

        <View style={styles.security}>
          <Ionicons name="shield-checkmark-outline" size={17} color={C.muted} />
          <Text style={styles.securityText}>256-bit Bank Grade SSL Encrypted Checkout</Text>
        </View>
      </ScrollView>

      {/* ───────────── Footer CTA ───────────── */}
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
      styles.cta,
      paymentMethod !== "razorPay" && styles.ctaDisabled,
      pressed && paymentMethod === "razorPay" && styles.ctaPressed,
    ]}
    disabled={paymentMethod !== "razorPay"}
          onPress={async() => {
            console.log('order summary__total',deliveryMethod, paymentMethod, total)
            const objArr = allCartItemsList?.map((item) => ({
            cart_item_id: item.id,
            quantity: item.quantity,
          }));

          const payload = {
            items: objArr ?? [],
            payment_method: paymentMethod?.toUpperCase(),
          };
           const response =await dispatch(actions.createOrder(payload))
           console.log('pyar ka bukhar__',response)


            if (response.success) {
              console.log("Created order:", response.order);
              navigation.navigate("RazorpayCheckoutScreen", {
                          orderData: response.order,
                        });
              // Navigate to payment screen
            } else {
              console.log("Order error:", response.message);
            }
           
            // onPlaceOrder?.({ deliveryMethod, paymentMethod, total })
          
          }}
        >
          <Ionicons name="lock-closed-outline" size={18} color="#FFFFFF" />
          <Text style={styles.ctaText}>Place Order · {money(total)}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
    <AddressSelectModal
  visible={addressModalVisible}
  selectedId={getAddressId(currentAddress)}
  onClose={() => setAddressModalVisible(false)}
  onSelect={setPickedAddress}
/>
</>
  );
}

// ------------------------------------------------------------------
// Styles
// ------------------------------------------------------------------
const tabular = { fontVariant: ["tabular-nums"] };

const softShadow = Platform.select({
  ios: {
    shadowColor: "#1B1B1F",
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },
  android: { elevation: 3 },
});

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },
  payTileRazor: {
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#E3E3E6",
},
razorLogo: { width: 34, height: 20 },
  // header
  header: {
    height: 64,
    paddingHorizontal: PAD,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.bg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  backBtn: { width: 40, height: 40, justifyContent: "center" },
  titleWrap: { flex: 1, alignItems: "center" },
  headerTitle: {
    width: 96,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: "600",
    color: C.ink,
    letterSpacing: -0.2,
  },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.card },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: PAD, paddingTop: 6, paddingBottom: 20 },

  // stepper
  progress: {
    height: 78,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    marginBottom: 6,
  },
  lineTrack: {
    position: "absolute",
    top: 8 + 18 - 1.5,
    left: 32,
    right: 32,
    height: 3,
    borderRadius: 2,
    backgroundColor: C.line,
  },
  lineActive: { width: "76%", height: 3, borderRadius: 2, backgroundColor: C.ink },
  step: { width: 64, alignItems: "center" },
  circleSlot: { height: 36, alignItems: "center", justifyContent: "center" },
  circleDone: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#050505",
    alignItems: "center",
    justifyContent: "center",
  },
  circleHalo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.accentHalo,
    alignItems: "center",
    justifyContent: "center",
  },
  circleCurrent: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  circleNumber: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  stepLabel: { marginTop: 7, fontSize: 10, letterSpacing: 0.8, fontWeight: "700", color: "#252525" },

  // shared
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowCenter: { flexDirection: "row", alignItems: "center", gap: 8 },
  eyebrow: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, color: "#55595B", marginBottom: 2 },
  eyebrowSmall: { fontSize: 10, fontWeight: "700", letterSpacing: 0.8, color: "#55595B", marginBottom: 14 },
  link: { fontSize: 13, fontWeight: "600", color: C.accent },
  cardTitle: { fontSize: 17, fontWeight: "600", color: C.ink, letterSpacing: -0.2 },

  pillAccent: {
    backgroundColor: C.accentSoft,
    color: "#4A2217",
    overflow: "hidden",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  pillNeutral: {
    backgroundColor: "#E7E7EA",
    color: "#2A2A2A",
    overflow: "hidden",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },

  // address
  addressCard: {
    backgroundColor: C.card,
    borderRadius: R_CARD,
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginTop: 6,
  },
  addressName: { fontSize: 16, fontWeight: "500", color: C.ink, marginTop: 12, marginBottom: 3 },
  addressLine: { fontSize: 14, lineHeight: 22, color: C.body },
  phoneRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },

  // selectable rows
  option: {
    minHeight: 64,
    borderRadius: R_ROW,
    backgroundColor: C.card,
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  optionSelected: { backgroundColor: C.white, ...softShadow },
  optionText: { flex: 1 },
  optionTitle: { fontSize: 16, lineHeight: 21, fontWeight: "600", color: C.ink, letterSpacing: -0.2 },
  optionSub: { fontSize: 13, lineHeight: 18, color: "#65696B" },
  extraPrice: { fontSize: 15, fontWeight: "700", color: "#333333", ...tabular },

  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#8C9294",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  radioSelected: { borderColor: C.ink, borderWidth: 2 },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.ink },

  payTile: {
    width: 42,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#E3E4E6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  payTileApple: { backgroundColor: "#050505", flexDirection: "row", gap: 1 },
  applePayText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700", letterSpacing: -0.2 },

  // order items
  orderCard: {
    backgroundColor: C.card,
    borderRadius: R_CARD,
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 12,
    marginTop: 22,
  },
  orderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    marginBottom: 14,
  },
  product: {
    backgroundColor: C.white,
    borderRadius: R_INNER,
    padding: 8,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    ...softShadow,
  },
  productImage: {
    width: 68,
    height: 86,
    borderRadius: 10,
    backgroundColor: "#E7E4DF",
    resizeMode: "cover",
  },
  productBody: { flex: 1, paddingLeft: 12, paddingRight: 4 },
  productBrand: { fontSize: 9, letterSpacing: 0.8, color: C.muted, fontWeight: "700", marginBottom: 2 },
  productName: { fontSize: 15, lineHeight: 19, fontWeight: "600", color: C.ink, letterSpacing: -0.2 },
  productMeta: { fontSize: 12, lineHeight: 17, color: "#5F6365", marginTop: 1 },
  productPrice: { fontSize: 16, fontWeight: "700", color: C.ink, marginTop: 4, ...tabular },
  qty: { fontSize: 12, color: "#45494B", marginRight: 8, ...tabular },

  // breakdown
  breakdown: {
    backgroundColor: C.card,
    borderRadius: R_CARD,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 18,
    marginTop: 16,
  },
  priceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  priceLabel: { fontSize: 13, color: "#626668" },
  priceValue: { fontSize: 16, color: C.ink, fontWeight: "500", ...tabular },
  priceAccent: { color: C.accent, fontWeight: "700" },
  carbonText: { fontSize: 13, color: C.accent, marginLeft: 2 },
  included: { fontSize: 10, color: C.accent, fontWeight: "800", letterSpacing: 0.6 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: "#D5D5D9", marginTop: 2, marginBottom: 14 },
  totalLabel: { fontSize: 16, fontWeight: "700", color: C.ink },
  vat: { fontSize: 10, letterSpacing: 0.6, color: C.muted, fontWeight: "700", marginTop: 2 },
  totalValue: { fontSize: 30, fontWeight: "800", color: C.ink, letterSpacing: -0.8, ...tabular },

  security: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 20,
  },
  securityText: { fontSize: 12, color: C.muted, fontWeight: "500", letterSpacing: 0.2 },

  // footer
  footer: {
    backgroundColor: C.white,
    paddingHorizontal: PAD,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 4 : 12,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: -4 } },
      android: { elevation: 12 },
    }),
  },
  cta: {
    height: 54,
    borderRadius: 27,
    backgroundColor: "#000000",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  ctaText: { fontSize: 17, color: "#FFFFFF", fontWeight: "600", letterSpacing: -0.2, ...tabular },
  footerCaption: {
    textAlign: "center",
    fontSize: 9,
    letterSpacing: 0.8,
    fontWeight: "700",
    color: C.muted,
    marginTop: 9,
  },

  ctaDisabled: {
  backgroundColor: "#BDBDBD",
  opacity: 0.7,
},

ctaPressed: {
  opacity: 0.88,
},
});
