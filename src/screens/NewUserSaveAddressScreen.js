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
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { WebView } from "react-native-webview";

/**
 * AddAddressScreen
 *
 * Props
 * - onSave(payload): async. Called with the address payload (see buildPayload). Throw to show an error.
 * - onBack(), onShare(), avatar: header actions (set showHeader={false} if your navigator renders a header)
 * - countryCode: prefix shown before the mobile number (default "+91")
 * - initialRecipient / initialPhone: prefill the contact card
 * - expressEligible: controls the "Address Verified" banner (wire this to your serviceability API)
 * - stepLabel: text for the pill at the top
 */

// ------------------------------------------------------------------
// Tokens (measured from the reference, 1pt = 1px on a 390pt frame)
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
};
const PAD = 16;
const DEFAULT_AVATAR = { uri: "https://i.pravatar.cc/120?img=47" };

// Same starting point as the registration modal (Kolkata) until GPS resolves.
const START = { latitude: 22.5726, longitude: 88.3639 };

const ADDRESS_TYPES = [
  { key: "HOME", label: "Home", icon: "home" },
  { key: "OFFICE", label: "Office", icon: "business" },
  { key: "CONCIERGE", label: "Concierge", icon: "headset" },
];

const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]*$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;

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

    // Moves we trigger from React Native must not be reported back as user drags.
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
/** Turns an expo-location reverse-geocode result into the fields this form needs. */
function parseAddress(place) {
  if (!place) {
    return { street: "", city: "", state: "", pincode: "", country: "", subtitle: "", hub: "" };
  }
  // expo-location exposes `district` (there is no `subLocality`).
  const street = [...new Set([place.name, place.street, place.district].filter(Boolean))].join(", ");
  const city = place.city || place.subregion || "";
  const state = place.region || "";
  const pincode = place.postalCode || "";
  const country = place.country || "";
  const subtitle = [city, state, pincode, country].filter(Boolean).join(", ");
  const hub = place.district || place.subregion || place.city || "";
  return { street, city, state, pincode, country, subtitle, hub };
}

const sourceTitle = { gps: "GPS GEOCODED", map: "MAP PIN SET", search: "SEARCH RESULT" };

function accuracyLabel(coords) {
  if (!coords) return "Move the map to place your pin";
  if (coords.source === "gps" && coords.accuracy != null) {
    const metres = Math.round(coords.accuracy);
    return `${coords.accuracy <= 25 ? "High Accuracy" : "Approximate"} (±${metres}m precision)`;
  }
  if (coords.source === "search") return "Matched from your search";
  return "Pin placed manually";
}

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
        style={[styles.input, error && styles.inputError, inputStyle]}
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
  onSave,
  onBack,
  onShare,
  avatar = DEFAULT_AVATAR,
  showHeader = true,
  countryCode = "+91",
  initialRecipient = "",
  initialPhone = "",
  expressEligible = true,
  navigation,
  stepLabel = "STEP 2 OF 3 • DISPATCH ROUTING",
}) {
  const scrollRef = useRef(null);
  const webRef = useRef(null);
  const coordsRef = useRef(null);
  const geocodeId = useRef(0);
  const searchId = useRef(0);
  const searchFocusedRef = useRef(false);

  const [mapReady, setMapReady] = useState(false);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  const [coords, setCoords] = useState(null); // { latitude, longitude, accuracy, source }
  const [placeLabel, setPlaceLabel] = useState(null); // { id, title, subtitle, hub }
  const [locating, setLocating] = useState(false);
  const [geocoding, setGeocoding] = useState(false);

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [recents, setRecents] = useState([]);
  const [searching, setSearching] = useState(false);

  const [addressType, setAddressType] = useState("HOME");
  const [eco, setEco] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    street: "",
    unit: "",
    city: "",
    state: "",
    pincode: "",
    country: "",
    recipient: initialRecipient,
    phone: initialPhone,
    instructions: "",
  });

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

  // If the first GPS fix arrives before Leaflet has loaded, centre the map once it is ready.
  useEffect(() => {
    if (mapReady && coordsRef.current) {
      moveMap(coordsRef.current.latitude, coordsRef.current.longitude);
    }
  }, [mapReady, moveMap]);

  // ---------------- location -> form ----------------
  /**
   * Single entry point for every way a location can change (GPS, dragging the map, picking a search result).
   * Stores the coordinates, then reverse-geocodes them with expo-location to fill the address fields.
   */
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
        if (requestId !== geocodeId.current) return; // a newer request superseded this one

        const parsed = parseAddress(results?.[0]);
        setForm((prev) => ({
          ...prev,
          street: parsed.street || prev.street,
          city: parsed.city || prev.city,
          state: parsed.state || prev.state,
          pincode: parsed.pincode || prev.pincode,
          country: parsed.country || prev.country,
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

  const useCurrentLocation = useCallback(async () => {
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

  // Detect the current position when the screen opens.
  useEffect(() => {
    useCurrentLocation();
  }, [useCurrentLocation]);

  // ---------------- map messages ----------------
  const dragDebounce = useRef(null);

  const handleMapMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      switch (data.type) {
        case "mapReady":
          setMapReady(true);
          break;
        case "touchStart":
          setScrollEnabled(false); // let the map pan instead of the page scrolling
          break;
        case "touchEnd":
          setScrollEnabled(true);
          break;
        case "centerChanged":
          // Debounce so we reverse-geocode once the map settles, not on every frame.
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

  // ---------------- search (expo-location geocoding) ----------------
  useEffect(() => {
    const text = query.trim();
    if (text.length < 3 || !searchFocused) {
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
              // keep the raw query as a title if reverse lookup fails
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
  }, [query, searchFocused]);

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

  // ---------------- validation + save ----------------
  const phoneDigits = form.phone.replace(/\D/g, "");
  const phoneValid = PHONE_REGEX.test(phoneDigits);

  const validate = () => {
    const next = {};
    if (!coords) next.location = "Pin your delivery location on the map";
    if (!form.street.trim()) next.street = "Street address is required";
    if (!form.city.trim()) next.city = "City is required";
    if (!form.state.trim()) next.state = "State is required";
    if (!form.country.trim()) next.country = "Country is required";
    if (!form.pincode.trim()) next.pincode = "PIN code is required";
    else if (!PINCODE_REGEX.test(form.pincode.trim())) next.pincode = "Enter a valid 6-digit PIN";
    if (!phoneDigits) next.phone = "Mobile number is required";
    else if (!phoneValid) next.phone = "Enter a valid 10-digit mobile number";

    setErrors(next);
    if (Object.keys(next).length) {
      Alert.alert("Incomplete information", "Please correct the highlighted fields before continuing.");
      if (next.location) scrollRef.current?.scrollTo({ y: 0, animated: true });
      return false;
    }
    return true;
  };

  const buildPayload = () => ({
    address_type: addressType,
    recipient_name: form.recipient.trim(),
    phone: phoneDigits,
    address_line1: form.street.trim(),
    address_line2: form.unit.trim() || null,
    city: form.city.trim(),
    state: form.state.trim(),
    pincode: form.pincode.trim(),
    country: form.country.trim(),
    latitude: coords.latitude,
    longitude: coords.longitude,
    location_accuracy: coords.accuracy,
    delivery_instructions: form.instructions.trim() || null,
    eco_packaging: eco,
  });

  const handleSave = async () => {
    if (saving || !validate()) return;
    try {
      setSaving(true);
      await onSave?.(buildPayload());
       navigation.navigate("Bag", { screen: "CheckoutReviewScreen" })
    } catch (error) {
      console.warn("Saving address failed:", error);
      Alert.alert("Couldn't save address", error?.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // ---------------- derived UI state ----------------
  const verified =
    !!coords && !!form.street.trim() && !!form.city.trim() && PINCODE_REGEX.test(form.pincode.trim());

  const ready = verified && !!form.state.trim() && !!form.recipient.trim() && phoneValid;

  const dispatchText = `DISPATCH: ${(form.street.split(",")[0] || "—").trim()}${
    form.city ? `, ${form.city}` : ""
  }`.toUpperCase();

  // ---------------- render ----------------
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      {showHeader ? (
        <View style={styles.header}>
          <Pressable onPress={onBack} hitSlop={10} style={styles.backBtn}>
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
      ) : null}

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
              onHttpError={(e) => console.warn("Map HTTP error:", e.nativeEvent.statusCode)}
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
              onPress={useCurrentLocation}
              disabled={locating}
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
          </View>
          {!!errors.location && <Text style={styles.errorText}>{errors.location}</Text>}

          {/* search */}
          <Text style={[styles.eyebrow, { marginTop: 22 }]}>SEARCH DELIVERY DESTINATION</Text>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={20} color={C.body} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onFocus={() => {
                searchFocusedRef.current = true;
                setSearchFocused(true);
              }}
              onBlur={() => {
                // delay so a tap on a suggestion still registers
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
                    name={row.selected ? "location" : row.recent ? "time-outline" : "location-outline"}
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

          {/* location type */}
          <Text style={[styles.eyebrow, { marginTop: 22 }]}>DELIVERY LOCATION TYPE</Text>
          <View style={styles.typeRow}>
            {ADDRESS_TYPES.map((type) => {
              const active = addressType === type.key;
              return (
                <Pressable
                  key={type.key}
                  onPress={() => setAddressType(type.key)}
                  style={[styles.typeChip, active && styles.typeChipActive]}
                >
                  <Ionicons name={active ? type.icon : `${type.icon}-outline`} size={16} color={active ? "#FFFFFF" : C.ink} />
                  <Text style={[styles.typeText, active && { color: "#FFFFFF" }]}>{type.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* structured address */}
          <View style={styles.formCard}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>Structured Address</Text>
              <Pressable onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} hitSlop={8}>
                <Text style={styles.link}>Edit Map Pin</Text>
              </Pressable>
            </View>

            <Field
              label="STREET ADDRESS & BUILDING"
              value={form.street}
              onChangeText={(v) => setField("street", v)}
              placeholder="House no., building, street"
              error={errors.street}
              autoCapitalize="sentences"
            />
            <Field
              label="APARTMENT, SUITE, UNIT, OR FLOOR"
              value={form.unit}
              onChangeText={(v) => setField("unit", v)}
              placeholder="Apt 4B (Penthouse Level)"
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
              />
              <Field
                style={styles.col}
                label="STATE / REGION"
                value={form.state}
                onChangeText={(v) => setField("state", v)}
                placeholder="State"
                error={errors.state}
              />
            </View>

            <View style={styles.twoCol}>
              <Field
                style={styles.col}
                label="POSTAL / ZIP CODE"
                value={form.pincode}
                onChangeText={(v) => setField("pincode", v.replace(/\D/g, ""))}
                placeholder="6-digit PIN"
                keyboardType="number-pad"
                maxLength={6}
                error={errors.pincode}
              />
              <Field
                style={styles.col}
                label="COUNTRY"
                value={form.country}
                onChangeText={(v) => setField("country", v)}
                placeholder="Country"
                error={errors.country}
              />
            </View>
                       <View style={styles.fieldWrap}>
              <View style={styles.fieldLabelRow}>
                <Text style={[styles.fieldLabel, { flex: 1 }]}>MOBILE NUMBER (DELIVERY OTP & LIVE TRACKING)</Text>
                <Text style={styles.smsLabel}>SMS{"\n"}ALERTS</Text>
              </View>
              <View style={[styles.phoneBox, !!errors.phone && styles.inputError]}>
                <Text style={styles.phonePrefix}>{countryCode}</Text>
                <TextInput
                  value={form.phone}
                  onChangeText={(v) => setField("phone", v.replace(/[^\d\s]/g, ""))}
                  placeholder="10-digit mobile number"
                  placeholderTextColor="#A5A8AA"
                  keyboardType="phone-pad"
                  maxLength={12}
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

          {/* contact */}
          {/* <View style={styles.formCard}>
            <View style={[styles.cardHead, { justifyContent: "flex-start", gap: 10 }]}>
              <Ionicons name="id-card-outline" size={20} color={C.accent} />
              <Text style={styles.cardTitle}>Courier Hand-off Contact</Text>
            </View>

            <Field
              label="RECIPIENT FULL NAME"
              value={form.recipient}
              onChangeText={(v) => setField("recipient", v)}
              placeholder="Full name"
              error={errors.recipient}
              autoCapitalize="words"
            />

 

            <Field
              label="ATELIER SIGNATURE DELIVERY INSTRUCTIONS"
              value={form.instructions}
              onChangeText={(v) => setField("instructions", v)}
              placeholder="Gate code, floor, who to hand over to…"
              multiline
              textAlignVertical="top"
              inputStyle={styles.textarea}
              autoCapitalize="sentences"
            />

            <View style={styles.ecoRow}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.ecoTitle}>Recyclable Atelier Wardrobe Box</Text>
                <Text style={styles.ecoSub}>Signature wooden hanger included</Text>
              </View>
              <Switch
                value={eco}
                onValueChange={setEco}
                trackColor={{ false: "#D4D4D8", true: "#050505" }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#D4D4D8"
              />
            </View>
          </View> */}
        </ScrollView>

        {/* footer */}
        <View style={styles.footer}>
          <View style={styles.footerMeta}>
            <Text style={styles.footerLeft} numberOfLines={1}>
              {dispatchText}
            </Text>
            <Text style={[styles.footerRight, !ready && { color: C.muted }]}>
              {ready ? "READY FOR CHECKOUT" : "COMPLETE DETAILS"}
            </Text>
          </View>
          <Pressable
            onPress={handleSave}
            disabled={saving || locating}
            style={({ pressed }) => [
              styles.cta,
              (saving || locating) && { opacity: 0.6 },
              pressed && { opacity: 0.88 },
            ]}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.ctaText}>Save Address & Continue</Text>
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
  headerTitle: { width: 96, fontSize: 18, lineHeight: 22, fontWeight: "600", color: C.ink, letterSpacing: -0.2 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.card },

  content: { paddingHorizontal: PAD, paddingTop: 10, paddingBottom: 28 },

  // chips
  chipsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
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
  pinLayer: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
  // stem tip sits exactly on the map centre; the label hangs below it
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
  pinStem: { width: 3, height: 10, backgroundColor: "#0A0A0A", borderRadius: 2, marginTop: -2 },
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
  eyebrow: { fontSize: 10, fontWeight: "700", letterSpacing: 0.8, color: "#55595B", marginBottom: 8 },
  searchBox: {
    height: 46,
    backgroundColor: C.field,
    borderRadius: 8,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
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

  // type chips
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
  cardHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  cardTitle: { fontSize: 18, fontWeight: "600", color: C.ink, letterSpacing: -0.2 },
  link: { fontSize: 12, fontWeight: "700", color: C.accent },

  fieldWrap: { marginBottom: 18 },
  fieldLabelRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 8 },
  fieldLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.7, color: "#55595B" },
  input: {
    height: 42,
    backgroundColor: C.field,
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 15,
    color: C.ink,
  },
  inputError: { borderWidth: 1, borderColor: C.danger },
  errorText: { color: C.danger, fontSize: 11, marginTop: 5 },
  twoCol: { flexDirection: "row", gap: 4 },
  col: { flex: 1, minWidth: 0 },
  textarea: { height: 66, paddingTop: 10, lineHeight: 20 },

  smsLabel: { fontSize: 9, fontWeight: "800", letterSpacing: 0.6, color: C.accent, textAlign: "right", marginLeft: 10 },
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

  ecoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 2,
    paddingBottom: 12,
  },
  ecoTitle: { fontSize: 12, fontWeight: "600", color: C.ink },
  ecoSub: { fontSize: 10, color: C.body, marginTop: 2 },

  // footer
  footer: {
    backgroundColor: C.white,
    paddingHorizontal: PAD,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 4 : 12,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: -4 } },
      android: { elevation: 12 },
    }),
  },
  footerMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 9, gap: 12 },
  footerLeft: { flex: 1, fontSize: 10, fontWeight: "700", letterSpacing: 0.6, color: "#55595B" },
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
  ctaText: { fontSize: 17, color: "#FFFFFF", fontWeight: "600", letterSpacing: -0.2 },
});
