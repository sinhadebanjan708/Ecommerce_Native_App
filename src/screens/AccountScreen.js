
import React, {useState, useEffect} from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  Image,
} from "react-native";
// import { logoutUser } from "../api/authApi";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { getAuthSession } from "../utils/authStorage";
import AppLoader from "../skeletionLoader/AppLoader";
import { useNavigation } from "@react-navigation/native";
import * as actions from "../redux/actions"
import { useDispatch, useSelector } from "react-redux";
import { AuthProvider } from "../context/AuthContext";
import { globalLoaderClose,globalLoaderOpen } from "../redux/slices/globalSlice";
import { showGlobalConfirm } from "../redux/notificationController";
import * as SecureStore from "expo-secure-store";
import {getOrCreateGuestId } from "../redux/services/guestSessionService"
// import { logoutUser } from "../redux/actions/authAction";
// import SavedAddresses from "../components/SavedAddresses";




const COLORS = {
  background: "#F7F7F9",
  white: "#FFFFFF",
  black: "#17191B",
  grey: "#777B7E",
  lightGrey: "#EDEDEF",
  orange: "#A94720",
  orangeLight: "#FFF0E9",
  green: "#37865D",
};

const Section = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.sectionCard}>{children}</View>
  </View>
);

// const MenuRow = ({
//   icon,
//   title,
//   subtitle,
//   last,
//   onPress,
// }) => {
//   return (
//     <TouchableOpacity
//       style={styles.menuRow}
//       onPress={onPress}
//       activeOpacity={0.7}
//     >
//       {/* Keep your existing MenuRow content here */}
//     </TouchableOpacity>
//   );
// };

const MenuRow = ({
  icon,
  title,
  subtitle,
  onPress,
  accent = false,
  last = false,
  badge,
}) => (
  <TouchableOpacity
    style={[styles.menuRow, !last && styles.menuBorder]}
    activeOpacity={0.7}
    onPress={onPress || (() => Alert.alert(title, "Coming soon"))}
  >
    <Ionicons
      name={icon}
      size={21}
      color={accent ? COLORS.orange : "#53585B"}
    />

    <View style={styles.menuContent}>
      <View style={styles.menuTitleRow}>
        <Text style={styles.menuTitle}>{title}</Text>
        {badge && <View style={styles.orangeDot} />}
      </View>

      {!!subtitle && (
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      )}
    </View>

    <Ionicons name="chevron-forward" size={19} color="#85898B" />
  </TouchableOpacity>
);

const StatCard = ({ number, label, suffix, subtitle }) => (
  <View style={styles.statCard}>
    <View style={styles.statNumberRow}>
      <Text style={styles.statNumber}>{number}</Text>
      {suffix && <Text style={styles.statSuffix}>{suffix}</Text>}
    </View>
    <Text style={styles.statLabel}>{label}</Text>
    {!!subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
  </View>
);

export default function AccountScreen() {
    const navigation = useNavigation();
    const dispatch = useDispatch();

const {
  session,
  isAuthenticated,
  loading,
} = useSelector((state) => state.auth);

const user = session?.user ?? null;
const addresses = session?.address ?? [];
const selectedAddress = addresses ?? null;
    const savedAddresses = [
  {
    address_id: 1,
    full_name: "John Doe",
    address1: "123 Park Street",
    city: "Kolkata",
    pincode: "700016",
    state: "West Bengal",
  },
  {
    address_id: 2,
    full_name: "John Doe",
    address1: "45 Salt Lake Sector V",
    city: "Kolkata",
    pincode: "700091",
    state: "West Bengal",
  },
];
//   const { user, logout } = useAuth();
//   const [session, setSession] = useState(null);
//     const [loading, setLoading] = useState(false);
  
    // useEffect(() => {
       
    //   const loadSession = async () => {
    //     const savedSession = await getAuthSession();
  
    //     console.log("Access Token:", savedSession.accessToken);
    //     console.log("Refresh Token:", savedSession.refreshToken);
    //     console.log("Address Account Screen:", savedSession.address[0]);
    //     console.log("Permissions:", savedSession.permissions);
    //     setSession(savedSession);
    //   };
  
    //   loadSession();
    // }, []);
    console.log("User A/C screen:", session?.user);
    console.log("User Address screen:", selectedAddress);
    
  const handleEditProfile = () => {
    Alert.alert("Edit Profile", "Profile editing coming soon.");
  };

  const handleTrackOrder = () => {
    Alert.alert("Track Order", "Opening order tracking...");
  };

  const handleViewOrders = () => {
    Alert.alert("Orders", "Opening all orders...");
  };

//   const handleSignOut = () => {
//     Alert.alert(
//       "Sign Out",
//       "Are you sure you want to sign out?",
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Sign Out",
//           style: "destructive",
//           onPress: async () => {
//             try {
//             // setLoading(true)
//             dispatch(
//                 globalLoaderOpen({
//                     message: "Placing your order",
//                     fullScreen: true,
//                     overlay: true,
//                     size: 65,
//                 })
//                 );
//             console.log("Starting logout...");
        
//             try {
//                 // await logoutUser(session.refreshToken);
//                 await dispatch(actions.userLogout(session.refreshToken))
//                 //   await dispatch(logoutUser()).unwrap();
//                 console.log("Backend logout successful");
//             } catch (apiError) {
//                 // setLoading(false)
//                 dispatch(globalLoaderClose()) 
//                 console.log(
//                 "Backend logout failed:",
//                 apiError.response?.data || apiError.message
//                 );
//             }
        
//             console.log("Calling AuthContext logout...");
//             await logout();
        
//             console.log("Local logout completed");
//             } catch (error) {
//                  dispatch(globalLoaderClose()) 
//                 console.log("Logout error:", error.message);
//             }finally{
//                    dispatch(globalLoaderClose()) 
//                     // setLoading(false)
//             }
//           },
//         },
//       ]
//     );
//   };

const handleSignOut = async () => {
  const confirmed = await showGlobalConfirm(dispatch, {
    type: "warning",
    title: "Sign Out",
    message: "Are you sure you want to sign out?",
    cancelText: "Stay",
    confirmText: "Sign Out",
    confirmColor: "#DC2626",
  });

  if (!confirmed) return;

  try {
    dispatch(globalLoaderOpen({ message: "Signing out..." }));

    await dispatch(actions.userLogout(session.refreshToken));

    // Clear guest ID from the previous guest session, if present.
    await SecureStore.deleteItemAsync("guest-id");
     // Generate a NEW guest ID for the next guest session.
    // await AuthProvider.logout();
    //  navigation.navigate("Bag", {
    //     screen: "CheckoutOrderSummaryScreen",
    //   });
  } catch (error) {
    console.log(error);
  } finally {
    dispatch(globalLoaderClose());
  }
};
  const handleSelectAddress = async (addressId) => {
  await http.patch(
    "/customer/checkout/address",
    {
      address_id: addressId,
    }
  );

  setSelectedAddressId(addressId);
};

const handleAddAddress = async (payload) => {
  const response = await http.post(
    "/customer/addresses",
    payload
  );

  setSavedAddresses((previous) => [
    ...previous,
    response.data,
  ]);
};

const handleUpdateAddress = async (id, payload) => {
  const response = await http.put(
    `/customer/addresses/${id}`,
    payload
  );

  setSavedAddresses((previous) =>
    previous.map((address) =>
      String(getAddressId(address)) === String(id)
        ? response.data
        : address
    )
  );
};

const handleDeleteAddress = async (id) => {
  await http.delete(`/customer/addresses/${id}`);

  setSavedAddresses((previous) =>
    previous.filter(
      (address) => String(getAddressId(address)) !== String(id)
    )
  );
};

  return (
    <View style={styles.container}>
        {/* <AppLoader
            visible={loading}
            message="Loading products"
            fullScreen
            /> */}

    {/* <SavedAddresses
    addresses={savedAddresses}
    selectedAddressId={selectedAddressId}
    onSelect={handleSelectAddress}
    onAdd={handleAddAddress}
    onUpdate={handleUpdateAddress}
    onDelete={handleDeleteAddress}
    /> */}
    <StatusBar
      backgroundColor={COLORS.background}
      barStyle="dark-content"
    />

    {/* FIXED PROFILE SECTION */}
    <View style={styles.fixedProfile}>
      <View style={styles.profileContainer}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={43} color="#777777" />

          <View style={styles.avatarEditDot}>
            <Ionicons name="checkmark" size={10} color="#FFFFFF" />
          </View>
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{`${session?.user?.first_name} ${session?.user?.last_name}`}</Text>
          <Text style={styles.profileEmail}>{session?.user?.email}</Text>
          <Text style={styles.memberSince}>
            Phone Number {session?.user?.memberSince}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={handleEditProfile}
        >
          <Ionicons name="pencil" size={17} color={COLORS.black} />
        </TouchableOpacity>
      </View>
    </View>

    {/* SCROLLABLE CONTENT */}
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
        {/* MEMBERSHIP CARD */}
        {/* <View style={styles.membershipCard}>
          <View style={styles.membershipHeader}>
            <View style={styles.membershipName}>
              <View style={styles.orangeDot} />
              <Text style={styles.membershipText}>
                {user.membership}
              </Text>
            </View>

            <Text style={styles.membershipTier}>{user.tier}</Text>
          </View>

          <View style={styles.membershipBenefit}>
            <Ionicons
              name="ribbon-outline"
              size={16}
              color={COLORS.orange}
            />
            <Text style={styles.benefitText}>
              Complimentary Tailoring & Priority Courier Active
            </Text>
          </View>
        </View> */}

        {/* STATISTICS
        <View style={styles.statsContainer}>
          <StatCard number="4" label="ACTIVE ORDERS" />
          <StatCard number="12" label="SAVED ITEMS" />
          <StatCard
            number="1.4k"
            suffix="PTS"
            label=" "
            subtitle="$145 CREDIT"
          />
        </View> */}

        {/* LIVE ORDER TRACKER */}
        <View style={styles.trackerSection}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>PRIORITY LIVE TRACKER</Text>
            <TouchableOpacity onPress={handleViewOrders}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.trackerCard}>
            <View style={styles.trackerHeader}>
              <View style={styles.truckIcon}>
                <Ionicons
                  name="car-outline"
                  size={23}
                  color={COLORS.black}
                />
              </View>

              <View style={styles.trackerInfo}>
                <Text style={styles.orderNumber}>Order #AT-88492</Text>
                <Text style={styles.deliveryStatus}>
                  Out for Delivery • Today by 6 PM
                </Text>
              </View>

              <TouchableOpacity
                style={styles.trackButton}
                onPress={handleTrackOrder}
              >
                <Text style={styles.trackButtonText}>Track</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.progressBackground}>
              <View style={styles.progressFill} />
            </View>

            <View style={styles.progressLabels}>
              <Text style={styles.progressLabel}>BESPOKE ATELIER</Text>
              <Text style={styles.progressLabel}>IN TRANSIT</Text>
              <Text style={styles.progressActive}>ARRIVING TODAY</Text>
            </View>
          </View>
        </View>

        {/* ADDRESS AND PAYMENT */}
        <View style={styles.infoCards}>
          <TouchableOpacity
            style={styles.infoCard}
            onPress={() => Alert.alert("Addresses")}
          >
            <View style={styles.infoCardHeader}>
              <Ionicons name="location-outline" size={21} color="#4D5558" />
              <Text style={styles.infoTag}>SELECTED ADDRESS</Text>
            </View>

            <View>
              <Text style={styles.infoTitle}>{session?.address?.city}</Text>
              <Text style={styles.infoSubtitle}>{session?.address?.state}</Text>
            </View>
          </TouchableOpacity>

          {/* <TouchableOpacity
            style={styles.infoCard}
            onPress={() => Alert.alert("Payment Methods")}
          >
            <View style={styles.infoCardHeader}>
              <Ionicons name="card-outline" size={21} color="#4D5558" />
              <Text style={styles.infoTag}>DEFAULT</Text>
            </View>

            <View>
              <Text style={styles.infoTitle}>Apple Pay</Text>
              <Text style={styles.infoSubtitle}>
                Mastercard •• 4242
              </Text>
            </View>
          </TouchableOpacity> */}
        </View>

        {/* ORDERS & BESPOKE */}
        <Section title="ORDERS & BESPOKE">
          <MenuRow
            icon="receipt-outline"
            title="My Address"
            subtitle="Change or update your address"
             onPress={() => navigation.navigate("SavedAddresses")}
          />

          <MenuRow
            icon="resize-outline"
            title="Bespoke Fit & Tailoring"
            subtitle={'Jacket 38R, Waist 27", Inseam 31"'}
          />

          <MenuRow
            icon="return-up-back-outline"
            title="Returns & Pickups"
            subtitle="Complimentary 30-day doorstep exchange"
            last
          />
        </Section>

        {/* PREFERENCES */}
        {/* <Section title="PREFERENCES & VIP CONCIERGE">
          <MenuRow
            icon="headset-outline"
            title="Atelier Stylist Concierge"
            subtitle="Live 24/7 dedicated private advisor"
            accent
            badge
          />

          <MenuRow
            icon="options-outline"
            title="Drop Alerts & Notifications"
            subtitle="SS25 Early runway access active"
          />

          <MenuRow
            icon="globe-outline"
            title="Currency & Language"
            subtitle="USD ($) · English (US)"
            last
          />
        </Section> */}

        {/* SECURITY */}
        {/* <Section title="SECURITY & STANDARDS">
          <MenuRow
            icon="finger-print-outline"
            title="Biometrics & Passkeys"
            subtitle="Face ID enabled • 256-bit vault"
          />

          <MenuRow
            icon="shield-checkmark-outline"
            title="Privacy & Atelier Protocol"
            subtitle="End-to-end encrypted client data"
            last
          />
        </Section> */}

        {/* SIGN OUT */}
        <TouchableOpacity
          style={styles.signOutButton}
          onPress={handleSignOut}
        >
          <Ionicons
            name="log-out-outline"
            size={19}
            color={COLORS.black}
          />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerVersion}>
           ELVERO Version 1.0
          </Text>
        </View>

    </ScrollView>
  </View>
  );
}

const styles = StyleSheet.create({
 container: {
  flex: 1,
  backgroundColor: COLORS.background,
},

fixedProfile: {
  backgroundColor: COLORS.background,
  paddingHorizontal: 16,
  paddingTop: 14,
  paddingBottom: 0,
  zIndex: 10,
},

scrollView: {
  flex: 1,
},

scrollContent: {
  paddingHorizontal: 16,
  paddingTop: 8,
  paddingBottom: 25,
},


  header: {
    height: 65,
    backgroundColor: COLORS.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: 22,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },

  headerTitle: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitleText: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.black,
    lineHeight: 19,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 17,
  },

  headerIcon: {
    position: "relative",
    padding: 3,
  },

  notificationDot: {
    position: "absolute",
    top: 1,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.orange,
  },

  headerAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E6E2DC",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 25,
    marginTop:40
  },

  profileContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
  },

  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E4E2DE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  avatarEditDot: {
    position: "absolute",
    right: 0,
    bottom: 3,
    backgroundColor: "#FF895A",
    width: 17,
    height: 17,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },

  profileInfo: {
    flex: 1,
    marginTop:14
  },

  profileName: {
    fontSize: 19,
    fontWeight: "700",
    color: COLORS.black,
  },

  profileEmail: {
    fontSize: 12,
    color: COLORS.grey,
    marginTop: 2,
  },

  memberSince: {
    fontSize: 9,
    fontWeight: "700",
    color: COLORS.grey,
    letterSpacing: 0.5,
    marginTop: 4,
  },

  editButton: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: "#E9E9EB",
    alignItems: "center",
    justifyContent: "center",
  },

  membershipCard: {
    backgroundColor: "#F0F0F2",
    borderRadius: 30,
    padding: 13,
    marginBottom: 17,
  },

  membershipHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  membershipName: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  orangeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.orange,
  },

  membershipText: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.black,
    letterSpacing: 0.4,
  },

  membershipTier: {
    fontSize: 9,
    fontWeight: "800",
    color: COLORS.orange,
  },

  membershipBenefit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  benefitText: {
    fontSize: 11,
    color: "#414447",
  },

  statsContainer: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 20,
  },

  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 30,
    paddingVertical: 12,
    paddingHorizontal: 11,
    minHeight: 68,
    justifyContent: "center",
  },

  statNumberRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },

  statNumber: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.black,
  },

  statSuffix: {
    fontSize: 9,
    fontWeight: "800",
    color: COLORS.orange,
    marginLeft: 2,
  },

  statLabel: {
    fontSize: 9,
    color: COLORS.grey,
    fontWeight: "700",
    letterSpacing: 0.3,
    marginTop: 1,
  },

  statSubtitle: {
    fontSize: 10,
    color: COLORS.grey,
    marginTop: 2,
  },

  trackerSection: {
    marginBottom: 13,
  },

  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 11,
  },

  sectionTitle: {
    fontSize: 10,
    color: "#85898A",
    fontWeight: "800",
    letterSpacing: 0.6,
    marginBottom: 11,
  },

  viewAll: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.orange,
    marginBottom: 11,
  },

  trackerCard: {
    backgroundColor: COLORS.white,
    borderRadius: 32,
    padding: 13,
    paddingBottom: 12,
  },

  trackerHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },

  truckIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFE1D8",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 9,
  },

  trackerInfo: {
    flex: 1,
  },

  orderNumber: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.black,
  },

  deliveryStatus: {
    fontSize: 11,
    color: COLORS.orange,
    marginTop: 2,
  },

  trackButton: {
    backgroundColor: "#000000",
    paddingHorizontal: 17,
    paddingVertical: 8,
    borderRadius: 20,
  },

  trackButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },

  progressBackground: {
    height: 5,
    backgroundColor: "#E6E6E8",
    borderRadius: 5,
    overflow: "hidden",
  },

  progressFill: {
    width: "75%",
    height: 5,
    backgroundColor: COLORS.orange,
    borderRadius: 5,
  },

  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 7,
  },

  progressLabel: {
    fontSize: 8,
    fontWeight: "700",
    color: "#33383A",
  },

  progressActive: {
    fontSize: 8,
    fontWeight: "800",
    color: COLORS.orange,
  },

  infoCards: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 21,
  },

  infoCard: {
    flex: 1,
    minHeight: 111,
    backgroundColor: COLORS.white,
    borderRadius: 30,
    padding: 13,
    justifyContent: "space-between",
  },

  infoCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  infoTag: {
    fontSize: 9,
    color: COLORS.grey,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  infoTitle: {
    fontSize: 16,
    color: COLORS.black,
    fontWeight: "600",
  },

  infoSubtitle: {
    fontSize: 11,
    color: "#666B6D",
    marginTop: 2,
  },

  section: {
    marginBottom: 19,
  },

  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 32,
    paddingHorizontal: 12,
    paddingVertical: 1,
  },

  menuRow: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
  },

  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEF",
  },

  menuContent: {
    flex: 1,
  },

  menuTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  menuTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.black,
  },

  menuSubtitle: {
    fontSize: 11,
    color: "#55595B",
    marginTop: 3,
  },

  signOutButton: {
    height: 43,
    backgroundColor: "#F0F0F2",
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 1,
  },

  signOutText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.black,
  },

  footer: {
    alignItems: "center",
    marginTop:1,
    marginBottom: 12,
  },

  footerVersion: {
    fontSize: 9,
    fontWeight: "700",
    color: "#85898A",
    letterSpacing: 0.6,
  },

  footerSecurity: {
    fontSize: 9,
    color: "#999B9D",
    letterSpacing: 0.5,
    marginTop: 5,
  },
});
