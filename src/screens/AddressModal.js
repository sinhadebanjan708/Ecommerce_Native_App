
import React, { useEffect, useRef, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { loginUser } from "../redux/actions/authAction";
import * as Location from "expo-location";
import { WebView } from "react-native-webview";
import { addAddress , createRegisteredCustomer } from "../api/authApi";

import { Ionicons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";

const INITIAL_REGION = {
  latitude: 22.5726,
  longitude: 88.3639,
  latitudeDelta: 0.025,
  longitudeDelta: 0.025,
};

const INITIAL_FORM = {
  first_name: "",
  last_name: "",
  address1: "",
  phone: "",
  email: "",
  city: "",
  pincode: "",
  otp:"",
  state: "",
  latitude: null,
  longitude: null,
  location_accuracy: null,
};


const OSM_MAP_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport"
    content="width=device-width, initial-scale=1.0, maximum-scale=1.0">

  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  />

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

  <style>
    html, body, #map {
      height: 100%;
      width: 100%;
      margin: 0;
      padding: 0;
    }

    .leaflet-container {
      font-family: Arial, sans-serif;
    }
  </style>
</head>

<body>
  <div id="map"></div>

  <script>
    const map = L.map("map", {
      zoomControl: true
    }).setView([22.5726, 88.3639], 13);

    L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
      }
    ).addTo(map);

    let marker = null;

    function selectLocation(lat, lng) {
      if (marker) {
        marker.setLatLng([lat, lng]);
      } else {
        marker = L.marker([lat, lng], {
          draggable: true
        }).addTo(map);

        marker.on("dragend", function () {
          const position = marker.getLatLng();
          sendLocation(position.lat, position.lng);
        });
      }

      map.setView([lat, lng], 16);
      sendLocation(lat, lng);
    }

    function sendLocation(lat, lng) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({
          type: "locationSelected",
          latitude: lat,
          longitude: lng
        })
      );
    }

    map.on("click", function (event) {
      selectLocation(
        event.latlng.lat,
        event.latlng.lng
      );
    });

    window.setSelectedLocation = function(lat, lng) {
      if (marker) {
        marker.setLatLng([lat, lng]);
      } else {
        marker = L.marker([lat, lng], {
          draggable: true
        }).addTo(map);

        marker.on("dragend", function() {
          const position = marker.getLatLng();
          sendLocation(position.lat, position.lng);
        });
      }

      map.setView([lat, lng], 16);
    };

    window.ReactNativeWebView.postMessage(
      JSON.stringify({ type: "mapReady" })
    );
  </script>
</body>
</html>
`;


export default function AddressModal({
  email = "",
  addressModalVisible,
  setAddressModalVisible,
  submitAddress,
  addressLoading = false,
}) {
 const dispatch =useDispatch()
 const mapRef = useRef(null);
 const [mapReady, setMapReady] = useState(false);
 const [captureAddressResponse, setCaptureAddressResponse] = useState(false)
 const [loading, setLoading] = useState(false);
 const [formData, setFormData] = useState({
    ...INITIAL_FORM,
    email,
  });

  useEffect(() => {
  if (
    mapReady &&
    formData.latitude !== null &&
    formData.longitude !== null
  ) {
    const latitude = Number(formData.latitude);
    const longitude = Number(formData.longitude);

    mapRef.current?.injectJavaScript(`
      window.setSelectedLocation(
        ${latitude},
        ${longitude}
      );
      true;
    `);
  }
}, [
  mapReady,
  formData.latitude,
  formData.longitude,
]);

  const [mapRegion, setMapRegion] = useState(INITIAL_REGION);

  const [locationLoading, setLocationLoading] = useState(false);

  const [locationPermissionGranted, setLocationPermissionGranted] =
    useState(false);

  const [errors, setErrors] = useState({});

  // Update email if the parent passes a new email.
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      email: email || prev.email,
    }));
  }, [email]);

  // Automatically capture location when modal opens.
  useEffect(() => {
    if (addressModalVisible) {
      getCurrentLocation();
    }
  }, [addressModalVisible]);

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  // Reverse geocode selected map coordinates.
  const reverseGeocodeLocation = async (
    latitude,
    longitude,
    accuracy = null
  ) => {
    try {
      const results = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (results && results.length > 0) {
        const place = results[0];

        const addressParts = [
          place.name,
          place.street,
          place.subLocality,
        ].filter(Boolean);

        const uniqueAddressParts = [
          ...new Set(addressParts),
        ];

        setFormData((prev) => ({
          ...prev,
          latitude,
          longitude,
          location_accuracy: accuracy,
          address1:
            uniqueAddressParts.join(", ") || prev.address1,
          city:
            place.city ||
            place.subAdministrativeArea ||
            prev.city,
          state: place.region || prev.state,
          pincode: place.postalCode || prev.pincode,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          latitude,
          longitude,
          location_accuracy: accuracy,
        }));
      }
    } catch (error) {
      console.warn("Reverse geocoding failed:", error);

      setFormData((prev) => ({
        ...prev,
        latitude,
        longitude,
        location_accuracy: accuracy,
      }));

      Alert.alert(
        "Address lookup unavailable",
        "Your map location was selected, but we could not automatically fetch the address. Please enter it manually."
      );
    }
  };
const handleMapMessage = async (event) => {
  try {
    const data = JSON.parse(event.nativeEvent.data);

    if (data.type === "mapReady") {
      setMapReady(true);
      return;
    }

    if (data.type === "locationSelected") {
      await handleMapLocationSelect({
        latitude: data.latitude,
        longitude: data.longitude,
      });
    }
  } catch (error) {
    console.warn("Map message error:", error);
  }
};
  // Move map and update selected coordinates.
  const handleMapLocationSelect = async (coordinate) => {
    const { latitude, longitude } = coordinate;

    setMapRegion((prev) => ({
      ...prev,
      latitude,
      longitude,
    }));

    await reverseGeocodeLocation(latitude, longitude);
  };

  // Detect current GPS location.
  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setLocationPermissionGranted(false);

        Alert.alert(
          "Location permission required",
          "Please allow location access to automatically detect your delivery address. You can also select a location manually on the map."
        );

        return;
      }

      setLocationPermissionGranted(true);

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const {
        latitude,
        longitude,
        accuracy,
      } = position.coords;

      const newRegion = {
        latitude,
        longitude,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      };

      setMapRegion(newRegion);

    //   mapRef.current?.animateToRegion(newRegion, 700);

      await reverseGeocodeLocation(
        latitude,
        longitude,
        accuracy
      );
    } catch (error) {
      console.warn("Current location error:", error);

      Alert.alert(
        "Unable to detect location",
        "Please check your GPS settings or select your location manually on the map."
      );
    } finally {
      setLocationLoading(false);
    }
  };

  // Validate registration address.
  const validateForm = () => {
    const newErrors = {};

    const nameRegex = /^[A-Za-z][A-Za-z\s'-]*$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
    const pincodeRegex = /^\d{6}$/;

    if (!formData.first_name.trim()) {
      newErrors.first_name = "First name is required";
    } else if (!nameRegex.test(formData.first_name.trim())) {
      newErrors.first_name = "Enter a valid first name";
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = "Last name is required";
    } else if (!nameRegex.test(formData.last_name.trim())) {
      newErrors.last_name = "Enter a valid last name";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!phoneRegex.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid Indian mobile number";
    }

    if (!formData.address1.trim()) {
      newErrors.address1 = "Address is required";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!formData.state.trim()) {
      newErrors.state = "State is required";
    }

    if (!formData.pincode.trim()) {
      newErrors.pincode = "PIN code is required";
    } else if (!pincodeRegex.test(formData.pincode.trim())) {
      newErrors.pincode = "Enter a valid 6-digit PIN code";
    }

    if (
      formData.latitude === null ||
      formData.longitude === null
    ) {
      newErrors.location =
        "Please select your delivery location on the map";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      Alert.alert(
        "Incomplete information",
        "Please correct the highlighted fields before continuing."
      );

      return false;
    }

    return true;
  };

  // Submit address and registration information.
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    // if (typeof submitAddress !== "function") {
    //   Alert.alert(
    //     "Something went wrong",
    //     "Registration callback is not configured."
    //   );
    //   return;
    // }

    const payload = {
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      address_line1: formData.address1.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim().toLowerCase(),
      city: formData.city.trim(),
      pincode: formData.pincode.trim(),
      state: formData.state.trim(),
      latitude: formData.latitude,
      longitude: formData.longitude,
      location_accuracy: formData.location_accuracy,
    };

    let finalPayload = {
      "first_name": formData.first_name.trim(),
      "last_name": formData.last_name.trim(),
      "email": formData.email.trim().toLowerCase(),
      address:{
            "address_line1": formData.address1.trim(),
            "phone": formData.phone.trim(),
            "city": formData.city.trim(),
            "pincode": formData.pincode.trim(),
            "state": formData.state.trim(),
            "latitude": formData.latitude,
            "longitude": formData.longitude,
            "location_accuracy": formData.location_accuracy,
      }
    }

    try {
        // Add address API CALL
    //   const dataAddress = await addAddress(payload);
       setLoading(true)
        let obj = {email:payload.email, otp :formData.otp}
        let response =  await addAddress(finalPayload)
        console.log('otp input to be given__',response)
        setCaptureAddressResponse(response?.success)
        Alert.alert(
        "OTP send successfully",
        response.message
      );
    } catch (error) {
      console.warn("Address submission failed:", error);

      Alert.alert(
        "Registration failed",
        "Unable to Add address. Please try again."
      );
    }
    finally {
    setLoading(false);
  }
  };
const handleSubmitOTPCreate = async () => {

   if(formData && formData.otp.length < 6){
       Alert.alert(
         "OTP failed",
         "Please give a valid otp."
       );
     return
   }

    try {
        // Add address API CALL
    //   const dataAddress = await addAddress(payload);
       setLoading(true)
        let finalPayload = {email:formData.email.trim().toLowerCase(), otp :formData.otp}
        let response =  await createRegisteredCustomer(finalPayload)

            const accessToken =
            response.accessToken ?? response.access_token;

            const refreshToken =
             response.refreshToken ?? response.refresh_token;

            const user =
             response.user ?? response.userDetails ?? response.customer ?? {};

             const address =
             response.address ?? user.address ?? {};

             const permissions =
             response.permissions ?? user.permissions ?? [];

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
        await dispatch(loginUser(session));
        console.log('Refister create a/c',response)
        setCaptureAddressResponse(response?.success)
        Alert.alert(
        "OTP send successfully",
        response.message
      );
    } catch (error) {
      console.warn("failed to create customer:", error);

      Alert.alert(
        "Customer Creation failed",
        "Customer cannot be created"
      );
    }
    finally {
    setLoading(false);
  }
  };
//   handleSubmitOTPCreate

  const closeModal = () => {
    if (typeof setAddressModalVisible === "function") {
      setAddressModalVisible(false);
    }
  };

  // Reusable form input.
  const renderInput = ({
    label,
    field,
    placeholder,
    keyboardType = "default",
    autoCapitalize = "words",
    maxLength,
  }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          errors[field] && styles.inputError,
        ]}
        placeholder={placeholder}
        placeholderTextColor="#A0A0A0"
        value={formData[field]}
        onChangeText={(value) => updateField(field, value)}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        maxLength={maxLength}
        editable={!addressLoading}
      />

      {!!errors[field] && (
        <Text style={styles.errorText}>
          {errors[field]}
        </Text>
      )}
    </View>
  );

  return (
    <Modal
      visible={!!addressModalVisible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={closeModal}
    >
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.modalContainer}>
            {/* HEADER */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  Delivery Address
                </Text>

                <Text style={styles.modalSubtitle}>
                  Where should we deliver your order?
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={closeModal}
                disabled={addressLoading}
              >
                <Ionicons
                  name="close"
                  size={23}
                  color="#222"
                />
              </TouchableOpacity>
            </View>

            {/* SCROLLABLE CONTENT */}
            <ScrollView
              style={styles.formScrollView}
              contentContainerStyle={styles.formContent}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              {/* GOOGLE MAP */}
              <View style={styles.mapSection}>
                <Text style={styles.mapTitle}>
                  Select Your Delivery Location
                </Text>

                <Text style={styles.mapSubtitle}>
                  Tap anywhere on the map or drag the marker
                  to select your location.
                </Text>

              <View style={styles.mapContainer}>
  <WebView
    ref={mapRef}
    source={{ html: OSM_MAP_HTML }}
    style={styles.map}
    originWhitelist={["*"]}
    javaScriptEnabled
    domStorageEnabled
    onMessage={handleMapMessage}
    onError={(event) =>
      console.warn(
        "OpenStreetMap WebView error:",
        event.nativeEvent
      )
    }
    onHttpError={(event) =>
      console.warn(
        "Map HTTP error:",
        event.nativeEvent.statusCode
      )
    }
  />

  <TouchableOpacity
    style={styles.currentLocationButton}
    onPress={getCurrentLocation}
    disabled={locationLoading}
  >
    {locationLoading ? (
      <ActivityIndicator color="#222" />
    ) : (
      <Ionicons
        name="locate"
        size={22}
        color="#222"
      />
    )}
  </TouchableOpacity>
</View>



                <View style={styles.mapHintContainer}>
                  <Ionicons
                    name="information-circle-outline"
                    size={16}
                    color="#777"
                  />

                  <Text style={styles.mapHint}>
                    Drag the pin to adjust your delivery location.
                  </Text>
                </View>

                {!!errors.location && (
                  <Text style={styles.errorText}>
                    {errors.location}
                  </Text>
                )}
              </View>

              {/* GPS STATUS */}
              {formData.latitude !== null && (
                <View style={styles.locationInfo}>
                  <Ionicons
                    name="checkmark-circle"
                    size={17}
                    color="#26965B"
                  />

                  <Text style={styles.locationInfoText}>
                    Location selected successfully
                  </Text>
                </View>
              )}

              {/* PERSONAL INFORMATION */}
              <Text style={styles.sectionTitle}>
                Personal Information
              </Text>

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  {renderInput({
                    label: "First Name",
                    field: "first_name",
                    placeholder: "First name",
                  })}
                </View>

                <View style={styles.halfInput}>
                  {renderInput({
                    label: "Last Name",
                    field: "last_name",
                    placeholder: "Last name",
                  })}
                </View>
              </View>

              {renderInput({
                label: "Email Address",
                field: "email",
                placeholder: "Enter your email",
                keyboardType: "email-address",
                autoCapitalize: "none",
              })}
        
              {renderInput({
                label: "Phone Number",
                field: "phone",
                placeholder: "10-digit mobile number",
                keyboardType: "phone-pad",
                maxLength: 15,
              })}

              {/* ADDRESS INFORMATION */}
              <Text style={styles.sectionTitle}>
                Address Information
              </Text>

              {renderInput({
                label: "House No. / Street / Address",
                field: "address1",
                placeholder: "Enter your complete address",
                autoCapitalize: "sentences",
              })}

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  {renderInput({
                    label: "City",
                    field: "city",
                    placeholder: "City",
                  })}
                </View>

                <View style={styles.halfInput}>
                  {renderInput({
                    label: "PIN Code",
                    field: "pincode",
                    placeholder: "6-digit PIN",
                    keyboardType: "number-pad",
                    autoCapitalize: "none",
                    maxLength: 6,
                  })}
                </View>
              </View>

              {renderInput({
                label: "State",
                field: "state",
                placeholder: "Enter your state",
              })}

            {captureAddressResponse && 
                <>
                {renderInput({
                label: "OTP",
                field: "otp",
                placeholder: "Enter your OTP to Register",
                keyboardType: "otp",
                autoCapitalize: "none",
              })}
              </>
            }

              {/* LOCATION COORDINATES */}
              {formData.latitude !== null && (
                <View style={styles.coordinatesContainer}>
                  <Text style={styles.coordinatesTitle}>
                    Selected GPS Coordinates
                  </Text>

                  <Text style={styles.coordinatesText}>
                    Latitude: {formData.latitude.toFixed(6)}
                  </Text>

                  <Text style={styles.coordinatesText}>
                    Longitude: {formData.longitude.toFixed(6)}
                  </Text>

                  {formData.location_accuracy !== null && (
                    <Text style={styles.coordinatesText}>
                      Accuracy: approximately{" "}
                      {Math.round(formData.location_accuracy)} m
                    </Text>
                  )}
                </View>
              )}

              {/* SUBMIT BUTTON */}
              {!captureAddressResponse &&
                <TouchableOpacity
                    style={[
                    styles.submitAddressButton,
                    (loading || locationLoading) &&
                        styles.disabledButton,
                    ]}
                    onPress={handleSubmit}
                    disabled={loading || locationLoading}
                    activeOpacity={0.8}
                >
                    {loading ? (
                    <ActivityIndicator color="#fff" />
                    ) : (
                    <Text style={styles.submitAddressText}>
                        Add address
                    </Text>
                    )}
                </TouchableOpacity>
              
              } 

            {captureAddressResponse &&
            <TouchableOpacity
                style={[
                  styles.submitAddressButton,
                  (loading || locationLoading) &&
                    styles.disabledButton,
                ]}
                onPress={handleSubmitOTPCreate}
                disabled={loading || locationLoading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.otpSubmission}>
                    Register & Create Account
                  </Text>
                )}
              </TouchableOpacity>
                }
              {/* FOOTER */}
              <Text style={styles.modalFooter}>
                Your information is securely stored and used
                for account registration and delivery.
              </Text>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  mapAttribution: {
  position: "absolute",
  bottom: 5,
  left: 8,
  backgroundColor: "rgba(255,255,255,0.9)",
  paddingHorizontal: 6,
  paddingVertical: 3,
  borderRadius: 4,
},

mapAttributionText: {
  fontSize: 10,
  color: "#333",
},
  keyboardContainer: {
    width: "100%",
    maxHeight: "94%",
    justifyContent: "center",
  },

  modalContainer: {
    width: "100%",
    maxHeight: "100%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    overflow: "hidden",
  },

  modalHeader: {
    paddingHorizontal: 20,
    paddingVertical: 17,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#171717",
  },

  modalSubtitle: {
    fontSize: 12,
    color: "#888",
    marginTop: 4,
  },

  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3F3F3",
    alignItems: "center",
    justifyContent: "center",
  },

  formScrollView: {
    flexGrow: 0,
  },

  formContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 35,
  },

  mapSection: {
    marginBottom: 17,
  },

  mapTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
    marginBottom: 5,
  },

  mapSubtitle: {
    fontSize: 12,
    color: "#777",
    lineHeight: 18,
    marginBottom: 12,
  },

  mapContainer: {
    height: 225,
    width: "100%",
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#EEEEEE",
  },

  map: {
    width: "100%",
    height: "100%",
  },

  currentLocationButton: {
    position: "absolute",
    right: 12,
    bottom: 12,
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  mapHintContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 9,
    gap: 5,
  },

  mapHint: {
    fontSize: 11,
    color: "#777",
    flex: 1,
  },

  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF7EF",
    borderRadius: 9,
    padding: 11,
    marginBottom: 17,
    gap: 7,
  },

  locationInfoText: {
    color: "#26965B",
    fontSize: 12,
    fontWeight: "600",
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#222",
    marginTop: 8,
    marginBottom: 13,
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },

  halfInput: {
    flex: 1,
    minWidth: 0,
  },

  inputGroup: {
    flex: 1,
    marginBottom: 15,
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#444",
    marginBottom: 7,
  },

  input: {
    height: 49,
    borderWidth: 1,
    borderColor: "#E2E2E2",
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    color: "#222",
    backgroundColor: "#FFFFFF",
  },

  inputError: {
    borderColor: "#D93025",
  },

  errorText: {
    color: "#D93025",
    fontSize: 11,
    marginTop: 5,
  },

  coordinatesContainer: {
    backgroundColor: "#F6F7F8",
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
    marginBottom: 12,
  },

  coordinatesTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#333",
    marginBottom: 6,
  },

  coordinatesText: {
    fontSize: 11,
    color: "#777",
    marginTop: 3,
  },

  submitAddressButton: {
    minHeight: 53,
    backgroundColor: "#171717",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 13,
    paddingHorizontal: 12,
  },

  disabledButton: {
    opacity: 0.6,
  },

  submitAddressText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
    otpSubmission: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  modalFooter: {
    fontSize: 11,
    color: "#888",
    textAlign: "center",
    lineHeight: 17,
    paddingHorizontal: 8,
    marginBottom: 5,
  },
});
