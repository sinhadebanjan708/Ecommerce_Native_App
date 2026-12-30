
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  SafeAreaView,
  Alert,
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import RazorpayCheckout from "react-native-razorpay";
import { NativeModules } from "react-native";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "../redux/services/cartService";

const RazorpayCheckoutScreen = ({ navigation, route }) => {
  const { orderData } = route.params;

  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("READY");

  const money = (amount) =>
    `₹${Number(amount || 0).toFixed(2)}`;

  console.log('order_data',orderData)
    console.log(
  "Razorpay Native Module:",
  NativeModules.RazorpayCheckout
);
  const handlePayment = useCallback(async () => {
    if (loading || paymentStatus === "SUCCESS") return;

    try {
      setLoading(true);
      setPaymentStatus("PROCESSING");

      // 1. Create Razorpay order on backend
      const createResponse = await createRazorpayOrder(
        orderData.id
      );

      const razorpayData = createResponse;

      if (!razorpayData?.razorpay_order_id || !razorpayData?.razorpay_key_id) {
        throw new Error("Invalid Razorpay order response");
      }
      console.log('razorpay_data',razorpayData)
      console.log("RazorpayCheckout:", RazorpayCheckout);
      console.log("Razorpay open:", RazorpayCheckout?.open);
      // 2. Open native Razorpay checkout
      const options = {
        description: `Payment for ${orderData.order_number}`,
        currency: razorpayData.currency || "INR",
        key: razorpayData.razorpay_key_id,
        amount: Number(razorpayData.amount),
        order_id: razorpayData.razorpay_order_id,

        name: "Elvero",
        theme: {
          color: "#171717",
        },
      };

      console.log("Razorpay object:", RazorpayCheckout);
    console.log("Razorpay open:", RazorpayCheckout?.open);
    console.log("Payment options:", options);

    if (typeof RazorpayCheckout?.open !== "function") {
    throw new Error("Razorpay native checkout is unavailable.");
    }

    const paymentResponse = await RazorpayCheckout.open(options);

      // 3. Verify payment on backend
      const verifyResponse = await verifyRazorpayPayment({
        ecommerceOrderId: orderData.id,
        razorpay_order_id: paymentResponse.razorpay_order_id,
        razorpay_payment_id: paymentResponse.razorpay_payment_id,
        razorpay_signature: paymentResponse.razorpay_signature,
      });

      if (!verifyResponse.status) {
        throw new Error(
          verifyResponse.message || "Payment verification failed"
        );
      }

      // 4. Payment verified successfully
      setPaymentStatus("SUCCESS");

      navigation.replace("OrderSuccessScreen", {
        orderId: orderData.id,
        orderNumber: orderData.order_number,
      });
      console.log('need to redirect to the Order Successfull Page')
    } catch (error) {
      console.log("Razorpay Payment Error:", error);

      const description =
        error?.description ||
        error?.response?.data?.message ||
        error?.message ||
        "Unable to complete payment.";

      setPaymentStatus("FAILED");

      Alert.alert(
        "Payment Failed",
        description,
        [
          {
            text: "Try Again",
            onPress: () => setPaymentStatus("READY"),
          },
          {
            text: "Go Back",
            style: "cancel",
            onPress: () => navigation.goBack(),
          },
        ]
      );

    } finally {
      setLoading(false);
    }
  }, [loading, paymentStatus, orderData, navigation]);

  return (
    <SafeAreaView style={styles.container}>
      {/* <View style={styles.header}>
        <Pressable
          disabled={loading}
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={23} color="#171717" />
        </Pressable>

        <Text style={styles.headerTitle}>Payment</Text>
      </View> */}

      <View style={styles.content}>

        <View style={styles.iconContainer}>
          <Ionicons
            name="shield-checkmark-outline"
            size={38}
            color="#171717"
          />
        </View>

        <Text style={styles.title}>Complete your payment</Text>

        <Text style={styles.subtitle}>
          Your order is almost ready. Complete the payment securely
          using Razorpay.
        </Text>

        <View style={styles.orderCard}>
          <Text style={styles.label}>ORDER NUMBER</Text>
          <Text style={styles.orderNumber}>
            {orderData.order_number}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.label}>TOTAL AMOUNT</Text>
          <Text style={styles.amount}>
            {money(orderData.total_amount)}
          </Text>

          <View style={styles.paymentMethod}>
            <Ionicons
              name="card-outline"
              size={20}
              color="#171717"
            />
            <Text style={styles.paymentMethodText}>
              Razorpay Secure Payment
            </Text>
          </View>
        </View>

        <View style={styles.securityInfo}>
          <Ionicons
            name="lock-closed"
            size={17}
            color="#228B55"
          />
          <Text style={styles.securityText}>
            Your payment is protected by secure encryption.
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          disabled={loading}
          onPress={handlePayment}
          style={({ pressed }) => [
            styles.payButton,
            loading && styles.disabledButton,
            pressed && !loading && styles.pressedButton,
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color="#FFFFFF"
              />

              <Text style={styles.payButtonText}>
                Pay {money(orderData.total_amount)}
              </Text>
            </>
          )}
        </Pressable>

        <Text style={styles.footerText}>
          Powered by Razorpay
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default RazorpayCheckoutScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },

  backButton: {
    padding: 5,
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#171717",
    marginLeft: 16,
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 35,
  },

  iconContainer: {
    height: 76,
    width: 76,
    borderRadius: 38,
    backgroundColor: "#F3F3F3",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 22,
  },

  title: {
    fontSize: 23,
    fontWeight: "800",
    color: "#171717",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: "#777777",
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 30,
  },

  orderCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },

  label: {
    fontSize: 11,
    color: "#888888",
    fontWeight: "700",
    letterSpacing: 1,
  },

  orderNumber: {
    fontSize: 15,
    fontWeight: "700",
    color: "#171717",
    marginTop: 7,
  },

  divider: {
    height: 1,
    backgroundColor: "#E8E8E8",
    marginVertical: 20,
  },

  amount: {
    fontSize: 28,
    fontWeight: "800",
    color: "#171717",
    marginTop: 8,
  },

  paymentMethod: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 22,
    gap: 9,
  },

  paymentMethodText: {
    fontSize: 13,
    color: "#444444",
    fontWeight: "600",
  },

  securityInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 24,
  },

  securityText: {
    color: "#777777",
    fontSize: 12,
  },

  footer: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 20,
  },

  payButton: {
    height: 54,
    backgroundColor: "#171717",
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },

  disabledButton: {
    opacity: 0.6,
  },

  pressedButton: {
    opacity: 0.85,
  },

  payButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  footerText: {
    fontSize: 12,
    color: "#999999",
    textAlign: "center",
    marginTop: 12,
  },
});
