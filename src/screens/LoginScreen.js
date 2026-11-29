
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from "react-native";
import axios from "axios";
import { ImageBackground} from "react-native";
import { checkExsistingUser, requestEmailOtp , verifyEmailOtp} from "../api/authApi"
import { saveAuthSession } from "../utils/authStorage";
import { useAuth } from "../context/AuthContext";
import AddressModal from "./AddressModal";

const LoginScreen = ({ onVerify, navigation }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [activeTab, setActiveTab] = useState("OTP");

  const [loading, setLoading] = useState(false);
  const [userExists, setUserExists] = useState(null);
  const [otp, setOtp] = useState("");

  const [addressModalVisible, setAddressModalVisible] =
    useState(false);

  const [address, setAddress] = useState({
    full_name: "",
    address1: "",
    city: "",
    pincode: "",
    state: "",
  });

  const [addressLoading, setAddressLoading] = useState(false);

  const updateAddress = (key, value) => {
    setAddress((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // STEP 1: Check whether the user already exists
  // const checkExistingUser = async () => {
  //   const normalizedEmail = email.trim().toLowerCase();

  //   if (!normalizedEmail) {
  //     Alert.alert("Email required", "Please enter your email address.");
  //     return;
  //   }

  //   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  //   if (!emailRegex.test(normalizedEmail)) {
  //     Alert.alert("Invalid email", "Please enter a valid email address.");
  //     return;
  //   }

  //   try {
  //     setLoading(true);

  //     const response = await checkExsistingUser(normalizedEmail);

  //     const data = response.data;

  //     // Adjust this mapping to match your actual Spring Boot DTO response.
  //     const exists =
  //       data.exists ??
  //       data.userExists ??
  //       data.isExistingUser;

  //     if (typeof exists !== "boolean") {
  //       throw new Error(
  //         "Unexpected API response. Expected an existing-user boolean."
  //       );
  //     }

  //     setEmail(normalizedEmail);
  //     setUserExists(exists);

  //     if (exists) {
  //       // Existing user: show OTP verification.

  //       try{
  //         let data = await requestEmailOtp(normalizedEmail);
  //         console.log(
  //       "Email OTP is successfully sent :",
  //       data.response?.data || data.message
  //     );
  //       }catch(error){
  //         throw new Error(error.message)
  //       }
  //       setOtp("");
  //     } else {
  //       // New user: open address form popup.
  //       setAddressModalVisible(true);
  //     }
  //   } catch (error) {
  //     console.log(
  //       "Check existing user error:",
  //       error.response?.data || error.message
  //     );

  //     Alert.alert(
  //       "Unable to continue",
  //       error.response?.data?.message ||
  //         error.message ||
  //         "Something went wrong. Please try again."
  //     );
  //   } finally {
  //     setLoading(false);
  //   }
  // };

// const checkExistingUser = async () => {
//   const normalizedEmail = email.trim().toLowerCase();

//   if (!normalizedEmail) {
//     Alert.alert("Email required", "Please enter your email address.");
//     return;
//   }

//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//   if (!emailRegex.test(normalizedEmail)) {
//     Alert.alert("Invalid email", "Please enter a valid email address.");
//     return;
//   }

//   try {
//     setLoading(true);
//     setEmail(normalizedEmail);

//     // STEP 1: Check whether the user exists
//     try {
//       await checkExsistingUser(normalizedEmail);

//       // API returned success (200): New user
//       setUserExists(false);
//       setOtp("");
//       setAddressModalVisible(true);

//     } catch (error) {

//       // STEP 2: HTTP 409 means user already exists
//       if (error.response?.status === 409) {
//         setUserExists(true);

//         // STEP 3: Send login OTP to existing user
//         if(activeTab == "OTP"){
//             try {
//               const otpResponse = await requestEmailOtp(normalizedEmail);
    
//               console.log(
//                 "Login OTP successfully sent:",
//                 otpResponse.data
//               );
    
//               setOtp("");
    
//               Alert.alert(
//                 "OTP Sent",
//                 "A verification code has been sent to your email."
//               );
    
//             }
//              catch (otpError) {
//               console.log(
//                 "OTP sending failed:",
//                 otpError.response?.data || otpError.message
//               );
//               }

//           setUserExists(null);

//           Alert.alert(
//             "OTP Sending Failed",
//             otpError.response?.data?.message ||
//               "Unable to send OTP. Please try again."
//           );
//         }else{
//            setUserExists(true);
//            // Email and password POST API Call
//         }

//       } else {
//         // STEP 4: Any error other than 409 is a real API error
//         throw error;
//       }
//     }

//   } catch (error) {
//     console.log(
//       "Check existing user error:",
//       error.response?.data || error.message
//     );

//     Alert.alert(
//       "Unable to continue",
//       error.response?.data?.message ||
//         "Something went wrong. Please try again."
//     );

//   } finally {
//     setLoading(false);
//   }
// };

const checkExistingUser = async () => {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail) {
    Alert.alert("Email required", "Please enter your email address.");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    Alert.alert("Invalid email", "Please enter a valid email address.");
    return;
  }

  try {
    setLoading(true);
    setEmail(normalizedEmail);

    // STEP 1: Check whether user exists
    try {
      await checkExsistingUser(normalizedEmail);

      // 200 = New user
      setUserExists(false);
      setOtp("");
      setAddressModalVisible(true);
      return;

    } catch (error) {

      // Only 409 means existing user
      if (error.response?.status !== 409) {
        throw error;
      }

      setUserExists(true);
    }

    // STEP 2: Existing user - OTP login
    if (activeTab === "OTP") {
      try {
        const otpResponse = await requestEmailOtp(normalizedEmail);

        console.log("OTP response:", otpResponse.data);

        setOtp("");

        Alert.alert(
          "OTP Sent Successfully",
          "A verification code has been sent to your registered email address."
        );

      } catch (otpError) {
        console.log(
          "OTP sending failed:",
          otpError.response?.data || otpError.message
        );

        Alert.alert(
          "OTP Sending Failed",
          otpError.response?.data?.message ||
            "Unable to send OTP. Please try again."
        );
      }

      return;
    }

    // STEP 3: Existing user - Email and Password login
    if (activeTab === "PASSWORD") {
      try {
        // Dummy login POST API
        const loginResponse = await loginWithPassword(
          normalizedEmail,
          password
        );

        console.log("Password login response:", loginResponse.data);

        Alert.alert(
          "Login Successful",
          "You have successfully signed in."
        );

        // TODO: Save tokens and update AuthContext here.

      } catch (loginError) {
        console.log(
          "Password login failed:",
          loginError.response?.data || loginError.message
        );

        Alert.alert(
          "Login Failed",
          loginError.response?.data?.message ||
            "Invalid email or password. Please try again."
        );
      }
    }

  } catch (error) {
    console.log(
      "Check existing user error:",
      error.response?.data || error.message
    );

    Alert.alert(
      "Unable to continue",
      error.response?.data?.message ||
        "Something went wrong. Please try again."
    );

  } finally {
    setLoading(false);
  }
};

  // STEP 2: Submit new user's address information
  // const submitAddress = async () => {
  //   const { full_name, address1, city, pincode, state } = address;

  //   if (
  //     !full_name.trim() ||
  //     !address1.trim() ||
  //     !city.trim() ||
  //     !pincode.trim() ||
  //     !state.trim()
  //   ) {
  //     Alert.alert("Missing information", "Please complete all address fields.");
  //     return;
  //   }

  //   if (!/^\d{6}$/.test(pincode.trim())) {
  //     Alert.alert("Invalid pincode", "Enter a valid 6-digit Indian pincode.");
  //     return;
  //   }

  //   try {
  //     setAddressLoading(true);

  //     const registrationData = {
  //       email,
  //       full_name: full_name.trim(),
  //       address1: address1.trim(),
  //       city: city.trim(),
  //       pincode: pincode.trim(),
  //       state: state.trim(),
  //     };

  //     // Pass data to the parent registration flow.
  //     // Connect this callback to your actual registration API.
  //     if (onAddressSubmit) {
  //       await onAddressSubmit(registrationData);
  //     }

  //     setAddressModalVisible(false);

  //     Alert.alert(
  //       "Details saved",
  //       "Your address information is ready for registration."
  //     );
  //   } catch (error) {
  //     Alert.alert(
  //       "Registration failed",
  //       error.message || "Unable to submit your details."
  //     );
  //   } finally {
  //     setAddressLoading(false);
  //   }
  // };

  // STEP 3: Verify existing user's OTP
  // const verifyOtp = async () => {
  //   if (!otp.trim()) {
  //     Alert.alert("OTP required", "Please enter your verification code.");
  //     return;
  //   }

  //   if (onVerify) {
  //     await verifyEmailOtp({
  //       email,
  //       otp,
  //     });
  //   } else {
  //     Alert.alert(
  //       "OTP entered",
  //       "Connect your OTP verification API using the onVerify callback."
  //     );
  //   }
  // };

const verifyOtp = async () => {
  if (!otp.trim()) {
    Alert.alert("OTP required", "Please enter your verification code.");
    return;
  }

  try {
    setLoading(true);

    // 1. Verify OTP
    const response = await verifyEmailOtp(email, otp);

    const result = response;

    console.log('all result__',result)

    const accessToken =
      result.accessToken ?? result.access_token;

    const refreshToken =
      result.refreshToken ?? result.refresh_token;

    const user =
      result.user ?? result.userDetails ?? result.customer ?? {};

    const address =
      result.address ?? user.address ?? {};

    const permissions =
      result.permissions ?? user.permissions ?? [];

    if (!accessToken || !refreshToken) {
      throw new Error("Authentication tokens are missing.");
    }

    // 2. Prepare session
    const session = {
      accessToken,
      refreshToken,
      user,
      address,
      permissions,
    };

    // 3. Save session and update global authentication state
    await login(session);

    // 4. No navigation.replace() required.
    // RootNavigator automatically renders ProtectedNavigator.

  } catch (error) {
    console.log(
      "OTP verification failed:",
      error.response?.data || error.message
    );

    Alert.alert(
      "Verification Failed",
      error.response?.data?.message ||
        error.message ||
        "Invalid or expired OTP."
    );

  } finally {
    setLoading(false);
  }
};


  const renderInput = (
    label,
    key,
    placeholder,
    keyboardType = "default"
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <TextInput
        style={styles.textInput}
        placeholder={placeholder}
        placeholderTextColor="#999"
        value={address[key]}
        onChangeText={(value) => updateAddress(key, value)}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "email-address" ? "none" : "words"}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* BRAND */}
          <View style={styles.brandRow}>
            <Text style={styles.brand}>✦ ELVERO</Text>
          </View>

          {/* HEADING */}
          <Text style={styles.heading}>Sign In & SignUp</Text>

          {/* <Text style={styles.subtitle}>
            Access your curated wardrobe, private trunk shows, and bespoke orders.
          </Text> */}

          {/* PROMOTIONAL BANNER */}
         <View>
          <ImageBackground
              source={require("../../assets/tshirt.png")}
              style={styles.promoBanner}
              imageStyle={styles.promoImage}
              resizeMode="cover"
            >
              <View style={styles.promoOverlay}>
                <View style={styles.promoContent}>
                  <Text style={styles.promoLabel}>MEMBER BENEFIT</Text>

                  <Text style={styles.promoTitle}>
                    Complimentary atelier tailoring on all seasonal pieces
                  </Text>

                  <Text style={styles.promoSubtitle}>
                    A refined experience, exclusively for our members.
                  </Text>
                </View>
              </View>
            </ImageBackground>
          </View>

          {/* AUTHENTICATION TABS */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === "OTP" && styles.activeTab,
              ]}
              onPress={() => setActiveTab("OTP")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "OTP" && styles.activeTabText,
                ]}
              >
                ▣ Email & One-Time Code
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === "PASSWORD" && styles.activeTab,
              ]}
              onPress={() => setActiveTab("PASSWORD")}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "PASSWORD" && styles.activeTabText,
                ]}
              >
                ♙ Email & Password
              </Text>
            </TouchableOpacity>
          </View>

          {/* EMAIL */}
          <View style={styles.emailHeader}>
            <Text style={styles.sectionLabel}>ATELIER ACCOUNT EMAIL</Text>
            <Text style={styles.priority}>Priority Delivery</Text>
          </View>

          <View style={styles.emailInputContainer}>
            <Text style={styles.emailIcon}>✉</Text>

            <TextInput
              style={styles.emailInput}
              placeholder="Enter your email address"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setUserExists(null);
              }}
            />

            <TouchableOpacity
              style={styles.sendButton}
              onPress={checkExistingUser}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.sendButtonText}>SEND</Text>
              )}
            </TouchableOpacity>
          </View>
              
          <Text style={styles.helperText}>
            {activeTab && activeTab == "OTP" ?
              "A verification code will be sent to your email inbox." : "Login with Email and Password"
              }
          </Text>

          {/* EXISTING USER OTP SECTION */}
          {userExists === true && activeTab === "OTP" && (
            <View style={styles.otpSection}>
              <View style={styles.otpHeader}>
                <Text style={styles.otpTitle}>Enter Passcode</Text>
                <Text style={styles.resendText}>Resend code</Text>
              </View>

              <TextInput
                style={styles.otpInput}
                placeholder="Enter your OTP"
                placeholderTextColor="#999"
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
              />

              <TouchableOpacity
                style={styles.verifyButton}
                onPress={verifyOtp}
              >
                <Text style={styles.verifyButtonText}>
                  Verify & Proceed  →
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* PASSWORD SECTION */}
          {userExists === true && activeTab === "PASSWORD" && (
            <View style={styles.otpSection}>
              <Text style={styles.otpTitle}>Enter Password</Text>
              <Text style={styles.helperText}>
                Connect your email/password login API here.
              </Text>
            </View>
          )}

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR CONTINUE VIA</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* SOCIAL LOGIN PLACEHOLDERS */}
          <View style={styles.socialRow}>
            <TouchableOpacity style={styles.socialButton}>
              <Text style={styles.socialText}>● Apple</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialButton}>
              <Text style={styles.socialText}>🌐 Google</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialButton}>
              <Text style={styles.socialText}>◎ Passkey</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.guestButton}>
            <Text style={styles.guestText}>Continue as Guest ›</Text>
          </TouchableOpacity>

          <Text style={styles.terms}>
            By accessing Atelier, you acknowledge our{" "}
            <Text style={styles.underline}>Terms of Service</Text> and{" "}
            <Text style={styles.underline}>Privacy Protocol</Text>.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* NEW USER ADDRESS MODAL */}
          {/* <AddressModal
            email={email}
            address={address}
            submitAddress={submitAddress}
            addressModalVisible={addressModalVisible}
            setAddressModalVisible={setAddressModalVisible}
            addressLoading={addressLoading}
            setAddressLoading={setAddressLoading}
          /> */}
          <AddressModal
            email={email}
            address={address}
            addressModalVisible={addressModalVisible}
            addressLoading={addressLoading}
            setAddressModalVisible={setAddressModalVisible}
            setAddressLoading={setAddressLoading}
          />
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 35,
  },
  brandRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    marginBottom: 23,
  },
  brand: {
    fontSize: 10,
    letterSpacing: 1.3,
    fontWeight: "800",
    color: "#252525",
  },
  encryptionBadge: {
    backgroundColor: "#F1F1F1",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  encryptionText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#555",
  },
  heading: {
    fontSize: 27,
    fontWeight: "700",
    color: "#171717",
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 12,
    color: "#686868",
    lineHeight: 18,
    marginTop: 3,
    marginBottom: 18,
  },
promoBanner: {
  height: 125,
  borderRadius: 24,
  marginBottom: 20,
  overflow: "hidden",
},

promoImage: {
  borderRadius: 24,
},

promoOverlay: {
  flex: 1,
  padding: 17,
  justifyContent: "center",
  backgroundColor: "rgba(0,0,0,0.40)",
},

promoContent: {
  maxWidth: "80%",
},

promoLabel: {
  color: "#E8D6B5",
  fontSize: 10,
  fontWeight: "800",
  letterSpacing: 2,
  marginBottom: 8,
},

promoTitle: {
  color: "#FFFFFF",
  fontSize: 16,
  fontWeight: "700",
  lineHeight: 22,
},
  diamondCircle: {
    width: 42,
    height: 42,
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  tabs: {
    backgroundColor: "#E9E9E9",
    borderRadius: 30,
    padding: 4,
    flexDirection: "row",
    marginBottom: 25,
  },
  tab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 25,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#050505",
  },
  tabText: {
    fontSize: 10,
    color: "#555",
    fontWeight: "600",
  },
  activeTabText: {
    color: "#FFFFFF",
  },
  emailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 9,
  },
  sectionLabel: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: "#555",
  },
  priority: {
    color: "#A43C20",
    fontSize: 9,
    fontWeight: "600",
  },
  emailInputContainer: {
    height: 46,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  emailIcon: {
    fontSize: 17,
    color: "#555",
    marginRight: 9,
  },
  emailInput: {
    flex: 1,
    fontSize: 12,
    color: "#222",
  },
  sendButton: {
    backgroundColor: "#050505",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    minWidth: 55,
    alignItems: "center",
  },
  sendButtonText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  helperText: {
    color: "#777",
    fontSize: 10,
    marginTop: 9,
    lineHeight: 15,
  },
  otpSection: {
    marginTop: 25,
    borderTopWidth: 1,
    borderColor: "#EEEEEE",
    paddingTop: 17,
  },
  otpHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  otpTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#222",
  },
  resendText: {
    fontSize: 10,
    color: "#A43C20",
  },
  otpInput: {
    height: 53,
    backgroundColor: "#F5F5F5",
    textAlign: "center",
    fontSize: 22,
    letterSpacing: 8,
    color: "#222",
    borderRadius: 8,
  },
  verifyButton: {
    backgroundColor: "#000",
    borderRadius: 30,
    height: 53,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  verifyButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  securityBox: {
    backgroundColor: "#F4F4F4",
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 22,
    borderRadius: 5,
  },
  securityIcon: {
    fontSize: 20,
    marginRight: 12,
    color: "#A43C20",
  },
  securityTitle: {
    fontSize: 10,
    fontWeight: "700",
    color: "#222",
  },
  securitySubtitle: {
    fontSize: 9,
    color: "#777",
    marginTop: 3,
  },
  securityShield: {
    fontSize: 20,
    color: "#777",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 23,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E5E5",
  },
  dividerText: {
    fontSize: 9,
    color: "#555",
    marginHorizontal: 12,
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  socialButton: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 3,
  },
  socialText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#333",
  },
  guestButton: {
    alignItems: "center",
    marginTop: 25,
  },
  guestText: {
    fontSize: 12,
    color: "#222",
  },
  terms: {
    textAlign: "center",
    fontSize: 9,
    color: "#777",
    lineHeight: 15,
    marginTop: 22,
  },
  underline: {
    textDecorationLine: "underline",
    color: "#333",
    fontWeight: "600",
  },

  // ADDRESS MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  modalKeyboard: {
    width: "100%",
    maxHeight: "90%",
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 27,
    borderTopRightRadius: 27,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 30 : 20,
  },
  modalHandle: {
    width: 42,
    height: 4,
    borderRadius: 5,
    backgroundColor: "#D5D5D5",
    alignSelf: "center",
    marginBottom: 22,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  modalEyebrow: {
    color: "#A43C20",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 7,
  },
  modalTitle: {
    fontSize: 23,
    fontWeight: "700",
    color: "#171717",
  },
  modalSubtitle: {
    fontSize: 11,
    color: "#777",
    marginTop: 5,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 20,
    backgroundColor: "#F2F2F2",
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    color: "#333",
    fontSize: 14,
  },
  modalEmail: {
    fontSize: 11,
    color: "#A43C20",
    fontWeight: "600",
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: "#555",
    marginBottom: 8,
  },
  textInput: {
    height: 48,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 9,
    paddingHorizontal: 13,
    fontSize: 13,
    color: "#222",
    backgroundColor: "#FAFAFA",
  },
  submitAddressButton: {
    backgroundColor: "#050505",
    height: 52,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  submitAddressText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 13,
  },
  modalFooter: {
    fontSize: 9,
    color: "#888",
    lineHeight: 14,
    textAlign: "center",
    marginTop: 15,
  },
});
