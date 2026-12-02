
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";

import * as actions from "../redux/actions";
import { showGlobalConfirm } from "../redux/notificationController";
import {
  globalLoaderOpen,
  globalLoaderClose,
} from "../redux/slices/globalSlice";
import { globalAlertOpen } from "../redux/slices/notificationSlice";

const STORAGE_KEYS = {
  USER: "user-details",
};

const SELECTED_ADDRESS_KEY = "elvero_selected_address";

const EMPTY_ADDRESS = {
  full_name: "",
  address_line1: "",
  city: "",
  pincode: "",
  state: "",
  deliveryLocationType: "HOME",
};

const getAddressId = (address) =>
  address?.address_id ?? address?.addressId ?? address?.id;

// Handle Redux action responses.
const unwrapActionResult = (result) => {
  if (result?.meta?.requestStatus === "rejected") {
    throw new Error(
      result.payload?.message ||
        result.error?.message ||
        "Address request failed"
    );
  }

  if (result?.success === false) {
    throw new Error(result.message || "Address request failed");
  }

  return result?.payload ?? result?.data ?? result;
};

// Extract address array from common API response structures.
const extractAddressList = (result) => {
  const response = unwrapActionResult(result);

  const possibleLists = [
    response,
    response?.addresses,
    response?.data,
    response?.data?.addresses,
    response?.result,
    response?.result?.addresses,
  ];

  return possibleLists.find(Array.isArray) || [];
};

const SavedAddresses = () => {
  const dispatch = useDispatch();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [editingAddress, setEditingAddress] = useState(null);

  const [formVisible, setFormVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [username, setUserName] = useState("");

  // --------------------------------
  // GET ADDRESS LIST
  // --------------------------------

  const refreshAddressList = useCallback(async () => {
    try {
      setLoading(true);

      console.log("Calling GET address API...");

      const result = await dispatch(actions.viewAddressList());

      console.log("GET address response:", result);

      const addressList = extractAddressList(result);

      console.log("Extracted addresses:", addressList);

      setAddresses(addressList);

      // Restore previously selected address.
      const savedSelectedId = await SecureStore.getItemAsync(
        SELECTED_ADDRESS_KEY
      );

      const selectedExists = addressList.some(
        (address) =>
          String(getAddressId(address)) === String(savedSelectedId)
      );

      const defaultAddress = addressList.find(
        (address) => address.is_default === true
      );

      const selectedId = selectedExists
        ? String(savedSelectedId)
        : defaultAddress
          ? String(getAddressId(defaultAddress))
          : addressList.length
            ? String(getAddressId(addressList[0]))
            : null;

      if (selectedId) {
        await SecureStore.setItemAsync(
          SELECTED_ADDRESS_KEY,
          String(selectedId)
        );
      } else {
        await SecureStore.deleteItemAsync(SELECTED_ADDRESS_KEY);
      }

      setSelectedAddressId(selectedId);

      // Get customer name.
      const savedUser = await SecureStore.getItemAsync(STORAGE_KEYS.USER);

      const userData = savedUser
        ? JSON.parse(savedUser)
        : null;

      setUserName(
        userData
          ? `${userData.first_name || ""} ${userData.last_name || ""}`.trim()
          : ""
      );

      return addressList;
    } catch (error) {
      console.log("GET address API error:", error);

      dispatch(
        globalAlertOpen({
          type: "error",
          title: "Unable to load addresses",
          message: error?.message || "Please try again.",
        })
      );

      throw error;
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  // GET API runs whenever the screen is opened or focused.
  useFocusEffect(
    useCallback(() => {
      refreshAddressList().catch(() => {});
    }, [refreshAddressList])
  );

  // --------------------------------
  // SELECTED ADDRESS STORAGE
  // --------------------------------

  const persistSelectedAddress = async (id) => {
    if (id === null || id === undefined) {
      await SecureStore.deleteItemAsync(SELECTED_ADDRESS_KEY);
      setSelectedAddressId(null);
      return;
    }

    await SecureStore.setItemAsync(
      SELECTED_ADDRESS_KEY,
      String(id)
    );

    setSelectedAddressId(String(id));
  };

  // --------------------------------
  // FORM HANDLING
  // --------------------------------

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const openAddForm = () => {
    setEditingAddress(null);

    setForm({
      ...EMPTY_ADDRESS,
      full_name: username || "",
      deliveryLocationType: "HOME",
    });

    setFormVisible(true);
  };

  const openEditForm = (address) => {
    setEditingAddress(address);

    setForm({
      full_name: address.full_name || username || "",
      address_line1: address.address_line1 || "",
      city: address.city || "",
      pincode: String(address.pincode || ""),
      state: address.state || "",
      deliveryLocationType:
        address.delivery_location_type ||
        address.deliveryLocationType ||
        "HOME",
    });

    setFormVisible(true);
  };

  const closeForm = () => {
    if (saving) return;

    setFormVisible(false);
    setEditingAddress(null);
    setForm({ ...EMPTY_ADDRESS });
  };

  // --------------------------------
  // FORM VALIDATION
  // --------------------------------

  const validateForm = () => {
    const requiredFields = [
      "full_name",
      "address_line1",
      "city",
      "pincode",
      "state",
    ];

    for (const field of requiredFields) {
      if (!String(form[field] || "").trim()) {
        dispatch(
          globalAlertOpen({
            type: "warning",
            title: "Missing information",
            message: "Please complete all address fields.",
          })
        );

        return false;
      }
    }

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      dispatch(
        globalAlertOpen({
          type: "warning",
          title: "Invalid pincode",
          message: "Please enter a valid 6-digit Indian pincode.",
        })
      );

      return false;
    }

    return true;
  };

  // --------------------------------
  // ADD / UPDATE ADDRESS
  // --------------------------------

  const handleSave = async () => {
    if (!validateForm()) return;

    const payload = {
      full_name: form.full_name.trim(),
      address_line1: form.address_line1.trim(),
      city: form.city.trim(),
      pincode: form.pincode.trim(),
      state: form.state.trim(),
      delivery_location_type: form.deliveryLocationType,
    };

    try {
      setSaving(true);

      dispatch(globalLoaderOpen());

      if (editingAddress) {
        // UPDATE ADDRESS
        const addressId = getAddressId(editingAddress);

        if (!addressId) {
          throw new Error("Address ID is missing.");
        }

        const updateResult = await dispatch(
          actions.updateAddress(addressId, payload)
        );

        unwrapActionResult(updateResult);

        console.log("Address updated successfully:", updateResult);
      } else {
        // ADD ADDRESS
        const addResult = await dispatch(
          actions.addNewAddress(payload)
        );

        unwrapActionResult(addResult);

        console.log("Address added successfully:", addResult);
      }

      // GET updated addresses after successful POST or PUT.
      await refreshAddressList();

      setFormVisible(false);
      setEditingAddress(null);
      setForm({ ...EMPTY_ADDRESS });

      dispatch(
        globalAlertOpen({
          type: "success",
          title: "Success",
          message: editingAddress
            ? "Your address has been updated."
            : "Your new address has been saved.",
          showButton: false,
          autoClose: true,
          duration: 2000,
        })
      );
    } catch (error) {
      console.log("Save address error:", error);

      dispatch(
        globalAlertOpen({
          type: "error",
          title: "Unable to save address",
          message:
            error?.message ||
            "Something went wrong. Please try again.",
        })
      );
    } finally {
      dispatch(globalLoaderClose());
      setSaving(false);
    }
  };

  // --------------------------------
  // SELECT ADDRESS API
  // --------------------------------

  const handleSelect = async (address) => {
    const addressId = getAddressId(address);

    if (!addressId) {
      dispatch(
        globalAlertOpen({
          type: "error",
          title: "Invalid address",
          message: "Address ID is missing.",
        })
      );

      return;
    }

    if (String(selectedAddressId) === String(addressId)) {
      return;
    }

    try {
      dispatch(
        globalLoaderOpen({ message: "Selecting address..." })
      );

      const result = await dispatch(
        actions.setUserAddress(addressId)
      );

      if (!result?.success) {
        throw new Error(
          result?.message || "Unable to select this address."
        );
      }

      // Update UI and local storage only after API success.
      await persistSelectedAddress(addressId);

      console.log("Selected address response:", result.data);

      dispatch(
        globalAlertOpen({
          type: "success",
          title: "Address selected",
          message: "Your delivery address has been changed.",
          showButton: false,
          autoClose: true,
          duration: 1500,
        })
      );
    } catch (error) {
      console.log("Select address error:", error);

      dispatch(
        globalAlertOpen({
          type: "error",
          title: "Unable to select address",
          message: error?.message || "Please try again.",
        })
      );
    } finally {
      dispatch(globalLoaderClose());
    }
  };

  // --------------------------------
  // DELETE ADDRESS
  // Existing local-only delete behavior
  // --------------------------------

//   const handleDelete = async (address) => {
//     const id = getAddressId(address);

//     const confirmed = await showGlobalConfirm(dispatch, {
//       type: "warning",
//       title: "Delete address",
//       message: "Are you sure you want to delete this saved address?",
//       cancelText: "Cancel",
//       confirmText: "Delete",
//       confirmColor: "#B3261E",
//     });

//     if (!confirmed) return;

//     try {
//       setDeletingId(id);

//       const updatedAddresses = addresses.filter(
//         (item) => String(getAddressId(item)) !== String(id)
//       );

//       setAddresses(updatedAddresses);

//       if (String(selectedAddressId) === String(id)) {
//         const nextAddress = updatedAddresses[0];

//         await persistSelectedAddress(
//           nextAddress ? getAddressId(nextAddress) : null
//         );
//       }

//       if (
//         editingAddress &&
//         String(getAddressId(editingAddress)) === String(id)
//       ) {
//         setFormVisible(false);
//         setEditingAddress(null);
//       }

//       dispatch(
//         globalAlertOpen({
//           type: "success",
//           title: "Deleted",
//           message: "Your address has been deleted.",
//           showButton: false,
//           autoClose: true,
//           duration: 1500,
//         })
//       );
//     } catch (error) {
//       console.log("Delete address error:", error);

//       dispatch(
//         globalAlertOpen({
//           type: "error",
//           title: "Unable to delete",
//           message: "Please try again.",
//         })
//       );
//     } finally {
//       setDeletingId(null);
//     }
//   };

const handleDeleteAddress = async (address) => {
  const addressId = getAddressId(address);

  if (!addressId) {
    dispatch(
      globalAlertOpen({
        type: "error",
        title: "Error",
        message: "Address ID not found.",
      })
    );
    return;
  }

  const confirmed = await showGlobalConfirm(dispatch, {
    title: "Delete Address",
    message: "Are you sure you want to delete this address?",
    confirmText: "Delete",
    cancelText: "Cancel",
  });

  if (!confirmed) return;

  try {
    const result = await dispatch(actions.deleteAddress(addressId));

    if (!result?.success) {
      dispatch(
        globalAlertOpen({
          type: "error",
          title: "Delete Failed",
          message: result?.message || "Unable to delete address.",
        })
      );
      return;
    }

    // Fetch the latest address list after successful deletion.
    await refreshAddressList();

    dispatch(
      globalAlertOpen({
        type: "success",
        title: "Success",
        message: result?.message || "Address deleted successfully.",
      })
    );
  } catch (error) {
    dispatch(
      globalAlertOpen({
        type: "error",
        title: "Error",
        message: error?.message || "Something went wrong.",
      })
    );
  }
};

  // --------------------------------
  // FORM FIELD
  // --------------------------------

  const renderField = (
    label,
    key,
    placeholder,
    options = {}
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#A0A0A0"
        value={form[key]}
        onChangeText={(value) => updateField(key, value)}
        keyboardType={options.keyboardType || "default"}
        autoCapitalize={options.autoCapitalize || "words"}
        maxLength={options.maxLength}
      />
    </View>
  );

  // --------------------------------
  // ADDRESS CARD
  // --------------------------------

  const renderAddress = (address) => {
 const id = getAddressId(address);

  // Compare IDs as strings to handle number/string differences.
  const selected =
    selectedAddressId != null &&
    id != null &&
    String(selectedAddressId) === String(id);

//     if (
//   selectedAddressId != null &&
//   String(selectedAddressId) === String(id)
// ) {
//   return;
// }

  const isDeleting =
    deletingId != null &&
    String(deletingId) === String(id);

    return (
      <View
        key={String(id)}
        style={[
          styles.addressCard,
          selected && styles.selectedCard,
        ]}
      >
        <TouchableOpacity
          style={styles.cardMain}
          activeOpacity={0.8}
          onPress={() => handleSelect(address)}
        >
          <View style={styles.cardTop}>
            <View style={styles.addressTypeRow}>
              <View style={styles.addressIcon}>
                <Ionicons
                  name="home-outline"
                  size={22}
                  color="#111111"
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.addressName}>
                  {address.full_name}
                </Text>

                <Text style={styles.addressType}>
                  {address.delivery_location_type ||
                    address.deliveryLocationType ||
                    "SAVED ADDRESS"}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.radio,
                selected && styles.radioSelected,
              ]}
            >
              {selected && (
                <View style={styles.radioInner} />
              )}
            </View>
          </View>

          <Text style={styles.addressText}>
            {address.address_line1}
          </Text>

          <Text style={styles.addressText}>
            {address.city}, {address.state} - {address.pincode}
          </Text>

          {selected && (
            <View style={styles.selectedBadge}>
              <Text style={styles.selectedBadgeText}>
                ✓ SELECTED ADDRESS
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.cardDivider} />

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openEditForm(address)}
          >
            <Text style={styles.editText}>
              ✎ EDIT
            </Text>
          </TouchableOpacity>

          <View style={styles.actionDivider} />

     <TouchableOpacity
  style={[
    styles.actionButton,
    selected && styles.disabledDeleteButton,
  ]}
  onPress={() => handleDeleteAddress(address)}
  disabled={selected || isDeleting}
  activeOpacity={selected || isDeleting ? 1 : 0.7}
>
  {isDeleting ? (
    <ActivityIndicator size="small" color="#999999" />
  ) : (
    <Text
      style={[
        styles.deleteText,
        selected && styles.disabledDeleteButtonText,
      ]}
    >
      {selected ? "SELECTED ADDRESS" : "⌫ DELETE"}
    </Text>
  )}
</TouchableOpacity>
        </View>
      </View>
    );
  };

  // --------------------------------
  // SCREEN
  // --------------------------------

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#111111" />

        <Text style={styles.loadingText}>
          Loading saved addresses...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>
              YOUR ACCOUNT
            </Text>

            <Text style={styles.heading}>
              Saved Addresses
            </Text>

            <Text style={styles.subtitle}>
              Manage your delivery destinations.
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {addresses.length}
            </Text>
          </View>
        </View>

        {/* ADD / EDIT FORM */}

        {formVisible && (
          <View style={styles.formCard}>
            <View style={styles.formHeader}>
              <View>
                <Text style={styles.eyebrow}>
                  DELIVERY DETAILS
                </Text>

                <Text style={styles.formTitle}>
                  {editingAddress
                    ? "Edit Address"
                    : "Add New Address"}
                </Text>

                <Text style={styles.formSubtitle}>
                  Enter your complete delivery information.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={closeForm}
                disabled={saving}
              >
                <Ionicons
                  name="close"
                  size={19}
                  color="#111111"
                />
              </TouchableOpacity>
            </View>

            {renderField(
              "FULL NAME",
              "full_name",
              "Enter recipient name"
            )}

            {renderField(
              "ADDRESS",
              "address_line1",
              "House number, street, area"
            )}

            {renderField(
              "CITY",
              "city",
              "Enter your city"
            )}

            {/* DELIVERY LOCATION TYPE */}

            <View style={styles.locationTypeContainer}>
              <Text style={styles.fieldLabel}>
                DELIVERY LOCATION TYPE
              </Text>

              <View style={styles.locationTypeRow}>
                {[
                  {
                    label: "Home",
                    value: "HOME",
                    icon: "home-outline",
                  },
                  {
                    label: "Work",
                    value: "WORK",
                    icon: "briefcase-outline",
                  },
                  {
                    label: "Other",
                    value: "OTHER",
                    icon: "location-outline",
                  },
                ].map((item) => {
                  const isSelected =
                    form.deliveryLocationType === item.value;

                  return (
                    <TouchableOpacity
                      key={item.value}
                      style={[
                        styles.locationTypeOption,
                        isSelected && styles.locationTypeSelected,
                      ]}
                      onPress={() =>
                        setForm((previous) => ({
                          ...previous,
                          deliveryLocationType: item.value,
                        }))
                      }
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={item.icon}
                        size={21}
                        color={isSelected ? "#101612" : "#777777"}
                      />

                      <Text
                        style={[
                          styles.locationTypeText,
                          isSelected &&
                            styles.locationTypeTextSelected,
                        ]}
                      >
                        {item.label}
                      </Text>

                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color="#070c09"
                          style={styles.locationCheck}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {renderField(
              "PINCODE",
              "pincode",
              "6-digit pincode",
              {
                keyboardType: "number-pad",
                autoCapitalize: "none",
                maxLength: 6,
              }
            )}

            {renderField(
              "STATE",
              "state",
              "Enter your state"
            )}

            <TouchableOpacity
              style={[
                styles.saveButton,
                saving && styles.disabledButton,
              ]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {editingAddress
                    ? "UPDATE ADDRESS  →"
                    : "SAVE ADDRESS  →"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ADDRESS LIST */}

        <View style={styles.listHeader}>
          <View>
            <Text style={styles.listTitle}>
              Your Addresses
            </Text>

            <Text style={styles.listSubtitle}>
              Select an address for delivery.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.addSmallButton}
            onPress={openAddForm}
            activeOpacity={0.8}
          >
            <Ionicons
              name="add"
              size={18}
              color="#FFFFFF"
            />

            <Text style={styles.addSmallText}>
              ADD NEW
            </Text>
          </TouchableOpacity>
        </View>

        {addresses.length > 0 ? (
          <View style={styles.addressList}>
            {addresses.map(renderAddress)}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="location-outline"
                size={30}
                color="#111111"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No saved addresses yet
            </Text>

            <Text style={styles.emptySubtitle}>
              Add your delivery address to make checkout quicker.
            </Text>

            {!formVisible && (
              <TouchableOpacity
                style={styles.emptyAddButton}
                onPress={openAddForm}
              >
                <Text style={styles.emptyAddButtonText}>
                  ADD YOUR FIRST ADDRESS
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={{ height: 35 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SavedAddresses;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
locationTypeContainer: {
  marginTop: 18,
  marginBottom: 20,
},

fieldLabel: {
  fontSize: 11,
  fontWeight: "700",
  color: "#777777",
  letterSpacing: 1,
  marginBottom: 12,
},

locationTypeRow: {
  flexDirection: "row",
  gap: 10,
},

locationTypeOption: {
  flex: 1,
  minHeight: 82,
  borderWidth: 1,
  borderColor: "#E5E5E5",
  borderRadius: 12,
  alignItems: "center",
  justifyContent: "center",
  gap: 7,
  backgroundColor: "#FFFFFF",
  position: "relative",
},

locationTypeSelected: {
  borderColor: "#09120c",
  backgroundColor: "#F0FDF4",
},

locationTypeText: {
  fontSize: 12,
  fontWeight: "600",
  color: "#777777",
},

locationTypeTextSelected: {
  color: "#0c150f",
  fontWeight: "700",
},

locationCheck: {
  position: "absolute",
  top: 6,
  right: 6,
},
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 25,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#888888",
    fontSize: 12,
    marginTop: 12,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  eyebrow: {
    color: "#999999",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.8,
    marginBottom: 7,
  },

  heading: {
    color: "#111111",
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.8,
  },

  subtitle: {
    color: "#888888",
    fontSize: 11,
    marginTop: 6,
  },

  countBadge: {
    width: 37,
    height: 37,
    borderRadius: 20,
    backgroundColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
  },

  countText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  // FORM

  formCard: {
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderRadius: 16,
    padding: 16,
    marginBottom: 25,
    backgroundColor: "#FFFFFF",
  },

  formHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 22,
  },

  formTitle: {
    color: "#111111",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.6,
  },

  formSubtitle: {
    color: "#888888",
    fontSize: 10,
    marginTop: 6,
  },

  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 20,
    backgroundColor: "#F2F2F2",
    alignItems: "center",
    justifyContent: "center",
  },

  inputGroup: {
    marginBottom: 17,
  },

  inputLabel: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#444444",
    marginBottom: 8,
  },

  input: {
    height: 49,
    borderWidth: 1,
    borderColor: "#E7E7E7",
    borderRadius: 10,
    paddingHorizontal: 13,
    color: "#111111",
    fontSize: 12,
    backgroundColor: "#FAFAFA",
  },

  saveButton: {
    height: 54,
    borderRadius: 12,
    backgroundColor: "#080808",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  // LIST HEADER

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  listTitle: {
    color: "#111111",
    fontSize: 16,
    fontWeight: "800",
  },

  listSubtitle: {
    color: "#888888",
    fontSize: 10,
    marginTop: 5,
  },

  addSmallButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#080808",
    paddingHorizontal: 12,
    height: 37,
    borderRadius: 9,
  },

  addSmallText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginLeft: 4,
  },

  // ADDRESS CARDS

  addressList: {
    gap: 14,
  },

  addressCard: {
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },

  selectedCard: {
    borderColor: "#111111",
    borderWidth: 1.5,
  },

  cardMain: {
    padding: 16,
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  addressTypeRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
disabledDeleteButton: {
  backgroundColor: "#F5F5F5",
  opacity: 0.65,
},

disabledDeleteButtonText: {
  color: "#999999",
},
  addressIcon: {
    height: 38,
    width: 38,
    borderRadius: 12,
    backgroundColor: "#F2F2F2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  addressName: {
    color: "#111111",
    fontSize: 13,
    fontWeight: "800",
  },

  addressType: {
    color: "#999999",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginTop: 4,
  },

  radio: {
    height: 21,
    width: 21,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#CCCCCC",
    alignItems: "center",
    justifyContent: "center",
  },

  radioSelected: {
    borderColor: "#111111",
  },

  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#111111",
  },

  addressText: {
    color: "#666666",
    fontSize: 11,
    lineHeight: 19,
  },

  selectedBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#F0F0F0",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 13,
  },

  selectedBadgeText: {
    color: "#111111",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  cardDivider: {
    height: 1,
    backgroundColor: "#EEEEEE",
  },

  actionRow: {
    flexDirection: "row",
    height: 43,
  },

  actionButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  actionDivider: {
    width: 1,
    backgroundColor: "#EEEEEE",
  },

  editText: {
    color: "#111111",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  deleteText: {
    color: "#B3261E",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  // EMPTY STATE

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    borderStyle: "dashed",
    borderRadius: 16,
  },

  emptyIcon: {
    height: 58,
    width: 58,
    borderRadius: 30,
    backgroundColor: "#F2F2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111111",
  },

  emptySubtitle: {
    color: "#999999",
    fontSize: 10,
    textAlign: "center",
    lineHeight: 17,
    marginTop: 7,
  },

  emptyAddButton: {
    marginTop: 18,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: "#080808",
  },

  emptyAddButtonText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
});
