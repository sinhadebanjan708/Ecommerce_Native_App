
import React, { useEffect, useState } from "react";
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

import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";

import { showGlobalConfirm } from "../redux/notificationController";
import { globalAlertOpen } from "../redux/slices/notificationSlice";

const STORAGE_KEYS = {
  ACCESS_TOKEN: "access-token",
  REFRESH_TOKEN: "refresh-token",
  USER: "user-details",
  ADDRESS: "user-address",
  PERMISSIONS: "user-permissions",
};

const ADDRESSES_KEY = "elvero_saved_addresses";
const SELECTED_ADDRESS_KEY = "elvero_selected_address";

const EMPTY_ADDRESS = {
  full_name: "",
  address_line1: "",
  city: "",
  pincode: "",
  state: "",
};

const getAddressId = (address) =>
  address.address_id ?? address.addressId ?? address.id;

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
  const [username, setUserName] = useState(null);

  // --------------------------------
  // LOAD ADDRESSES FROM SECURE STORE
  // --------------------------------

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      setLoading(true);

      const savedAddresses = await SecureStore.getItemAsync(
        STORAGE_KEYS.ADDRESS
      );

      const savedSelectedId = await SecureStore.getItemAsync(
        SELECTED_ADDRESS_KEY
      );

      const parsedAddresses = savedAddresses
        ? JSON.parse(savedAddresses)
        : [];
     const savedUser = await SecureStore.getItemAsync(STORAGE_KEYS.USER);

const userData = savedUser ? JSON.parse(savedUser) : null;

const parsedUserName = userData
  ? `${userData.first_name || ""} ${userData.last_name || ""}`.trim()
  : "";

setUserName(parsedUserName); 

      const safeAddresses = Array.isArray(parsedAddresses)
        ? parsedAddresses
        : [];

      let selectedId = savedSelectedId;

      // If the selected address no longer exists,
      // select the first available address.
      const selectedExists = safeAddresses.some(
        (item) =>
          String(getAddressId(item)) === String(savedSelectedId)
      );

      if (!selectedExists) {
        selectedId = safeAddresses.length
          ? String(getAddressId(safeAddresses[0]))
          : null;
      }

      setAddresses(safeAddresses);
      setSelectedAddressId(selectedId);
      setUserName(parsedUserName);

      if (selectedId) {
        await SecureStore.setItemAsync(
          SELECTED_ADDRESS_KEY,
          String(selectedId)
        );
      } else {
        await SecureStore.deleteItemAsync(SELECTED_ADDRESS_KEY);
      }
    } catch (error) {
      console.log("Load addresses error:", error);

      dispatch(
        globalAlertOpen({
          type: "error",
          title: "Unable to load addresses",
          message: "Please try again.",
        })
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------
  // SAVE TO SECURE STORE
  // --------------------------------

  const persistAddresses = async (updatedAddresses) => {
    await SecureStore.setItemAsync(
      ADDRESSES_KEY,
      JSON.stringify(updatedAddresses)
    );

    setAddresses(updatedAddresses);
  };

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
    });

    setFormVisible(true);
  };

  const closeForm = () => {
    if (saving) return;

    setFormVisible(false);
    setEditingAddress(null);
    setForm({ ...EMPTY_ADDRESS });
  };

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
    };

    try {
      setSaving(true);

      let updatedAddresses;

      if (editingAddress) {
        const editingId = getAddressId(editingAddress);

        updatedAddresses = addresses.map((address) =>
          String(getAddressId(address)) === String(editingId)
            ? { ...address, ...payload }
            : address
        );
      } else {
        const newAddress = {
          id: String(Date.now()),
          ...payload,
        };

        updatedAddresses = [...addresses, newAddress];
      }

      await persistAddresses(updatedAddresses);

      // Automatically select the first address added.
      if (!editingAddress && addresses.length === 0) {
        const firstAddressId = getAddressId(
          updatedAddresses[0]
        );

        await persistSelectedAddress(firstAddressId);
      }

      closeForm();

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
          title: "Unable to save",
          message: "Something went wrong. Please try again.",
        })
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // SELECT ADDRESS
  // --------------------------------

  const handleSelect = async (address) => {
    try {
      const id = getAddressId(address);

      await persistSelectedAddress(id);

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
      dispatch(
        globalAlertOpen({
          type: "error",
          title: "Unable to select address",
          message: "Please try again.",
        })
      );
    }
  };

  // --------------------------------
  // DELETE ADDRESS
  // --------------------------------

  const handleDelete = async (address) => {
    const id = getAddressId(address);

    const confirmed = await showGlobalConfirm(dispatch, {
      type: "warning",
      title: "Delete address",
      message: "Are you sure you want to delete this saved address?",
      cancelText: "Cancel",
      confirmText: "Delete",
      confirmColor: "#B3261E",
    });

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const updatedAddresses = addresses.filter(
        (item) =>
          String(getAddressId(item)) !== String(id)
      );

      await persistAddresses(updatedAddresses);

      // If the deleted address was selected,
      // select the first remaining address.
      if (String(selectedAddressId) === String(id)) {
        const nextAddress = updatedAddresses[0];

        await persistSelectedAddress(
          nextAddress ? getAddressId(nextAddress) : null
        );
      }

      // Close the form if the deleted address was being edited.
      if (
        editingAddress &&
        String(getAddressId(editingAddress)) === String(id)
      ) {
        closeForm();
      }

      dispatch(
        globalAlertOpen({
          type: "success",
          title: "Deleted",
          message: "Your address has been deleted.",
          showButton: false,
          autoClose: true,
          duration: 1500,
        })
      );
    } catch (error) {
      console.log("Delete address error:", error);

      dispatch(
        globalAlertOpen({
          type: "error",
          title: "Unable to delete",
          message: "Please try again.",
        })
      );
    } finally {
      setDeletingId(null);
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
    console.log('kar rhaa hu__',address)
    const selected =
      String(id) === String(selectedAddressId);

    const isDeleting =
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
                  {username}
                </Text>

                <Text style={styles.addressType}>
                  SAVED ADDRESS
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
              ✎  EDIT
            </Text>
          </TouchableOpacity>

          <View style={styles.actionDivider} />

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDelete(address)}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator
                size="small"
                color="#B3261E"
              />
            ) : (
              <Text style={styles.deleteText}>
                ⌫  DELETE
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
