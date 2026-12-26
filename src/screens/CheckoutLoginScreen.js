import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  LayoutAnimation,
  UIManager,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";

import * as actions from "../redux/actions";
import { saveAuthSession } from "../utils/authStorage";
import {
  globalLoaderClose,
  globalLoaderOpen,
} from "../redux/slices/globalSlice";
import { globalAlertOpen } from "../redux/slices/notificationSlice";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// --------------------------------------------------
// PREDEFINED ORDER (used when no orderSummary.items is passed)
// --------------------------------------------------

const DEFAULT_ORDER = {
  currency: "₹",
  shipping: 0,
  discount: 0,
  items: [
    {
      id: "demo-1",
      name: "Heavyweight Boxy Tee",
      color: "Washed Charcoal",
      size: "M",
      quantity: 1,
      price: 1499,
      image: null,
    },
    {
      id: "demo-2",
      name: "Relaxed Linen Shirt",
      color: "Olive",
      size: "L",
      quantity: 2,
      price: 2299,
      image: null,
    },
  ],
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CheckoutLoginScreen = ({
  navigation,
  orderSummary = {},
  onPasswordLogin,
}) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const user = useSelector((state)=> state.auth.user)
    const {totalAmount,
      totalQuantity,
   } = useSelector((state)=>state.cart)
  const [email, setEmail] = useState("");
  const [activeTab, setActiveTab] = useState("OTP");
  const [userExists, setUserExists] = useState(null);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(true);

  // --------------------------------------------------
  // ORDER SUMMARY DATA
  // --------------------------------------------------
  const money = (value) => `₹${Number(value || 0).toFixed(2)}`;
  const addTaxPaymentTotalAmount = (amountTotal)=>{
    if(amountTotal == 0 || amountTotal == 0.0){
        return money(Number(amountTotal))
    }else if(amountTotal > 0){
        return money(Number(amountTotal) + 8.50)
    }
  }

  const getUnitPrice = (item) => {
  const v = item?.variant ?? {};
  const sale = Number(v.sale_price ?? v.salePrice ?? 0);
  const base = Number(v.price ?? item?.price ?? 0);

  return sale > 0 && (base === 0 || sale < base) ? sale : base;
};



const allCartItemsList = useSelector((state) => state.cart?.allCartItemsList);

const cartItems = Array.isArray(allCartItemsList) ? allCartItemsList : [];

const currency = orderSummary.currency || DEFAULT_ORDER.currency;

const itemCount = cartItems.reduce(
  (sum, item) => sum + Number(item.quantity ?? 1),
  0
);

const subtotal = Number(
  orderSummary.subtotal ??
    cartItems.reduce(
      (sum, item) => sum + getUnitPrice(item) * Number(item.quantity ?? 1),
      0
    )
);

const shipping = Number(orderSummary.shipping ?? 0);
const discount = Number(orderSummary.discount ?? 0);
const total = Number(orderSummary.total ?? subtotal + shipping - discount);

  const formatMoney = (value) =>
    `${currency}${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const toggleSummary = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSummaryOpen((value) => !value);
  };

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------

  const showAlert = (type, title, message, duration = 2000) => {
    dispatch(
      globalAlertOpen({
        type,
        title,
        message,
        showButton: false,
        autoClose: true,
        duration,
      })
    );
  };

  const validateEmail = () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      showAlert(
        "error",
        "Email Required",
        "Email required. Please enter your email address."
      );
      return null;
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      showAlert(
        "error",
        "Need a valid Email",
        "Invalid email. Please enter a valid email address."
      );
      return null;
    }

    return normalizedEmail;
  };

  // --------------------------------------------------
  // STEP 1: CHECK EXISTING USER (matches LoginScreen flow)
  // --------------------------------------------------

  const checkExistingUser = async () => {
    const normalizedEmail = validateEmail();
    if (!normalizedEmail) return;

    try {
      dispatch(globalLoaderOpen({ message: "Loading..." }));
      setEmail(normalizedEmail);

      try {
        const response = await dispatch(
          actions.checkAvailableUser(normalizedEmail)
        );

        // API returned success (200): New user -> navigate to save address screen
        if (response?.success === true) {
          setUserExists(false);
          setOtp("");
          navigation.navigate("NewUserSaveAddressScreen", {
            email: normalizedEmail,
            isNewUser: true,
            orderSummary,
          });
          return;
        }

        if (response?.success === false) {
          throw (
            response?.error ||
            new Error(response?.message || "Unable to check account.")
          );
        }

        throw new Error(
          response?.message || "Unexpected response while checking account."
        );
      } catch (error) {
        const status = error?.response?.status ?? error?.status;

        // HTTP 409 means user already exists
        if (status === 409) {
          setUserExists(true);

          if (activeTab === "OTP") {
            try {
              await dispatch(actions.userLoginOTP(normalizedEmail));
              setOtp("");
              showAlert(
                "success",
                "OTP Sent",
                "A verification code has been sent to your email."
              );
            } catch (otpError) {
              setUserExists(null);
              showAlert(
                "error",
                "OTP Sending Failed!",
                otpError?.response?.data?.message ||
                  otpError?.message ||
                  "Unable to send OTP. Please try again."
              );
            }
          } else {
            setUserExists(true);
          }

          return;
        }

        // Any error other than 409 is a real API error
        throw error;
      }
    } catch (error) {
      showAlert(
        "error",
        "Unable to continue",
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      dispatch(globalLoaderClose());
    }
  };

  // --------------------------------------------------
  // STEP 2: VERIFY OTP (matches LoginScreen flow + proper dispatch/storage)
  // --------------------------------------------------
     console.log("asian paints___", navigation.getState()?.routeNames);
 
// const verifyOtp = async () => {
//   const normalizedEmail = email.trim().toLowerCase();
//   const normalizedOtp = otp.trim();

//   if (!normalizedOtp) {
//     showAlert(
//       "error",
//       "OTP Verification Failure!",
//       "OTP required. Please enter your verification code."
//     );
//     return;
//   }

//   if (normalizedOtp.length !== 6) {
//     showAlert(
//       "error",
//       "Invalid OTP",
//       "Please enter the 6-digit verification code."
//     );
//     return;
//   }

//   try {
//     dispatch(globalLoaderOpen({ message: "Verifying OTP..." }));

//     const response = await dispatch(
//       actions.verifyLoginotp({
//         email: normalizedEmail,
//         otp: normalizedOtp,
//       },false)
//     );

//     const session = response?.data ?? response;

//     const accessToken =
//       session?.accessToken ?? session?.access_token;

//     const refreshToken =
//       session?.refreshToken ?? session?.refresh_token;

//     const user =
//       session?.user ??
//       session?.userDetails ??
//       session?.customer ??
//       null;

//     const address =
//       session?.addresses ?? user.addresses ?? {};

//     // const addressData = Array.isArray(addresses)
//     //   ? addresses[0] ?? null
//     //   : addresses;

//     const permissions =
//       session?.permissions ?? user?.permissions ?? [];

//     if (!accessToken || !refreshToken) {
//       throw new Error("Authentication tokens are missing.");
//     }

//     const sessionCopy = {
//       accessToken,
//       refreshToken,
//       user,
//       address,
//       permissions,
//     };

//     console.log("OTP USER:", user);
//     console.log("OTP ADDRESS:", address);

//     if (user?.id) {
//       const mergeResponse = await dispatch(
//         actions.mergeCartGuestUser(
//           sessionCopy,
//           address?.id ?? null
//         )
//       );

//       if (!mergeResponse?.success) {
//         throw new Error(
//           mergeResponse?.message || "Unable to complete login."
//         );
//       }

//       navigation.navigate("CheckoutOrderSummaryScreen");
//     } else {
//       navigation.navigate("NewUserSaveAddressScreen", {
//         email: normalizedEmail,
//         isNewUser: false,
//         user,
//         address: addressData,
//         orderSummary,
//       });
//     }

//   } catch (error) {
//     showAlert(
//       "error",
//       "Verification Failed!",
//       error?.response?.data?.message ||
//         error?.message ||
//         "Invalid or expired OTP."
//     );
//   } finally {
//     dispatch(globalLoaderClose());
//   }
// };


  // --------------------------------------------------
  // PASSWORD LOGIN
  // --------------------------------------------------
// helper: first value that actually has data, as a single address object
const hasData = (v) =>
  v != null &&
  (Array.isArray(v)
    ? v.length > 0
    : typeof v === "object"
    ? Object.keys(v).length > 0
    : true);

const pickAddress = (...candidates) => {
  const found = candidates.find(hasData);
  if (!found) return null;
  return Array.isArray(found)
    ? found.find((a) => a?.is_default ?? a?.isDefault) ?? found[0] ?? null
    : found;
};

const verifyOtp = async () => {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedOtp = otp.trim();

  if (!normalizedOtp) {
    showAlert("error", "OTP Verification Failure!",
      "OTP required. Please enter your verification code.");
    return;
  }

  if (normalizedOtp.length !== 6) {
    showAlert("error", "Invalid OTP",
      "Please enter the 6-digit verification code.");
    return;
  }

  try {
    dispatch(globalLoaderOpen({ message: "Verifying OTP..." }));

    const response = await dispatch(
      actions.verifyLoginotp(
        { email: normalizedEmail, otp: normalizedOtp },
        false
      )
    );

    if (!response?.success) {
      throw new Error(response?.message || "OTP verification failed");
    }

    const session = response.data?.data ?? response.data ?? {};

    const accessToken = session?.accessToken ?? session?.access_token;
    const refreshToken = session?.refreshToken ?? session?.refresh_token;

    const user =
      session?.user ?? session?.userDetails ?? session?.customer ?? null;

    const address = pickAddress(
      session?.address,
      session?.addresses,
      user?.address,
      user?.addresses
    );

    const permissions = session?.permissions ?? user?.permissions ?? [];

    if (!accessToken || !refreshToken) {
      throw new Error("Authentication tokens are missing.");
    }

    const sessionCopy = { accessToken, refreshToken, user, address, permissions };

    if (user?.id) {
      const mergeResponse = await dispatch(
        actions.mergeCartGuestUser(sessionCopy, address?.id ?? null)
      );

      if (!mergeResponse?.success) {
        throw new Error(mergeResponse?.message || "Unable to complete login.");
      }

      navigation.navigate("CheckoutOrderSummaryScreen");
    } else {
      navigation.navigate("NewUserSaveAddressScreen", {
        email: normalizedEmail,
        isNewUser: false,
        user,
        address,
        orderSummary,
      });
    }
  } catch (error) {
    showAlert(
      "error",
      "Verification Failed!",
      error?.response?.data?.message || error?.message || "Invalid or expired OTP."
    );
  } finally {
    dispatch(globalLoaderClose());
  }
};
  const submitPasswordLogin = async () => {
    const normalizedEmail = validateEmail();
    if (!normalizedEmail) return;

    if (!password.trim()) {
      showAlert("error", "Password required", "Please enter your password.");
      return;
    }

    if (typeof onPasswordLogin !== "function") {
      showAlert(
        "error",
        "Password login not connected",
        "Connect your password-login API using the onPasswordLogin prop."
      );
      return;
    }

    try {
      dispatch(globalLoaderOpen({ message: "Signing in..." }));
      await onPasswordLogin({ email: normalizedEmail, password });
      navigation.navigate("NewUserSaveAddressScreen", {
        email: normalizedEmail,
        orderSummary,
      });
    } catch (error) {
      showAlert(
        "error",
        "Login failed",
        error?.response?.data?.message ||
          error?.message ||
          "Unable to sign in. Please try again."
      );
    } finally {
      dispatch(globalLoaderClose());
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setUserExists(null);
    setOtp("");
    setPassword("");
    setShowPassword(false);
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ================================================ */}
          {/* ORDER SUMMARY ACCORDION                          */}
          {/* ================================================ */}

          <View style={styles.accordion}>
            <TouchableOpacity
              style={styles.accordionHeader}
              onPress={toggleSummary}
              activeOpacity={0.85}
            >
              <View style={styles.accordionLeft}>
                <Ionicons name="bag-handle-outline" size={20} color="#111111" />

                <View>
                  <Text style={styles.accordionTitle}>Order summary</Text>
                  <Text style={styles.accordionSub}>
                    {itemCount} {itemCount === 1 ? "item" : "items"}
                  </Text>
                </View>
              </View>

              <View style={styles.accordionRight}>
                <Text style={styles.accordionTotal}>{formatMoney(total)}</Text>

                <Ionicons
                  name={summaryOpen ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#111111"
                />
              </View>
            </TouchableOpacity>

            {summaryOpen && (
              <View style={styles.accordionBody}>
                {cartItems && cartItems?.length > 0 && cartItems?.map((item, index) => (
                  <View
                    key={String(item.id ?? index)}
                    style={[
                      styles.itemRow,
                      index === cartItems.length - 1 && styles.itemRowLast,
                    ]}
                  >
                    {item.image ? (
                      <Image
                        source={{ uri: item.image }}
                        style={styles.itemImage}
                      />
                    ) : (
                      <View style={[styles.itemImage, styles.itemImageEmpty]}>
                        <Ionicons
                          name="shirt-outline"
                          size={22}
                          color="#8A8A8A"
                        />
                      </View>
                    )}

                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {item.product.name}
                      </Text>

                      <Text style={styles.itemMeta}>
                        {[item.color, item.size && `Size ${item.size}`]
                          .filter(Boolean)
                          .join(" • ")}
                      </Text>

                      <Text style={styles.itemQty}>
                        Qty {item.quantity ?? 1}
                      </Text>
                    </View>

                    <Text style={styles.itemPrice}>
                      {formatMoney(getUnitPrice(item) * Number(item.quantity ?? 1))}
                    </Text>
                  </View>
                ))}

                <View style={styles.summaryDivider} />

                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Subtotal</Text>
                  <Text style={styles.priceValue}>{formatMoney(totalAmount)}</Text>
                </View>

                <View style={styles.priceRow}>
                  <Text style={styles.priceLabel}>Delivery</Text>
                  <Text style={styles.priceValue}>
                    {shipping <= 0 ? "FREE" : formatMoney(shipping)}
                  </Text>
                </View>

                {discount > 0 && (
                  <View style={styles.priceRow}>
                    <Text style={styles.discountLabel}>Discount</Text>
                    <Text style={styles.discountValue}>
                      −{formatMoney(discount)}
                    </Text>
                  </View>
                )}

                <View style={styles.summaryDivider} />

                <View style={styles.totalRow}>
                  <View>
                    <Text style={styles.totalLabel}>TOTAL PAYABLE</Text>
                    <Text style={styles.totalHint}>
                      Inclusive of applicable taxes
                    </Text>
                  </View>

                  <Text style={styles.totalValue}>{addTaxPaymentTotalAmount(total)}</Text>
                </View>
              </View>
            )}
          </View>

          {/* ================================================ */}
          {/* LOGIN                                            */}
          {/* ================================================ */}

          <View style={styles.authCard}>
            <Text style={styles.cardHeading}>Sign in to continue</Text>

            <Text style={styles.cardSubtitle}>
              Log in to complete your order securely.
            </Text>

            {/* TABS */}
            <View style={styles.tabs}>
              <TouchableOpacity
                style={[styles.tab, activeTab === "OTP" && styles.activeTab]}
                onPress={() => handleTabChange("OTP")}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === "OTP" && styles.activeTabText,
                  ]}
                >
                  Email & OTP
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "PASSWORD" && styles.activeTab,
                ]}
                onPress={() => handleTabChange("PASSWORD")}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === "PASSWORD" && styles.activeTabText,
                  ]}
                >
                  Email & Password
                </Text>
              </TouchableOpacity>
            </View>

            {/* EMAIL */}
            <Text style={styles.sectionLabel}>EMAIL ADDRESS</Text>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={18} color="#444444" />

              <TextInput
                style={styles.textInput}
                placeholder="Enter your email address"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setUserExists(null);
                  setOtp("");
                }}
                returnKeyType={activeTab === "PASSWORD" ? "next" : "done"}
                onSubmitEditing={
                  activeTab === "OTP" ? checkExistingUser : undefined
                }
              />
            </View>

            <Text style={styles.helperText}>
              {activeTab === "OTP"
                ? "We'll send a secure verification code to your inbox."
                : "Enter your registered email and password."}
            </Text>

            {/* PASSWORD */}
            {activeTab === "PASSWORD" && (
              <View style={[styles.inputContainer, styles.passwordContainer]}>
                <Ionicons name="lock-closed-outline" size={18} color="#444444" />

                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your password"
                  placeholderTextColor="#999"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  value={password}
                  onChangeText={setPassword}
                  returnKeyType="done"
                  onSubmitEditing={submitPasswordLogin}
                />

                <TouchableOpacity
                  onPress={() => setShowPassword((value) => !value)}
                  hitSlop={10}
                >
                  <Text style={styles.showPasswordText}>
                    {showPassword ? "HIDE" : "SHOW"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* PRIMARY BUTTON */}
            <TouchableOpacity
              style={[styles.primaryButton, loading && styles.disabledButton]}
              onPress={
                activeTab === "OTP" ? checkExistingUser : submitPasswordLogin
              }
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {activeTab === "OTP" ? "CONTINUE  →" : "SIGN IN  →"}
                </Text>
              )}
            </TouchableOpacity>

            {/* OTP VERIFICATION */}
            {userExists === true && activeTab === "OTP" && (
              <View style={styles.otpSection}>
                <Text style={styles.otpTitle}>Verify your identity</Text>

                <Text style={styles.otpDescription}>
                  Enter the 6-digit code sent to your email.
                </Text>

                <TextInput
                  style={styles.otpInput}
                  placeholder="• • • • • •"
                  placeholderTextColor="#B0B0B0"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={(value) => setOtp(value.replace(/[^0-9]/g, ""))}
                  returnKeyType="done"
                  onSubmitEditing={verifyOtp}
                />

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    loading && styles.disabledButton,
                  ]}
                  onPress={verifyOtp}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      VERIFY & PROCEED  →
                    </Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={checkExistingUser}
                  disabled={loading}
                  style={styles.resendButton}
                  hitSlop={10}
                >
                  <Text
                    style={[
                      styles.resendText,
                      loading && styles.disabledButton,
                    ]}
                  >
                    Resend code
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <Text style={styles.terms}>
            By continuing, you agree to our{" "}
            <Text style={styles.underline}>Terms of Service</Text> and{" "}
            <Text style={styles.underline}>Privacy Policy</Text>.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CheckoutLoginScreen;

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  flex: { flex: 1 },

  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  container: {
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 38,
    marginTop: 20,
  },

  // ACCORDION
  accordion: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderRadius: 18,
    overflow: "hidden",
    marginTop: 27,
    marginBottom: 22,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.045,
    shadowRadius: 15,
    elevation: 2,
  },

  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },

  accordionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  accordionTitle: {
    color: "#111111",
    fontSize: 15,
    fontWeight: "800",
  },

  accordionSub: {
    color: "#777777",
    fontSize: 10,
    marginTop: 3,
  },

  accordionRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  accordionTotal: {
    color: "#111111",
    fontSize: 16,
    fontWeight: "800",
  },

  accordionBody: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },

  itemRowLast: {
    borderBottomWidth: 0,
  },

  itemImage: {
    width: 54,
    height: 66,
    borderRadius: 8,
    backgroundColor: "#F1F1F1",
  },

  itemImageEmpty: {
    alignItems: "center",
    justifyContent: "center",
  },

  itemInfo: {
    flex: 1,
  },

  itemName: {
    color: "#111111",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },

  itemMeta: {
    color: "#777777",
    fontSize: 10,
    marginTop: 3,
  },

  itemQty: {
    color: "#A94720",
    fontSize: 10,
    fontWeight: "700",
    marginTop: 3,
  },

  itemPrice: {
    color: "#111111",
    fontSize: 12,
    fontWeight: "700",
  },

  summaryDivider: {
    height: 1,
    backgroundColor: "#EEEEEE",
    marginVertical: 12,
  },

  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 9,
  },

  priceLabel: {
    color: "#666666",
    fontSize: 11,
  },

  priceValue: {
    color: "#111111",
    fontSize: 11,
    fontWeight: "600",
  },

  discountLabel: {
    color: "#A94720",
    fontSize: 11,
  },

  discountValue: {
    color: "#A94720",
    fontSize: 11,
    fontWeight: "700",
  },

  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  totalLabel: {
    color: "#111111",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  totalHint: {
    color: "#888888",
    fontSize: 8,
    marginTop: 4,
  },

  totalValue: {
    color: "#111111",
    fontSize: 21,
    fontWeight: "900",
  },

  // LOGIN CARD
  authCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderRadius: 20,
    padding: 19,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.045,
    shadowRadius: 15,
    elevation: 2,
  },

  cardHeading: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111111",
  },

  cardSubtitle: {
    fontSize: 11,
    color: "#888888",
    marginTop: 5,
    marginBottom: 20,
  },

  tabs: {
    flexDirection: "row",
    padding: 4,
    backgroundColor: "#F1F1F1",
    borderRadius: 30,
    marginBottom: 22,
  },

  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },

  activeTab: {
    backgroundColor: "#080808",
  },

  tabText: {
    fontSize: 11,
    color: "#777777",
    fontWeight: "700",
  },

  activeTabText: {
    color: "#FFFFFF",
  },

  sectionLabel: {
    fontSize: 9,
    letterSpacing: 1.2,
    fontWeight: "800",
    color: "#333333",
    marginBottom: 10,
  },

  inputContainer: {
    height: 53,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E6E6E6",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    backgroundColor: "#FAFAFA",
    gap: 11,
  },

  textInput: {
    flex: 1,
    fontSize: 12,
    color: "#111111",
    height: "100%",
  },

  helperText: {
    fontSize: 10,
    color: "#888888",
    lineHeight: 16,
    marginTop: 9,
  },

  passwordContainer: {
    marginTop: 14,
  },

  showPasswordText: {
    color: "#A94720",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
  },

  primaryButton: {
    height: 53,
    backgroundColor: "#080808",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  disabledButton: {
    opacity: 0.65,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.1,
  },

  // OTP
  otpSection: {
    borderTopWidth: 1,
    borderColor: "#EEEEEE",
    marginTop: 23,
    paddingTop: 20,
  },

  otpTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111111",
  },

  otpDescription: {
    fontSize: 10,
    color: "#888888",
    marginTop: 5,
    marginBottom: 15,
  },

  otpInput: {
    height: 57,
    backgroundColor: "#F6F6F6",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderRadius: 12,
    textAlign: "center",
    fontSize: 22,
    letterSpacing: 10,
    color: "#111111",
    fontWeight: "700",
  },

  resendButton: {
    alignSelf: "center",
    marginTop: 16,
  },

  resendText: {
    color: "#A94720",
    fontSize: 11,
    fontWeight: "700",
  },

  terms: {
    textAlign: "center",
    color: "#999999",
    fontSize: 9,
    lineHeight: 16,
    paddingHorizontal: 12,
    marginTop: 28,
  },

  underline: {
    color: "#333333",
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});