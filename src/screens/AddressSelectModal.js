import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";
import * as SecureStore from "expo-secure-store";
import * as actions from "../redux/actions";

const SELECTED_ADDRESS_KEY = "elvero_selected_address";

export const getAddressId = (a) => a?.address_id ?? a?.addressId ?? a?.id;

const getList = (result) => {
  if (result?.success === false || result?.meta?.requestStatus === "rejected") {
    return null;
  }
  const res = result?.payload ?? result;
  return (
    [res, res?.addresses, res?.data, res?.data?.addresses].find(Array.isArray) ??
    null
  );
};

export default function AddressSelectModal({
  visible,
  selectedId,
  onClose,
  onSelect,
}) {
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");

  // Load the addresses each time the sheet opens
  useEffect(() => {
    if (!visible) return;
    let active = true;

    (async () => {
      setLoading(true);
      setError("");
      try {
        const list = getList(await dispatch(actions.viewAddressList()));
        if (!list) throw new Error();
        if (active) setAddresses(list);
      } catch {
        if (active) setError("Couldn't load addresses. Close and try again.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [visible, dispatch]);

  const handlePick = async (address) => {
    const id = getAddressId(address);
    if (String(id) === String(selectedId)) {
      onClose();
      return;
    }

    setSavingId(id);
    setError("");
    try {
      const result = await dispatch(actions.setUserAddress(id));
      if (!result?.success) throw new Error(result?.message);

      await SecureStore.setItemAsync(SELECTED_ADDRESS_KEY, String(id));
      await SecureStore.setItemAsync("user-address", JSON.stringify(address));

      onSelect(address);
      onClose();
    } catch (e) {
      setError(e?.message || "Couldn't select this address. Try again.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Select delivery address</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#161616" />
            </Pressable>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {loading ? (
            <ActivityIndicator style={styles.loader} color="#A94720" />
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {addresses.length === 0 && !error ? (
                <Text style={styles.empty}>No saved addresses yet.</Text>
              ) : null}

              {addresses.map((item) => {
                const id = getAddressId(item);
                const selected = String(id) === String(selectedId);

                return (
                  <Pressable
                    key={String(id)}
                    style={[styles.card, selected && styles.cardSelected]}
                    onPress={() => handlePick(item)}
                    disabled={savingId !== null}
                  >
                    <View style={styles.info}>
                      <Text style={styles.name}>{item.full_name}</Text>
                      <Text style={styles.line}>{item.address_line1}</Text>
                      <Text style={styles.line}>
                        {item.city}, {item.state} - {item.pincode}
                      </Text>
                    </View>

                    {savingId === id ? (
                      <ActivityIndicator color="#A94720" />
                    ) : (
                      <Ionicons
                        name={selected ? "checkmark-circle" : "ellipse-outline"}
                        size={24}
                        color={selected ? "#A94720" : "#8C9294"}
                      />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    maxHeight: "75%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D5D5D9",
    marginBottom: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: { fontSize: 18, fontWeight: "700", color: "#161616" },
  error: { color: "#B3261E", marginBottom: 10 },
  loader: { marginVertical: 40 },
  empty: { textAlign: "center", color: "#85898B", marginVertical: 30 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: "#E3E3E6",
    marginBottom: 10,
  },
  cardSelected: { borderColor: "#A94720", backgroundColor: "#F7E4DD" },
  info: { flex: 1, paddingRight: 10 },
  name: { fontSize: 15, fontWeight: "600", color: "#161616", marginBottom: 3 },
  line: { fontSize: 13, lineHeight: 20, color: "#5E6265" },
});