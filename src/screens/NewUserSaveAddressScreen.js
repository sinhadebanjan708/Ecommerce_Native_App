import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { WebView } from "react-native-webview";
import { useDispatch } from "react-redux";

import { loginUser } from "../redux/actions/authAction";
import { addAddress, createRegisteredCustomer } from "../api/authApi";
import * as actions from "../redux/actions"
/**
 * NewUserSaveAddressScreen
 *
 * Registration flow for a brand-new checkout customer:
 *   1. Pin the delivery location (GPS / drag map / search) -> address fields fill in.
 *   2. Fill name, email, mobile and tap "Add Address & Send OTP"  -> addAddress(...)
 *   3. Enter the OTP sent to the email and tap "Verify OTP & Create Account"
 *      -> createRegisteredCustomer({ email, otp }) -> loginUser(session) -> next screen.
 *
 * Route params: { email }  (passed from CheckoutLoginScreen)
 */

// Where to go once the account has been created and the user is signed in.
const NEXT_ROUTE = { stack: "Bag", screen: "CheckoutOrderSummaryScreen" };

// ------------------------------------------------------------------
// Tokens
// ------------------------------------------------------------------
const C = {
  bg: "#F8F8FA",
  card: "#F1F1F3",
  field: "#F1F1F3",
  white: "#FFFFFF",
  ink: "#161616",
  body: "#5E6265",
  muted: "#85898B",
  line: "#E3E3E6",
  accent: "#A94720",
  accentSoft: "#FFDCD0",
  danger: "#D93025",
  success: "#26965B",
};
const PAD = 16;
const DEFAULT_AVATAR = { uri: "https://i.pravatar.cc/120?img=47" };

const START = { latitude: 22.5726, longitude: 88.3639 };

const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]*$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;

// Must match the values accepted by the backend (delivery_location_type).
const ADDRESS_TYPES = [
  { key: "HOME", label: "Home", icon: "home" },
  { key: "OFFICE", label: "Office", icon: "business" },
  { key: "CONCIERGE", label: "Concierge", icon: "headset" },
];

// Same values as the backend's LOCATION_TYPES: "HOME", "OFFICE", "CONCIERGE"
const LOCATION_TYPES = ADDRESS_TYPES.map((type) => type.key);

// ------------------------------------------------------------------
// Leaflet map (fixed centre pin is drawn by React Native on top of it)
// ------------------------------------------------------------------
const MAP_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; background: #EDEDED; }
    .leaflet-control-attribution { font-size: 9px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    function post(payload) {
      window.ReactNativeWebView.postMessage(JSON.stringify(payload));
    }

    var map = L.map("map", { zoomControl: false, attributionControl: false })
      .setView([${START.latitude}, ${START.longitude}], 15);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);
    L.control.attribution({ position: "topleft", prefix: false }).addTo(map);

    var ignoreUntil = 0;

    map.on("moveend", function () {
      if (Date.now() < ignoreUntil) return;
      var c = map.getCenter();
      post({ type: "centerChanged", latitude: c.lat, longitude: c.lng });
    });

    window.setCenter = function (lat, lng, zoom) {
      ignoreUntil = Date.now() + 900;
      map.setView([lat, lng], zoom || map.getZoom(), { animate: true });
    };

    var el = document.getElementById("map");
    el.addEventListener("touchstart", function () { post({ type: "touchStart" }); }, { passive: true });
    el.addEventListener("touchend", function () { post({ type: "touchEnd" }); }, { passive: true });
    el.addEventListener("touchcancel", function () { post({ type: "touchEnd" }); }, { passive: true });

    post({ type: "mapReady" });
  </script>
</body>
</html>
`;

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------
function parseAddress(place) {
  if (!place) {
    return { street: "", city: "", state: "", pincode: "", subtitle: "", hub: "" };
  }
  const street = [
    ...new Set([place.name, place.street, place.district].filter(Boolean)),
  ].join(", ");
  const city = place.city || place.subregion || "";
  const state = place.region || "";
  const pincode = place.postalCode || "";
  const country = place.country || "";
  const subtitle = [city, state, pincode, country].filter(Boolean).join(", ");
  const hub = place.district || place.subregion || place.city || "";
  return { street, city, state, pincode, subtitle, hub };
}

const sourceTitle = {
  gps: "GPS GEOCODED",
  map: "MAP PIN SET",
  search: "SEARCH RESULT",
};

function accuracyLabel(coords) {
  if (!coords) return "Move the map to place your pin";
  if (coords.source === "gps" && coords.accuracy != null) {
    const metres = Math.round(coords.accuracy);
    return `${coords.accuracy <= 25 ? "High Accuracy" : "Approximate"} (±${metres}m precision)`;
  }
  if (coords.source === "search") return "Matched from your search";
  return "Pin placed manually";
}

const apiMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

// ------------------------------------------------------------------
// Small pieces
// ------------------------------------------------------------------
function Field({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  style,
  inputStyle,
  rightLabel,
  ...inputProps
}) {
  return (
    <View style={[styles.fieldWrap, style]}>
      <View style={styles.fieldLabelRow}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {rightLabel}
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#A5A8AA"
        style={[
          styles.input,
          error && styles.inputError,
          inputProps.editable === false && styles.inputLocked,
          inputStyle,
        ]}
        {...inputProps}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// ------------------------------------------------------------------
// Screen
// ------------------------------------------------------------------
export default function NewUserSaveAddressScreen({
  navigation,
  route,
  onBack,
  onShare,
  avatar = DEFAULT_AVATAR,
  showHeader = true,
  countryCode = "+91",
  expressEligible = true,
  stepLabel = "STEP 2 OF 3 • DISPATCH ROUTING",
}) {
  const dispatch = useDispatch();

  const scrollRef = useRef(null);
  const webRef = useRef(null);
  const coordsRef = useRef(null);
  const geocodeId = useRef(0);
  const searchId = useRef(0);
  const searchFocusedRef = useRef(false);
  const dragDebounce = useRef(null);

  const [mapReady, setMapReady] = useState(false);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const [coords, setCoords] = useState(null);
  const [placeLabel, setPlaceLabel] = useState(null);
  const [locating, setLocating] = useState(false);
  const [geocoding, setGeocoding] = useState(false);

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [recents, setRecents] = useState([]);
  const [searching, setSearching] = useState(false);

  // registration state
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [addressType, setAddressType] = useState("HOME");

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: (route?.params?.email || "").trim().toLowerCase(),
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
  });

  // Once the OTP has been sent the details are locked, so the OTP always
  // matches the address and email that were submitted.
  const locked = otpSent;

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));
  };

  // ---------------- map plumbing ----------------
  const moveMap = useCallback((latitude, longitude) => {
    webRef.current?.injectJavaScript(
      `window.setCenter && window.setCenter(${latitude}, ${longitude}, 17); true;`
    );
  }, []);

  useEffect(() => {
    if (mapReady && coordsRef.current) {
      moveMap(coordsRef.current.latitude, coordsRef.current.longitude);
    }
  }, [mapReady, moveMap]);

  // ---------------- location -> form ----------------
  const applyLocation = useCallback(
    async ({ latitude, longitude, accuracy = null, source, recenter = true }) => {
      const next = { latitude, longitude, accuracy, source };
      coordsRef.current = next;
      setCoords(next);
      setErrors((prev) => (prev.location ? { ...prev, location: "" } : prev));
      if (recenter) moveMap(latitude, longitude);

      const requestId = ++geocodeId.current;
      setGeocoding(true);
      try {
        const results = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (requestId !== geocodeId.current) return;

        const parsed = parseAddress(results?.[0]);
        setForm((prev) => ({
          ...prev,
          street: parsed.street || prev.street,
          city: parsed.city || prev.city,
          state: parsed.state || prev.state,
          pincode: parsed.pincode || prev.pincode,
        }));
        setPlaceLabel({
          id: `${latitude.toFixed(5)},${longitude.toFixed(5)}`,
          title: parsed.street || "Pinned location",
          subtitle: parsed.subtitle,
          hub: parsed.hub,
          latitude,
          longitude,
        });
        if (!searchFocusedRef.current && parsed.street) setQuery(parsed.street);
      } catch (error) {
        if (requestId !== geocodeId.current) return;
        console.warn("Reverse geocoding failed:", error);
        Alert.alert(
          "Address lookup unavailable",
          "Your pin was placed, but we couldn't fetch the address automatically. Please type it in."
        );
      } finally {
        if (requestId === geocodeId.current) setGeocoding(false);
      }
    },
    [moveMap]
  );

  const detectCurrentLocation = useCallback(async () => {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Location permission required",
          "Allow location access to detect your delivery address, or search / drag the map to choose it manually."
        );
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude, longitude, accuracy } = position.coords;
      await applyLocation({ latitude, longitude, accuracy, source: "gps" });
    } catch (error) {
      console.warn("Current location error:", error);
      Alert.alert(
        "Unable to detect location",
        "Check your GPS settings, or search / drag the map to choose your location."
      );
    } finally {
      setLocating(false);
    }
  }, [applyLocation]);

  useEffect(() => {
    detectCurrentLocation();
  }, [detectCurrentLocation]);

  // ---------------- map messages ----------------
  const handleMapMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      switch (data.type) {
        case "mapReady":
          setMapReady(true);
          break;
        case "touchStart":
          setScrollEnabled(false);
          break;
        case "touchEnd":
          setScrollEnabled(true);
          break;
        case "centerChanged":
          clearTimeout(dragDebounce.current);
          dragDebounce.current = setTimeout(() => {
            applyLocation({
              latitude: data.latitude,
              longitude: data.longitude,
              source: "map",
              recenter: false,
            });
          }, 450);
          break;
        default:
          break;
      }
    } catch (error) {
      console.warn("Map message error:", error);
    }
  };

  useEffect(() => () => clearTimeout(dragDebounce.current), []);

  // ---------------- search ----------------
  useEffect(() => {
    const text = query.trim();
    if (text.length < 3 || !searchFocused || locked) {
      setSuggestions([]);
      return undefined;
    }

    const requestId = ++searchId.current;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const matches = (await Location.geocodeAsync(text)).slice(0, 3);
        const items = await Promise.all(
          matches.map(async (match) => {
            let place = null;
            try {
              const reverse = await Location.reverseGeocodeAsync({
                latitude: match.latitude,
                longitude: match.longitude,
              });
              place = reverse?.[0];
            } catch (error) {
              // keep the raw query as the title if reverse lookup fails
            }
            const parsed = parseAddress(place);
            return {
              id: `${match.latitude.toFixed(5)},${match.longitude.toFixed(5)}`,
              title: parsed.street || text,
              subtitle: parsed.subtitle,
              latitude: match.latitude,
              longitude: match.longitude,
            };
          })
        );
        if (requestId === searchId.current) setSuggestions(items);
      } catch (error) {
        if (requestId === searchId.current) setSuggestions([]);
      } finally {
        if (requestId === searchId.current) setSearching(false);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [query, searchFocused, locked]);

  const pickSuggestion = (item) => {
    Keyboard.dismiss();
    searchFocusedRef.current = false;
    setSearchFocused(false);
    setQuery(item.title);
    setRecents((prev) => [item, ...prev.filter((r) => r.id !== item.id)].slice(0, 3));
    applyLocation({
      latitude: item.latitude,
      longitude: item.longitude,
      source: "search",
    });
  };

  const dropdownRows = useMemo(() => {
    const rows = [];
    if (placeLabel) rows.push({ ...placeLabel, selected: true });
    const pool = query.trim().length >= 3 ? suggestions : recents;
    pool.forEach((item) => {
      if (!placeLabel || item.id !== placeLabel.id) {
        rows.push({ ...item, recent: pool === recents });
      }
    });
    return rows;
  }, [placeLabel, suggestions, recents, query]);

  // ---------------- validation ----------------
  const phoneDigits = form.phone.replace(/\D/g, "");
  const phoneValid = PHONE_REGEX.test(phoneDigits);

  const validate = () => {
    const next = {};

    if (!form.first_name.trim()) next.first_name = "First name is required";
    else if (!NAME_REGEX.test(form.first_name.trim()))
      next.first_name = "Enter a valid first name";

    if (!form.last_name.trim()) next.last_name = "Last name is required";
    else if (!NAME_REGEX.test(form.last_name.trim()))
      next.last_name = "Enter a valid last name";

    if (!form.email.trim()) next.email = "Email is required";
    else if (!EMAIL_REGEX.test(form.email.trim()))
      next.email = "Enter a valid email address";

    if (!phoneDigits) next.phone = "Mobile number is required";
    else if (!phoneValid) next.phone = "Enter a valid 10-digit mobile number";

    if (!form.street.trim()) next.street = "Address is required";
    if (!form.city.trim()) next.city = "City is required";
    if (!form.state.trim()) next.state = "State is required";

    if (!form.pincode.trim()) next.pincode = "PIN code is required";
    else if (!PINCODE_REGEX.test(form.pincode.trim()))
      next.pincode = "Enter a valid 6-digit PIN code";

    if (!coords) next.location = "Pin your delivery location on the map";

    if (!LOCATION_TYPES.includes(addressType))
      next.addressType = "Select a delivery location type";

    setErrors(next);

    if (Object.keys(next).length) {
      Alert.alert(
        "Incomplete information",
        "Please correct the highlighted fields before continuing."
      );
      if (next.location) scrollRef.current?.scrollTo({ y: 0, animated: true });
      return false;
    }
    return true;
  };

  // ---------------- STEP 1: add address -> OTP is emailed ----------------
  const handleAddAddress = async () => {
    if (loading || !validate()) return;

    const finalPayload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim().toLowerCase(),
      address: {
        address_line1: form.street.trim(),
        phone: phoneDigits,
        city: form.city.trim(),
        pincode: form.pincode.trim(),
        state: form.state.trim(),
        latitude: coords.latitude,
        longitude: coords.longitude,
        location_accuracy: coords.accuracy,
        delivery_location_type: addressType,
      },
    };

    try {
      setLoading(true);

      const response = await addAddress(finalPayload);

      // AddressModal only reveals the OTP step when success is truthy.
      if (!response?.success) {
        throw new Error(response?.message || "Unable to add address.");
      }

      setField("email", finalPayload.email);
      setOtp("");
      setOtpSent(true);

      Alert.alert(
        "OTP sent",
        response?.message ||
          "A verification code has been sent to your email."
      );

      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 300);
    } catch (error) {
      console.warn("Address submission failed:", error);
      Alert.alert(
        "Couldn't add address",
        apiMessage(error, "Unable to add address. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------------- STEP 2: verify OTP -> create account ----------------
  const handleVerifyOtpAndCreate = async () => {
    if (loading) return;

    if (otp.trim().length !== 6) {
      setErrors((prev) => ({ ...prev, otp: "Enter the 6-digit code" }));
      Alert.alert("Invalid OTP", "Please enter the 6-digit verification code.");
      return;
    }

    try {
      setLoading(true);

      const response = await createRegisteredCustomer({
        email: form.email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      const result = response?.data ?? response;

      const accessToken = result?.accessToken ?? result?.access_token;
      const refreshToken = result?.refreshToken ?? result?.refresh_token;
      const user =
        result?.user ?? result?.userDetails ?? result?.customer ?? {};
      const address = result?.address ?? result?.addresses ?? user?.address ?? {};
      const permissions = result?.permissions ?? user?.permissions ?? [];

      if (!accessToken || !refreshToken) {
        throw new Error("Authentication tokens are missing.");
      }
      const session = { accessToken, refreshToken, user, address, permissions };
      console.log('address for merge__',address)
      // Saves the session and updates the global auth state.
      const response1  = dispatch(actions.mergeCartGuestUser(session,address?.id));
      console.log('error',response1)

      navigation.navigate(NEXT_ROUTE.stack, { screen: NEXT_ROUTE.screen });
    } catch (error) {
      console.warn("Failed to create customer:", error);
      Alert.alert(
        "Account creation failed",
        apiMessage(error, "Invalid or expired OTP. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const editDetails = () => {
    setOtpSent(false);
    setOtp("");
    setErrors({});
  };

  const handleBack = () => {
    if (onBack) onBack();
    else navigation?.goBack?.();
  };

  // ---------------- derived UI state ----------------
  const verified =
    !!coords &&
    !!form.street.trim() &&
    !!form.city.trim() &&
    PINCODE_REGEX.test(form.pincode.trim());

  const ready =
    verified &&
    !!form.state.trim() &&
    !!form.first_name.trim() &&
    !!form.last_name.trim() &&
    EMAIL_REGEX.test(form.email.trim()) &&
    phoneValid;

  const busy = loading || locating;

  const dispatchText = `DISPATCH: ${(form.street.split(",")[0] || "—").trim()}${
    form.city ? `, ${form.city}` : ""
  }`.toUpperCase();

  // ---------------- render ----------------
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      {/* {showHeader ? (
        <View style={styles.header}>
          <Pressable onPress={handleBack} hitSlop={10} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={26} color={C.ink} />
          </Pressable>
          <View style={styles.titleWrap}>
            <Text style={styles.headerTitle}>Checkout{"\n"}Flow</Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable onPress={onShare} hitSlop={10}>
              <Ionicons name="share-social-outline" size={23} color={C.ink} />
            </Pressable>
            <Image source={avatar} style={styles.avatar} />
          </View>
        </View>
      ) : null} */}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={styles.content}
          scrollEnabled={scrollEnabled}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* status chips */}
          <View style={styles.chipsRow}>
            <View style={styles.stepPill}>
              <View style={styles.stepDot} />
              <Text style={styles.stepText}>{stepLabel}</Text>
            </View>
            <View style={styles.sslRow}>
              <Ionicons name="shield-checkmark-outline" size={14} color={C.accent} />
              <Text style={styles.sslText}>SSL Encrypted</Text>
            </View>
          </View>

          {/* map */}
          <View style={[styles.mapCard, !!errors.location && styles.mapCardError]}>
            <WebView
              ref={webRef}
              source={{ html: MAP_HTML }}
              style={styles.map}
              originWhitelist={["*"]}
              javaScriptEnabled
              domStorageEnabled
              nestedScrollEnabled
              scrollEnabled={false}
              onMessage={handleMapMessage}
              onError={(e) => console.warn("Map WebView error:", e.nativeEvent)}
              onHttpError={(e) =>
                console.warn("Map HTTP error:", e.nativeEvent.statusCode)
              }
            />

            {/* fixed centre pin */}
            <View pointerEvents="none" style={styles.pinLayer}>
              <View style={styles.pinStack}>
                <View style={styles.pinHalo}>
                  <View style={styles.pinCircle}>
                    <Ionicons name="bag-handle-outline" size={22} color="#FFFFFF" />
                  </View>
                </View>
                <View style={styles.pinStem} />
              </View>
              <View style={styles.pinLabel}>
                <Text style={styles.pinLabelText}>PINPOINT PRECISION</Text>
              </View>
            </View>

            <Pressable
              style={styles.recenter}
              onPress={detectCurrentLocation}
              disabled={busy || locked}
              hitSlop={6}
            >
              {locating ? (
                <ActivityIndicator size="small" color={C.accent} />
              ) : (
                <Ionicons name="locate-outline" size={16} color={C.accent} />
              )}
              <Text style={styles.recenterText}>Recenter GPS</Text>
            </Pressable>

            <View pointerEvents="none" style={styles.mapInfo}>
              <View style={styles.mapInfoBadge}>
                {geocoding ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="checkmark" size={15} color="#FFFFFF" />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.mapInfoKicker}>
                  {coords ? sourceTitle[coords.source] : "WAITING FOR LOCATION"}
                </Text>
                <Text style={styles.mapInfoText} numberOfLines={1}>
                  {accuracyLabel(coords)}
                </Text>
              </View>
              {!!placeLabel?.hub && (
                <Text style={styles.hubPill} numberOfLines={1}>
                  {placeLabel.hub.toUpperCase()}
                </Text>
              )}
            </View>

            {/* blocks map touches once the OTP has been sent */}
            {locked ? <View style={styles.lockOverlay} /> : null}
          </View>
          {!!errors.location && <Text style={styles.errorText}>{errors.location}</Text>}

          {/* search */}
          <Text style={[styles.eyebrow, { marginTop: 22 }]}>
            SEARCH DELIVERY DESTINATION
          </Text>
          <View style={[styles.searchBox, locked && styles.searchLocked]}>
            <Ionicons name="search" size={20} color={C.body} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              editable={!locked}
              onFocus={() => {
                searchFocusedRef.current = true;
                setSearchFocused(true);
              }}
              onBlur={() => {
                setTimeout(() => {
                  searchFocusedRef.current = false;
                  setSearchFocused(false);
                }, 150);
              }}
              placeholder="Search street, area or landmark"
              placeholderTextColor="#A5A8AA"
              style={styles.searchInput}
              returnKeyType="search"
              autoCorrect={false}
            />
            {searching ? <ActivityIndicator size="small" color={C.muted} /> : null}
          </View>

          {searchFocused && dropdownRows.length > 0 ? (
            <View style={styles.dropdown}>
              {dropdownRows.map((row) => (
                <Pressable
                  key={`${row.selected ? "s" : row.recent ? "r" : "q"}-${row.id}`}
                  style={[styles.dropRow, row.selected && styles.dropRowSelected]}
                  onPress={() => pickSuggestion(row)}
                >
                  <Ionicons
                    name={
                      row.selected
                        ? "location"
                        : row.recent
                        ? "time-outline"
                        : "location-outline"
                    }
                    size={19}
                    color={row.selected ? C.accent : C.body}
                    style={{ marginTop: 3 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dropTitle} numberOfLines={2}>
                      {row.title}
                    </Text>
                    {!!row.subtitle && (
                      <Text style={styles.dropSub} numberOfLines={2}>
                        {row.subtitle}
                      </Text>
                    )}
                  </View>
                  {row.selected ? <Text style={styles.selectedPill}>SELECTED</Text> : null}
                </Pressable>
              ))}
            </View>
          ) : null}

          {/* verified banner */}
          {verified && expressEligible ? (
            <View style={styles.banner}>
              <View style={styles.bannerIcon}>
                <Ionicons name="flash" size={19} color={C.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>Address Verified for Atelier Express</Text>
                <Text style={styles.bannerBody}>
                  Eligible for Same-Day White-Glove Courier & Scheduled 90-Min Delivery Slot.
                </Text>
              </View>
            </View>
          ) : null}

          {/* delivery location type */}
          <Text style={[styles.eyebrow, { marginTop: 22 }]}>
            DELIVERY LOCATION TYPE
          </Text>
          <View style={styles.typeRow}>
            {ADDRESS_TYPES.map((type) => {
              const active = addressType === type.key;
              return (
                <Pressable
                  key={type.key}
                  disabled={locked}
                  onPress={() => setAddressType(type.key)}
                  style={[
                    styles.typeChip,
                    active && styles.typeChipActive,
                    locked && !active && { opacity: 0.5 },
                  ]}
                >
                  <Ionicons
                    name={active ? type.icon : `${type.icon}-outline`}
                    size={16}
                    color={active ? "#FFFFFF" : C.ink}
                  />
                  <Text style={[styles.typeText, active && { color: "#FFFFFF" }]}>
                    {type.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {!!errors.addressType && (
            <Text style={styles.errorText}>{errors.addressType}</Text>
          )}

          {/* personal information */}
          <View style={styles.formCard}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>Personal Information</Text>
              {locked ? (
                <Pressable onPress={editDetails} hitSlop={8} disabled={loading}>
                  <Text style={styles.link}>Edit Details</Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.twoCol}>
              <Field
                style={styles.col}
                label="FIRST NAME"
                value={form.first_name}
                onChangeText={(v) => setField("first_name", v)}
                placeholder="First name"
                error={errors.first_name}
                editable={!locked}
                autoCapitalize="words"
              />
              <Field
                style={styles.col}
                label="LAST NAME"
                value={form.last_name}
                onChangeText={(v) => setField("last_name", v)}
                placeholder="Last name"
                error={errors.last_name}
                editable={!locked}
                autoCapitalize="words"
              />
            </View>

            <Field
              label="EMAIL ADDRESS"
              value={form.email}
              onChangeText={(v) => setField("email", v)}
              placeholder="Enter your email"
              error={errors.email}
              editable={!locked}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <View style={styles.fieldWrap}>
              <View style={styles.fieldLabelRow}>
                <Text style={[styles.fieldLabel, { flex: 1 }]}>
                  MOBILE NUMBER (DELIVERY OTP & LIVE TRACKING)
                </Text>
                <Text style={styles.smsLabel}>SMS{"\n"}ALERTS</Text>
              </View>
              <View
                style={[
                  styles.phoneBox,
                  !!errors.phone && styles.inputError,
                  locked && styles.inputLocked,
                ]}
              >
                <Text style={styles.phonePrefix}>{countryCode}</Text>
                <TextInput
                  value={form.phone}
                  onChangeText={(v) => setField("phone", v.replace(/[^\d\s]/g, ""))}
                  placeholder="10-digit mobile number"
                  placeholderTextColor="#A5A8AA"
                  keyboardType="phone-pad"
                  maxLength={12}
                  editable={!locked}
                  style={styles.phoneInput}
                />
                <Ionicons
                  name={phoneValid ? "checkmark-circle" : "checkmark-circle-outline"}
                  size={21}
                  color={phoneValid ? C.accent : "#C2C4C6"}
                />
              </View>
              {!!errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
            </View>
          </View>

          {/* structured address */}
          <View style={styles.formCard}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>Structured Address</Text>
              {!locked ? (
                <Pressable
                  onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
                  hitSlop={8}
                >
                  <Text style={styles.link}>Edit Map Pin</Text>
                </Pressable>
              ) : null}
            </View>

            <Field
              label="ADDRESS LINE 1"
              value={form.street}
              onChangeText={(v) => setField("street", v)}
              placeholder="House no., building, street"
              error={errors.street}
              editable={!locked}
              autoCapitalize="sentences"
            />

            <View style={styles.twoCol}>
              <Field
                style={styles.col}
                label="CITY"
                value={form.city}
                onChangeText={(v) => setField("city", v)}
                placeholder="City"
                error={errors.city}
                editable={!locked}
              />
              <Field
                style={styles.col}
                label="STATE / REGION"
                value={form.state}
                onChangeText={(v) => setField("state", v)}
                placeholder="State"
                error={errors.state}
                editable={!locked}
              />
            </View>

            <Field
              label="POSTAL / ZIP CODE"
              value={form.pincode}
              onChangeText={(v) => setField("pincode", v.replace(/\D/g, ""))}
              placeholder="6-digit PIN"
              keyboardType="number-pad"
              maxLength={6}
              error={errors.pincode}
              editable={!locked}
            />
          </View>

          {/* OTP verification (appears after the address has been added) */}
          {otpSent ? (
            <View style={[styles.formCard, styles.otpCard]}>
              <View style={[styles.cardHead, { justifyContent: "flex-start", gap: 10 }]}>
                <Ionicons name="mail-open-outline" size={20} color={C.accent} />
                <Text style={styles.cardTitle}>Verify your email</Text>
              </View>

              <Text style={styles.otpHelp}>
                Enter the 6-digit code sent to{" "}
                <Text style={styles.otpEmail}>{form.email}</Text> to create your
                account and save this address.
              </Text>

              <TextInput
                value={otp}
                onChangeText={(v) => {
                  setOtp(v.replace(/[^0-9]/g, ""));
                  setErrors((prev) => (prev.otp ? { ...prev, otp: "" } : prev));
                }}
                placeholder="• • • • • •"
                placeholderTextColor="#B0B0B0"
                keyboardType="number-pad"
                maxLength={6}
                style={[styles.otpInput, !!errors.otp && styles.inputError]}
              />
              {!!errors.otp && <Text style={styles.errorText}>{errors.otp}</Text>}

              <Pressable
                onPress={handleAddAddress}
                disabled={loading}
                hitSlop={10}
                style={styles.resend}
              >
                <Text style={styles.link}>Resend code</Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>

        {/* footer */}
        <View style={styles.footer}>
          <View style={styles.footerMeta}>
            <Text style={styles.footerLeft} numberOfLines={1}>
              {dispatchText}
            </Text>
            <Text style={[styles.footerRight, !ready && { color: C.muted }]}>
              {otpSent
                ? "OTP SENT"
                : ready
                ? "READY TO REGISTER"
                : "COMPLETE DETAILS"}
            </Text>
          </View>

          <Pressable
            onPress={otpSent ? handleVerifyOtpAndCreate : handleAddAddress}
            disabled={busy}
            style={({ pressed }) => [
              styles.cta,
              busy && { opacity: 0.6 },
              pressed && { opacity: 0.88 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.ctaText}>
                  {otpSent ? "Verify OTP & Create Account" : "Add Address & Send OTP"}
                </Text>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ------------------------------------------------------------------
// Styles
// ------------------------------------------------------------------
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

  content: { paddingHorizontal: PAD, paddingTop: 10, paddingBottom: 28 },

  // chips
  chipsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  stepPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.accentSoft,
    borderRadius: 12,
    paddingHorizontal: 10,
    height: 24,
  },
  stepDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.accent },
  stepText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.6, color: "#4A2217" },
  sslRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  sslText: { fontSize: 12, fontWeight: "500", color: C.body },

  // map
  mapCard: {
    height: 224,
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#EDEDED",
  },
  mapCardError: { borderWidth: 1.5, borderColor: C.danger },
  map: { flex: 1, backgroundColor: "#EDEDED" },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  pinLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  pinStack: { alignItems: "center", marginBottom: 28 },
  pinHalo: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "rgba(169,71,32,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  pinCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#0A0A0A",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    ...softShadow,
  },
  pinStem: {
    width: 3,
    height: 10,
    backgroundColor: "#0A0A0A",
    borderRadius: 2,
    marginTop: -2,
  },
  pinLabel: {
    position: "absolute",
    top: "50%",
    marginTop: 4,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  pinLabelText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.9, color: C.ink },
  recenter: {
    position: "absolute",
    top: 12,
    right: 12,
    height: 34,
    borderRadius: 17,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.96)",
    ...softShadow,
  },
  recenterText: { fontSize: 12, fontWeight: "600", color: C.ink },
  mapInfo: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "rgba(255,255,255,0.94)",
  },
  mapInfoBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: C.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  mapInfoKicker: { fontSize: 9, fontWeight: "800", letterSpacing: 0.7, color: C.ink },
  mapInfoText: { fontSize: 12, color: C.body, marginTop: 1 },
  hubPill: {
    maxWidth: 110,
    backgroundColor: "#E7E7EA",
    overflow: "hidden",
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    color: "#2A2A2A",
  },

  // search
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
    color: "#55595B",
    marginBottom: 8,
  },
  searchBox: {
    height: 46,
    backgroundColor: C.field,
    borderRadius: 8,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchLocked: { opacity: 0.6 },
  searchInput: { flex: 1, fontSize: 16, color: C.ink, paddingVertical: 0 },
  dropdown: {
    marginTop: 6,
    backgroundColor: C.white,
    borderRadius: 8,
    overflow: "hidden",
    ...softShadow,
  },
  dropRow: { flexDirection: "row", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  dropRowSelected: { backgroundColor: C.field },
  dropTitle: { fontSize: 16, lineHeight: 21, fontWeight: "500", color: C.ink },
  dropSub: { fontSize: 13, lineHeight: 18, color: C.body, marginTop: 2 },
  selectedPill: {
    alignSelf: "flex-start",
    backgroundColor: C.accentSoft,
    color: "#4A2217",
    overflow: "hidden",
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 3,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
    marginTop: 4,
  },

  // banner
  banner: {
    marginTop: 16,
    backgroundColor: "#E9E9EC",
    borderRadius: 8,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  bannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerTitle: { fontSize: 16, fontWeight: "600", color: C.ink, letterSpacing: -0.2 },
  bannerBody: { fontSize: 13, lineHeight: 18, color: C.body, marginTop: 3 },

  // delivery location type
  typeRow: { flexDirection: "row", gap: 8 },
  typeChip: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#EAEAEC",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  typeChipActive: { backgroundColor: "#050505" },
  typeText: { fontSize: 13, fontWeight: "600", color: C.ink },

  // cards + fields
  formCard: {
    marginTop: 20,
    backgroundColor: C.white,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 6,
    ...softShadow,
  },
  cardHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  cardTitle: { fontSize: 18, fontWeight: "600", color: C.ink, letterSpacing: -0.2 },
  link: { fontSize: 12, fontWeight: "700", color: C.accent },

  fieldWrap: { marginBottom: 18 },
  fieldLabelRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  fieldLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.7, color: "#55595B" },
  input: {
    height: 42,
    backgroundColor: C.field,
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 15,
    color: C.ink,
  },
  inputLocked: { opacity: 0.65 },
  inputError: { borderWidth: 1, borderColor: C.danger },
  errorText: { color: C.danger, fontSize: 11, marginTop: 5 },
  twoCol: { flexDirection: "row", gap: 8 },
  col: { flex: 1, minWidth: 0 },

  smsLabel: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
    color: C.accent,
    textAlign: "right",
    marginLeft: 10,
  },
  phoneBox: {
    height: 42,
    backgroundColor: C.field,
    borderRadius: 6,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  phonePrefix: { fontSize: 15, color: C.ink, fontWeight: "500" },
  phoneInput: { flex: 1, fontSize: 15, color: C.ink, paddingVertical: 0 },

  // otp
  otpCard: { paddingBottom: 16 },
  otpHelp: { fontSize: 12, lineHeight: 18, color: C.body, marginBottom: 14 },
  otpEmail: { color: C.ink, fontWeight: "700" },
  otpInput: {
    height: 56,
    backgroundColor: C.field,
    borderRadius: 10,
    textAlign: "center",
    fontSize: 22,
    letterSpacing: 10,
    color: C.ink,
    fontWeight: "700",
  },
  resend: { alignSelf: "center", marginTop: 14 },

  // footer
  footer: {
    backgroundColor: C.white,
    paddingHorizontal: PAD,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 4 : 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.07,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: -4 },
      },
      android: { elevation: 12 },
    }),
  },
  footerMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 9,
    gap: 12,
  },
  footerLeft: {
    flex: 1,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: "#55595B",
  },
  footerRight: { fontSize: 10, fontWeight: "800", letterSpacing: 0.6, color: C.accent },
  cta: {
    height: 54,
    borderRadius: 27,
    backgroundColor: "#000000",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  ctaText: { fontSize: 16, color: "#FFFFFF", fontWeight: "600", letterSpacing: -0.2 },
});
