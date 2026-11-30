
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

const EMPTY_ADDRESS = {
  full_name: "",
  address1: "",
  city: "",
  pincode: "",
  state: "",
};

const getAddressId = (address) =>
  address.address_id ?? address.addressId ?? address.id;

const SavedAddresses = ({
  addresses = [],
  selectedAddressId = null,
  onSelect,
  onAdd,
  onUpdate,
  onDelete,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const openAddModal = () => {
    setEditingAddress(null);
    setForm({ ...EMPTY_ADDRESS });
    setModalVisible(true);
  };

  const openEditModal = (address) => {
    setEditingAddress(address);

    setForm({
      full_name: address.full_name || "",
      address1: address.address1 || "",
      city: address.city || "",
      pincode: String(address.pincode || ""),
      state: address.state || "",
    });

    setModalVisible(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalVisible(false);
    setEditingAddress(null);
    setForm({ ...EMPTY_ADDRESS });
  };

  const validateForm = () => {
    const requiredFields = [
      "full_name",
      "address1",
      "city",
      "pincode",
      "state",
    ];

    for (const field of requiredFields) {
      if (!String(form[field] || "").trim()) {
        Alert.alert(
          "Missing information",
          "Please complete all address fields."
        );
        return false;
      }
    }

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      Alert.alert(
        "Invalid pincode",
        "Please enter a valid 6-digit Indian pincode."
      );
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const payload = {
      full_name: form.full_name.trim(),
      address1: form.address1.trim(),
      city: form.city.trim(),
      pincode: form.pincode.trim(),
      state: form.state.trim(),
    };

    try {
      setSaving(true);

      if (editingAddress) {
        await onUpdate?.(getAddressId(editingAddress), payload);
      } else {
        await onAdd?.(payload);
      }

      setModalVisible(false);
      setEditingAddress(null);
      setForm({ ...EMPTY_ADDRESS });

      Alert.alert(
        "Success",
        editingAddress
          ? "Your address has been updated."
          : "Your new address has been saved."
      );
    } catch (error) {
      Alert.alert(
        "Unable to save",
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSelect = async (address) => {
    const id = getAddressId(address);

    try {
      await onSelect?.(id);
    } catch (error) {
      Alert.alert(
        "Unable to select address",
        error?.response?.data?.message ||
          error?.message ||
          "Please try again."
      );
    }
  };

  const confirmDelete = (address) => {
    const id = getAddressId(address);

    Alert.alert(
      "Delete address",
      "Are you sure you want to delete this saved address?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => handleDelete(id),
        },
      ]
    );
  };

  const handleDelete = async (id) => {
    try {
      setDeletingId(id);

      await onDelete?.(id);

      Alert.alert("Deleted", "Your address has been deleted.");
    } catch (error) {
      Alert.alert(
        "Unable to delete",
        error?.response?.data?.message ||
          error?.message ||
          "Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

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

  const renderAddress = (address) => {
    const id = getAddressId(address);
    const selected = String(id) === String(selectedAddressId);
    const isDeleting = deletingId === id;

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
                <Text style={styles.addressIconText}>⌂</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.addressName}>
                  {address.full_name}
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
              {selected && <View style={styles.radioInner} />}
            </View>
          </View>

          <Text style={styles.addressText}>
            {address.address1}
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
            onPress={() => openEditModal(address)}
          >
            <Text style={styles.editText}>✎  EDIT</Text>
          </TouchableOpacity>

          <View style={styles.actionDivider} />

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => confirmDelete(address)}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color="#B3261E" />
            ) : (
              <Text style={styles.deleteText}>⌫  DELETE</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
          <Text style={styles.heading}>Saved Addresses</Text>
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

      {/* ADDRESS LIST */}
      {addresses.length > 0 ? (
        <View style={styles.addressList}>
          {addresses.map(renderAddress)}
        </View>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyIconText}>⌂</Text>
          </View>

          <Text style={styles.emptyTitle}>
            No saved addresses yet
          </Text>

          <Text style={styles.emptySubtitle}>
            Add your delivery address to make checkout quicker.
          </Text>
        </View>
      )}

      {/* ADD ADDRESS */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={openAddModal}
        activeOpacity={0.85}
      >
        <Text style={styles.addIcon}>＋</Text>
        <Text style={styles.addButtonText}>ADD NEW ADDRESS</Text>
      </TouchableOpacity>

      {/* ADD / EDIT MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.keyboardContainer}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalHandle} />

              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.eyebrow}>DELIVERY DETAILS</Text>

                  <Text style={styles.modalTitle}>
                    {editingAddress
                      ? "Edit Address"
                      : "Add New Address"}
                  </Text>

                  <Text style={styles.modalSubtitle}>
                    Enter your complete delivery information.
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={closeModal}
                  disabled={saving}
                >
                  <Text style={styles.closeText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {renderField(
                  "FULL NAME",
                  "full_name",
                  "Enter recipient name"
                )}

                {renderField(
                  "ADDRESS",
                  "address1",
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

                <View style={{ height: 25 }} />
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
};

export default SavedAddresses;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 25,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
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

  addressIconText: {
    color: "#111111",
    fontSize: 23,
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

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 45,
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

  emptyIconText: {
    color: "#111111",
    fontSize: 32,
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

  addButton: {
    height: 54,
    backgroundColor: "#080808",
    borderRadius: 13,
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  addIcon: {
    color: "#FFFFFF",
    fontSize: 20,
    marginRight: 9,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
  },

  // MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },

  keyboardContainer: {
    width: "100%",
    maxHeight: "92%",
  },

  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 25 : 15,
  },

  modalHandle: {
    height: 4,
    width: 42,
    borderRadius: 5,
    backgroundColor: "#D5D5D5",
    alignSelf: "center",
    marginBottom: 24,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },

  modalTitle: {
    color: "#111111",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.8,
  },

  modalSubtitle: {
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

  closeText: {
    color: "#111111",
    fontSize: 13,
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
});
