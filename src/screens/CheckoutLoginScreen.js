import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";

import { useDispatch, useSelector } from "react-redux";

import * as actions from "../redux/actions";

import { saveAuthSession } from "../utils/authStorage";

import {
  globalLoaderClose,
  globalLoaderOpen,
} from "../redux/slices/globalSlice";

import { loginSuccess } from "../redux/slices/authSlice";

import {
  globalAlertOpen,
} from "../redux/slices/notificationSlice";

import AddressModal from "./AddressModal";

const CheckoutLoginScreen = ({
  navigation,
  orderSummary = {},
  onPasswordLogin,
  onContinueAsGuest,
}) => {
  const dispatch = useDispatch();

  const { loading } = useSelector(
    (state) => state.auth
  );

  const [email, setEmail] = useState("");
  const [activeTab, setActiveTab] = useState("OTP");

  const [userExists, setUserExists] = useState(null);

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [addressModalVisible, setAddressModalVisible] =
    useState(false);

  const [addressLoading, setAddressLoading] =
    useState(false);

  const [address, setAddress] = useState({
    full_name: "",
    address1: "",
    city: "",
    pincode: "",
    state: "",
  });

  // ORDER SUMMARY

  const itemCount = Number(orderSummary.itemCount ?? 0);

  const subtotal = Number(orderSummary.subtotal ?? 0);

  const shipping = Number(orderSummary.shipping ?? 0);

  const discount = Number(orderSummary.discount ?? 0);

  const total = Number(
    orderSummary.total ?? subtotal + shipping - discount
  );

  const currency = orderSummary.currency || "₹";

  const formatMoney = (value) =>
    `${currency}${Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  // GLOBAL ALERT

  const showAlert = (type, title, message) => {
    dispatch(
      globalAlertOpen({
        type,
        title,
        message,
        showButton: false,
        autoClose: true,
        duration: 2500,
      })
    );
  };

  // ADDRESS UPDATE

  const updateAddress = (key, value) => {
    setAddress((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // EMAIL VALIDATION

  const validateEmail = () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      showAlert(
        "error",
        "Email required",
        "Please enter your email address."
      );

      return null;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      showAlert(
        "error",
        "Invalid email",
        "Please enter a valid email address."
      );

      return null;
    }

    return normalizedEmail;
  };

  // CHECK EXISTING USER

  const checkExistingUser = async () => {
    const normalizedEmail = validateEmail();

    if (!normalizedEmail) return;

    try {
      dispatch(globalLoaderOpen());

      const response = await dispatch(
        actions.checkAvailableUser(normalizedEmail)
      );

      if (response?.success === true) {
        setUserExists(false);
        setOtp("");
        setAddressModalVisible(true);

        return;
      }

      if (response?.success === false) {
        throw response?.error ||
          new Error(
            response?.message || "Unable to check account."
          );
      }

    } catch (error) {
      const status =
        error?.response?.status ?? error?.status;

      if (status === 409) {
        setUserExists(true);

        if (activeTab === "OTP") {
          try {
            await dispatch(
              actions.userLoginOTP(normalizedEmail)
            );

            setOtp("");

            showAlert(
              "success",
              "OTP sent",
              "A verification code has been sent to your email."
            );

          } catch (otpError) {
            setUserExists(null);

            showAlert(
              "error",
              "OTP sending failed",
              otpError?.response?.data?.message ||
                otpError?.message ||
                "Unable to send OTP. Please try again."
            );
          }
        }

        return;
      }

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

  // VERIFY OTP

  const verifyOtp = async () => {
    if (!otp.trim()) {
      showAlert(
        "error",
        "OTP required",
        "Please enter your verification code."
      );

      return;
    }

    if (otp.trim().length !== 6) {
      showAlert(
        "error",
        "Invalid OTP",
        "Please enter the 6-digit verification code."
      );

      return;
    }

    try {
      dispatch(globalLoaderOpen());

      let session = await dispatch(
        actions.verifyLoginotp({
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
        })
      );

      session = session?.data ?? session;

      const accessToken =
        session?.accessToken ?? session?.access_token;

      const refreshToken =
        session?.refreshToken ?? session?.refresh_token;

      const user =
        session?.user ??
        session?.userDetails ??
        session?.customer ??
        {};

      const addressData =
        session?.addresses ?? user?.addresses ?? {};

      const permissions =
        session?.permissions ?? user?.permissions ?? [];

      if (!accessToken || !refreshToken) {
        throw new Error("Authentication tokens are missing.");
      }

      const sessionCopy = {
        accessToken,
        refreshToken,
        user,
        address: addressData,
        permissions,
      };

      await saveAuthSession(sessionCopy);

      dispatch(loginSuccess(sessionCopy));
      navigation.navigate("Bag", { screen: "CheckoutReviewScreen" })
    } catch (error) {
      showAlert(
        "error",
        "Verification failed",
        error?.response?.data?.message ||
          error?.message ||
          "Invalid or expired OTP."
      );

    } finally {
      dispatch(globalLoaderClose());
    }
  };

  // PASSWORD LOGIN

  const submitPasswordLogin = async () => {
    const normalizedEmail = validateEmail();

    if (!normalizedEmail) return;

    if (!password.trim()) {
      showAlert(
        "error",
        "Password required",
        "Please enter your password."
      );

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
      dispatch(globalLoaderOpen());

      await onPasswordLogin({
        email: normalizedEmail,
        password,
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

  // TAB CHANGE

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setUserExists(null);
    setOtp("");
    setPassword("");
  };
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

          {/* ORDER TOTAL */}

          <View style={styles.orderCard}>

            <View style={styles.orderTopRow}>
              <View>
                <Text style={styles.orderEyebrow}>
                  YOUR ELVERO ORDER
                </Text>

                <Text style={styles.orderTitle}>
                  Order summary
                </Text>
              </View>

              <View style={styles.itemCountPill}>
                <Text style={styles.itemCountText}>
                  {itemCount} {itemCount === 1 ? "ITEM" : "ITEMS"}
                </Text>
              </View>
            </View>

            <View style={styles.orderDivider} />

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Subtotal</Text>

              <Text style={styles.priceValue}>
                {formatMoney(subtotal)}
              </Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Delivery</Text>

              <Text style={styles.priceValue}>
                {shipping <= 0 ? "FREE" : formatMoney(shipping)}
              </Text>
            </View>

            {discount > 0 && (
              <View style={styles.priceRow}>
                <Text style={styles.discountLabel}>
                  Discount
                </Text>

                <Text style={styles.discountValue}>
                  −{formatMoney(discount)}
                </Text>
              </View>
            )}

            <View style={styles.totalDivider} />

            <View style={styles.totalRow}>
              <View>
                <Text style={styles.totalLabel}>
                  TOTAL PAYABLE
                </Text>

                <Text style={styles.totalHint}>
                  Inclusive of applicable taxes
                </Text>
              </View>

              <Text style={styles.totalValue}>
                {formatMoney(total)}
              </Text>
            </View>

          </View>

          {/* BRAND */}

          <View style={styles.brandRow}>
            <View>
              <Text style={styles.brand}>ELVERO.</Text>

              <Text style={styles.brandCaption}>
                THE ART OF EVERYDAY STYLE
              </Text>
            </View>

            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>E</Text>
            </View>
          </View>

          {/* WELCOME */}

          <View style={styles.welcomeSection}>
            <Text style={styles.eyebrow}>
              YOUR PERSONAL SPACE
            </Text>

            <Text style={styles.heading}>
              Welcome{"\n"}back.
            </Text>

            <Text style={styles.subtitle}>
              Sign in to continue securely with your order.
            </Text>
          </View>

          {/* LOGIN CARD */}

          <View style={styles.authCard}>

            <Text style={styles.cardHeading}>
              Sign in to Elvero
            </Text>

            <Text style={styles.cardSubtitle}>
              Choose how you would like to access your account.
            </Text>

            {/* LOGIN TABS */}

            <View style={styles.tabs}>

              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === "OTP" && styles.activeTab,
                ]}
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
                  Password
                </Text>
              </TouchableOpacity>

            </View>

            {/* EMAIL */}

            <View style={styles.emailHeader}>
              <Text style={styles.sectionLabel}>
                EMAIL ADDRESS
              </Text>

              <Text style={styles.priority}>
                MEMBER ACCESS
              </Text>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>✉</Text>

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
                returnKeyType={
                  activeTab === "PASSWORD" ? "next" : "done"
                }
              />
            </View>

            <Text style={styles.helperText}>
              {activeTab === "OTP"
                ? "We'll send a secure verification code to your inbox."
                : "Enter your registered email and password to continue."}
            </Text>

            {/* PASSWORD FIELD */}

            {activeTab === "PASSWORD" && (
              <View
                style={[
                  styles.inputContainer,
                  styles.passwordContainer,
                ]}
              >
                <Text style={styles.inputIcon}>⌑</Text>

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
                  onPress={() =>
                    setShowPassword((value) => !value)
                  }
                  hitSlop={10}
                >
                  <Text style={styles.showPasswordText}>
                    {showPassword ? "HIDE" : "SHOW"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* CONTINUE / SIGN IN */}

            <TouchableOpacity
              style={[
                styles.primaryButton,
                loading && styles.disabledButton,
              ]}
              onPress={
                activeTab === "OTP"
                  ? checkExistingUser
                  : submitPasswordLogin
              }
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator
                  color="#FFFFFF"
                  size="small"
                />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {activeTab === "OTP"
                    ? "CONTINUE  →"
                    : "SIGN IN  →"}
                </Text>
              )}
            </TouchableOpacity>

            {/* OTP VERIFICATION */}

            {userExists === true && activeTab === "OTP" && (
              <View style={styles.otpSection}>

                <View style={styles.otpHeader}>
                  <View style={styles.otpCopy}>
                    <Text style={styles.otpTitle}>
                      Verify your identity
                    </Text>

                    <Text style={styles.otpDescription}>
                      Enter the 6-digit code sent to your email.
                    </Text>
                  </View>

                  <Text style={styles.otpIcon}>✦</Text>
                </View>

                <TextInput
                  style={styles.otpInput}
                  placeholder="• • • • • •"
                  placeholderTextColor="#B0B0B0"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={(value) =>
                    setOtp(value.replace(/[^0-9]/g, ""))
                  }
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

              </View>
            )}

          </View>

          {/* GUEST ACCESS */}

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />

            <Text style={styles.dividerText}>
              OR EXPLORE WITHOUT SIGNING IN
            </Text>

            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.guestButton}
            activeOpacity={0.8}
            onPress={onContinueAsGuest}
          >
            <Text style={styles.guestText}>
              Continue as Guest
            </Text>

            <Text style={styles.guestArrow}>→</Text>
          </TouchableOpacity>

          {/* FOOTER */}

          <View style={styles.footer}>
            <Text style={styles.footerBrand}>ELVERO.</Text>

            <Text style={styles.terms}>
              By continuing, you agree to our{" "}
              <Text style={styles.underline}>
                Terms of Service
              </Text>
              {" "}and{" "}
              <Text style={styles.underline}>
                Privacy Policy
              </Text>.
            </Text>

            <Text style={styles.copyright}>
              © ELVERO — ALL RIGHTS RESERVED
            </Text>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* NEW USER ADDRESS MODAL */}

      <AddressModal
        email={email.trim().toLowerCase()}
        address={address}
        addressModalVisible={addressModalVisible}
        addressLoading={addressLoading}
        setAddressModalVisible={setAddressModalVisible}
        setAddressLoading={setAddressLoading}
        updateAddress={updateAddress}
      />

    </SafeAreaView>
  );
};

export default CheckoutLoginScreen;

const styles = StyleSheet.create({

  flex: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  container: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 38,
  },

  // ORDER SUMMARY

  orderCard: {
    backgroundColor: "#111111",
    borderRadius: 18,
    padding: 18,
    marginBottom: 25,
  },

  orderTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  orderEyebrow: {
    color: "#C7C7C7",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.8,
  },

  orderTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    marginTop: 5,
  },

  itemCountPill: {
    backgroundColor: "#A94720",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },

  itemCountText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  orderDivider: {
    height: 1,
    backgroundColor: "#383838",
    marginVertical: 15,
  },

  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 9,
  },

  priceLabel: {
    color: "#C2C2C2",
    fontSize: 11,
  },

  priceValue: {
    color: "#F5F5F5",
    fontSize: 11,
    fontWeight: "600",
  },

  discountLabel: {
    color: "#D58B6D",
    fontSize: 11,
  },

  discountValue: {
    color: "#D58B6D",
    fontSize: 11,
    fontWeight: "700",
  },

  totalDivider: {
    height: 1,
    backgroundColor: "#383838",
    marginTop: 5,
    marginBottom: 13,
  },

  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  totalLabel: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  totalHint: {
    color: "#999999",
    fontSize: 8,
    marginTop: 4,
  },

  totalValue: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "900",
  },

  // BRAND

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },

  brand: {
    fontSize: 21,
    fontWeight: "900",
    color: "#080808",
    letterSpacing: 3,
  },

  brandCaption: {
    fontSize: 7,
    color: "#777777",
    letterSpacing: 2,
    marginTop: 3,
    fontWeight: "600",
  },

  brandMark: {
    height: 37,
    width: 37,
    borderRadius: 20,
    backgroundColor: "#080808",
    alignItems: "center",
    justifyContent: "center",
  },

  brandMarkText: {
    fontSize: 19,
    fontWeight: "300",
    color: "#FFFFFF",
    fontStyle: "italic",
  },

  // WELCOME

  welcomeSection: {
    marginBottom: 23,
  },

  eyebrow: {
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: "800",
    color: "#A94720",
    marginBottom: 9,
  },

  heading: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: "800",
    color: "#090909",
    letterSpacing: -1.8,
  },

  subtitle: {
    fontSize: 12,
    lineHeight: 19,
    color: "#777777",
    marginTop: 9,
    maxWidth: 290,
  },

  // LOGIN CARD

  authCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderRadius: 20,
    padding: 19,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 7,
    },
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
    fontSize: 10,
    color: "#888888",
    marginTop: 5,
    marginBottom: 21,
  },

  tabs: {
    flexDirection: "row",
    padding: 4,
    backgroundColor: "#F1F1F1",
    borderRadius: 30,
    marginBottom: 23,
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
    fontSize: 10,
    color: "#777777",
    fontWeight: "700",
  },

  activeTabText: {
    color: "#FFFFFF",
  },

  emailHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  sectionLabel: {
    fontSize: 9,
    letterSpacing: 1.2,
    fontWeight: "800",
    color: "#333333",
  },

  priority: {
    fontSize: 8,
    color: "#A94720",
    fontWeight: "800",
    letterSpacing: 0.7,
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
  },

  inputIcon: {
    fontSize: 17,
    color: "#444444",
    marginRight: 11,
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

  otpHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  otpCopy: {
    flex: 1,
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
  },

  otpIcon: {
    fontSize: 24,
    color: "#A94720",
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

  // GUEST ACCESS

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 25,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#EAEAEA",
  },

  dividerText: {
    fontSize: 7,
    letterSpacing: 1,
    color: "#999999",
    marginHorizontal: 10,
    fontWeight: "700",
  },

  guestButton: {
    height: 53,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  guestText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#111111",
    letterSpacing: 0.5,
  },

  guestArrow: {
    fontSize: 17,
    color: "#A94720",
    marginLeft: 10,
  },

  // FOOTER

  footer: {
    alignItems: "center",
    marginTop: 35,
  },

  footerBrand: {
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 3,
    color: "#111111",
    marginBottom: 10,
  },

  terms: {
    textAlign: "center",
    color: "#999999",
    fontSize: 9,
    lineHeight: 16,
    paddingHorizontal: 12,
  },

  underline: {
    color: "#333333",
    fontWeight: "700",
    textDecorationLine: "underline",
  },

  copyright: {
    fontSize: 7,
    color: "#BBBBBB",
    letterSpacing: 1.5,
    marginTop: 15,
  },

});