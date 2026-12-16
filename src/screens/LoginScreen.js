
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
// import { checkExsistingUser, requestEmailOtp , verifyEmailOtp} from "../api/authApi"
import { saveAuthSession } from "../utils/authStorage";
// import { useAuth } from "../context/AuthContext";
import AddressModal from "./AddressModal";
import * as actions from "../redux/actions"
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../redux/actions/authAction";
import { globalLoaderClose,globalLoaderOpen } from "../redux/slices/globalSlice";
import { loginSuccess,setGuestUserTrue } from "../redux/slices/authSlice";
import { globalAlertOpen } from "../redux/slices/notificationSlice";
import { getOrCreateGuestId } from "../redux/services/guestSessionService";

const LoginScreen = ({ onVerify, navigation }) => {
  const dispatch = useDispatch();

const {
  loading,
  error,
} = useSelector((state) => state.auth);
  // const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [activeTab, setActiveTab] = useState("OTP");

  // const [loading, setLoading] = useState(false);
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
// console.log('dikstra')
//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//   if (!emailRegex.test(normalizedEmail)) {
//     Alert.alert("Invalid email", "Please enter a valid email address.");
//     return;
//   }

//   try {
//     dispatch(globalLoaderOpen({ message: "Loading..." }));
//     setEmail(normalizedEmail);

//     // STEP 1: Check whether the user exists
//     try {
//       await dispatch(actions.checkAvailableUser(normalizedEmail));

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
//               const otpResponse = await dispatch(actions.userLoginOTP(normalizedEmail));
    
//               console.log(
//                 "Login OTP successfully sent:",
//                 otpResponse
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
//      dispatch(globalLoaderClose())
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
//    dispatch(globalLoaderClose())
//   }
// };


const checkExistingUser = async () => {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail) {
    // Alert.alert("Email required", "Please enter your email address.");
    dispatch(
        globalAlertOpen({
          type: "error",
          title: "Email Required",
          message: "Email required Please enter your email address.",
          showButton: false,
          autoClose: true,
          duration: 2000,
        })
      );
    return;
  }

  console.log("dikstra");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    // Alert.alert("Invalid email", "Please enter a valid email address.");
    dispatch(
      globalAlertOpen({
        type: "error",
        title: "Need a valid Email",
        message: "Invalid email , Please enter a valid email address.",
        showButton: false,
         autoClose: true,
        duration: 2000,
      })
    );
    return;
  }

  try {
    dispatch(globalLoaderOpen({ message: "Loading..." }));
    setEmail(normalizedEmail);

    // STEP 1: Check whether the user exists
    try {
     let response=  await dispatch(
        actions.checkAvailableUser(normalizedEmail)
      );
      console.log('mark grills',response)
      // API returned success (200): New user
      if(response?.success == true){
        setUserExists(false);
        setOtp("");
        setAddressModalVisible(true);
      }

    } catch (error) {

      // STEP 2: HTTP 409 means user already exists
      if (error.response?.status === 409 || error.status === 409) {
        setUserExists(true);

        // STEP 3: Send login OTP to existing user
        if (activeTab === "OTP") {
          try {
            const otpResponse = await dispatch(
              actions.userLoginOTP(normalizedEmail)
            );

            console.log(
              "Login OTP successfully sent:",
              otpResponse
            );

            setOtp("");

            // Alert.alert(
            //   "OTP Sent",
            //   "A verification code has been sent to your email."
            // );
            dispatch(
                globalAlertOpen({
                  type: "success",
                  title: "OTP Sent",
                  message: "A verification code has been sent to your email.",
                  showButton: false,
                   autoClose: true,
                  duration: 2000,
                })
              );

          } catch (otpError) {
            console.log(
              "OTP sending failed:",
              otpError.response?.data || otpError.message
            );

            setUserExists(null);

            // Alert.alert(
            //   "OTP Sending Failed",
            //   otpError.response?.data?.message ||
            //     otpError.message ||
            //     "Unable to send OTP. Please try again."
            // );
            dispatch(
                globalAlertOpen({
                  type: "error",
                  title: "OTP Sending Failed!",
                  message:  otpError.response?.data?.message ||
                otpError.message ||
                "Unable to send OTP. Please try again.",
                  showButton: false,
                   autoClose: true,
                  duration: 2000,
                })
              );
          }

        } else {
          setUserExists(true);

          // Email and password POST API Call
        }

      } else {
        // STEP 4: Any error other than 409 is a real API error
        throw error;
      }
    }

  } catch (error) {
    console.log(
      "Check existing user error:",
      error.response?.data || error.message || error
    );

    // Alert.alert(
    //   "Unable to continue",
    //   error.response?.data?.message ||
    //     error.message ||
    //     "Something went wrong. Please try again."
    // );
    dispatch(
        globalAlertOpen({
          type: "error",
          title: "Unable to continue",
          message:  error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again.",
          showButton: false,
           autoClose: true,
           duration: 2000,
        })
      );

  } finally {
    dispatch(globalLoaderClose());
  }
};



const verifyOtp = async () => {
  if (!otp.trim()) {
    // Alert.alert("OTP required", "Please enter your verification code.");
    dispatch(
        globalAlertOpen({
          type: "error",
          title: "OTP Verification Failure!",
          message: "OTP required. Please enter your verification code",
           showButton: false,
            autoClose: true,
             duration: 2000,
        })
      );
    return;
  }

  try {
    dispatch(globalLoaderOpen({ message: "Verifying OTP..." }));

    // 1. Verify OTP
    let session = await dispatch(
      actions.verifyLoginotp({ email, otp })
    );
    session = session?.data
    // const result = response;

    console.log("all result__", session);

    const accessToken =
      session.accessToken ?? session.access_token;

    const refreshToken =
      session.refreshToken ?? session.refresh_token;

    const user =
      session.user ?? session.userDetails ?? session.customer ?? {};

    const address =
      session.addresses ?? user.addresses ?? {};

    const permissions =
      session.permissions ?? user.permissions ?? [];

    if (!accessToken || !refreshToken) {
      throw new Error("Authentication tokens are missing.");
    }

    // 2. Prepare session
    const sessionCopy = {
      accessToken,
      refreshToken,
      user,
      address,
      permissions,
    };

    // 3. Save session and update global authentication state
    await loginSuccess(sessionCopy);

    // 4. RootNavigator automatically renders ProtectedNavigator.

  } catch (error) {
    console.log(
      "OTP verification failed:",
      error.response?.data || error.message
    );

    // Alert.alert(
    //   "Verification Failed",
    //   error.response?.data?.message ||
    //     error.message ||
    //     "Invalid or expired OTP."
    // );
    dispatch(
        globalAlertOpen({
          type: "error",
          title: "Verification Failed!",
          message: error.response?.data?.message ||
        error.message ||
        "Invalid or expired OTP.",
         showButton: false,
          autoClose: true,
          duration: 2000,
        })
      );
    

  } finally {
    dispatch(globalLoaderClose());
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
const handleContinueAsGuest = async () => {
  try {
     const guestId = await getOrCreateGuestId();
    console.log("Guest session started:", guestId);
    dispatch(setGuestUserTrue({ type: "SET_GUEST", payload: true }));
      // navigation.replace("MainTabs");
  } catch (error) {
    console.log("Unable to start guest session:", error);
  }
};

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
        {/* BRAND HEADER */}
        <View style={styles.brandRow}>
          <View>
            <Text style={styles.brand}>ELVERO.</Text>
            <Text style={styles.brandCaption}>THE ART OF EVERYDAY STYLE</Text>
          </View>

          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>E</Text>
          </View>
        </View>

        {/* HERO BANNER */}
        <ImageBackground
          source={require("../../assets/tshirt.png")}
          style={styles.hero}
          imageStyle={styles.heroImage}
          resizeMode="cover"
        >
          <View style={styles.heroOverlay}>
            <View style={styles.heroTop}>
              <Text style={styles.heroTag}>THE ELVERO EXPERIENCE</Text>
              <View style={styles.heroTagLine} />
            </View>

            <View>
              <Text style={styles.heroTitle}>
                Style is a{"\n"}personal statement.
              </Text>

              <Text style={styles.heroSubtitle}>
                Discover a wardrobe that speaks for you.
              </Text>
            </View>

            <Text style={styles.heroFooter}>EST. FOR THE INDIVIDUAL</Text>
          </View>
        </ImageBackground>

        {/* WELCOME */}
        <View style={styles.welcomeSection}>
          <Text style={styles.eyebrow}>YOUR PERSONAL SPACE</Text>

          <Text style={styles.heading}>
            Welcome{"\n"}back.
          </Text>

          <Text style={styles.subtitle}>
            Sign in to explore your collection and continue your journey.
          </Text>
        </View>

        {/* AUTH CARD */}
        <View style={styles.authCard}>
          <Text style={styles.cardHeading}>Sign in to Elvero</Text>

          <Text style={styles.cardSubtitle}>
            Choose how you'd like to access your account.
          </Text>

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
                Email & OTP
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
                Password
              </Text>
            </TouchableOpacity>
          </View>

          {/* EMAIL */}
          <View style={styles.emailHeader}>
            <Text style={styles.sectionLabel}>EMAIL ADDRESS</Text>

            <Text style={styles.priority}>MEMBER ACCESS</Text>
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
          </View>

          <Text style={styles.helperText}>
            {activeTab === "OTP"
              ? "We'll send a secure verification code to your inbox."
              : "Enter your registered email to continue with password login."}
          </Text>

          {/* SEND BUTTON */}
          <TouchableOpacity
            style={[
              styles.sendButton,
              loading && styles.disabledButton,
            ]}
            onPress={checkExistingUser}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.sendButtonText}>
                CONTINUE  →
              </Text>
            )}
          </TouchableOpacity>

          {/* EXISTING USER OTP SECTION */}
          {userExists === true && activeTab === "OTP" && (
            <View style={styles.otpSection}>
              <View style={styles.otpHeader}>
                <View>
                  <Text style={styles.otpTitle}>Verify your identity</Text>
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
                onChangeText={setOtp}
              />

              <TouchableOpacity
                style={styles.verifyButton}
                onPress={verifyOtp}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.verifyButtonText}>
                    VERIFY & PROCEED  →
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* PASSWORD SECTION */}
          {userExists === true && activeTab === "PASSWORD" && (
            <View style={styles.otpSection}>
              <Text style={styles.otpTitle}>Enter your password</Text>

              <Text style={styles.helperText}>
                Connect your email/password login API here.
              </Text>
            </View>
          )}
        </View>

        {/* ALTERNATIVE ACCESS */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR EXPLORE WITHOUT SIGNING IN</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity
          style={styles.guestButton}
          onPress={handleContinueAsGuest}
          activeOpacity={0.8}
        >
          <Text style={styles.guestText}>Continue as Guest</Text>
          <Text style={styles.guestArrow}>→</Text>
        </TouchableOpacity>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>ELVERO.</Text>

          <Text style={styles.terms}>
            By continuing, you agree to our{" "}
            <Text style={styles.underline}>Terms of Service</Text>
            {" "}and{" "}
            <Text style={styles.underline}>Privacy Policy</Text>.
          </Text>

          <Text style={styles.copyright}>
            © ELVERO — ALL RIGHTS RESERVED
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>

    {/* EXISTING ADDRESS MODAL */}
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
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 40,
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
    color: "#777",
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

  // HERO
  hero: {
    height: 215,
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 28,
    backgroundColor: "#222",
  },

  heroImage: {
    borderRadius: 18,
  },

  heroOverlay: {
    flex: 1,
    padding: 20,
    justifyContent: "space-between",
    backgroundColor: "rgba(0,0,0,0.43)",
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  heroTag: {
    color: "#FFFFFF",
    fontSize: 8,
    letterSpacing: 2,
    fontWeight: "700",
  },

  heroTagLine: {
    height: 1,
    width: 28,
    backgroundColor: "#FFFFFF",
    marginLeft: 10,
    opacity: 0.7,
  },

  heroTitle: {
    color: "#FFFFFF",
    fontSize: 29,
    lineHeight: 34,
    fontWeight: "700",
    letterSpacing: -0.8,
  },

  heroSubtitle: {
    color: "#E0E0E0",
    fontSize: 10,
    marginTop: 8,
    letterSpacing: 0.3,
  },

  heroFooter: {
    color: "#E6E6E6",
    fontSize: 7,
    letterSpacing: 2,
    fontWeight: "700",
  },

  // WELCOME
  welcomeSection: {
    marginBottom: 23,
  },

  eyebrow: {
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: "800",
    color: "#888",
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
    color: "#777",
    marginTop: 9,
    maxWidth: 290,
  },

  // AUTH CARD
  authCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderRadius: 20,
    padding: 19,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.045,
    shadowRadius: 15,
    elevation: 2,
  },

  cardHeading: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111",
  },

  cardSubtitle: {
    fontSize: 10,
    color: "#888",
    marginTop: 5,
    marginBottom: 21,
  },

  // TABS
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
    color: "#777",
    fontWeight: "700",
  },

  activeTabText: {
    color: "#FFFFFF",
  },

  // EMAIL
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
    color: "#333",
  },

  priority: {
    fontSize: 8,
    color: "#777",
    fontWeight: "700",
    letterSpacing: 0.7,
  },

  emailInputContainer: {
    height: 53,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E6E6E6",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    backgroundColor: "#FAFAFA",
  },

  emailIcon: {
    fontSize: 17,
    color: "#444",
    marginRight: 11,
  },

  emailInput: {
    flex: 1,
    fontSize: 12,
    color: "#111",
    height: "100%",
  },

  helperText: {
    fontSize: 10,
    color: "#888",
    lineHeight: 16,
    marginTop: 9,
  },

  sendButton: {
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

  sendButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.3,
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

  otpTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111",
  },

  otpDescription: {
    fontSize: 10,
    color: "#888",
    marginTop: 5,
  },

  otpIcon: {
    fontSize: 24,
    color: "#111",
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
    color: "#111",
    fontWeight: "700",
  },

  verifyButton: {
    height: 53,
    backgroundColor: "#080808",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },

  verifyButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },

  // GUEST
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
    color: "#999",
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
    color: "#111",
    letterSpacing: 0.5,
  },

  guestArrow: {
    fontSize: 17,
    color: "#111",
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
    color: "#111",
    marginBottom: 10,
  },

  terms: {
    textAlign: "center",
    color: "#999",
    fontSize: 9,
    lineHeight: 16,
    paddingHorizontal: 12,
  },

  underline: {
    color: "#333",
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

