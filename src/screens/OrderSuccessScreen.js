
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  StatusBar,
  Dimensions,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

const { height } = Dimensions.get("window");

const OrderSuccessScreen = ({ navigation, route }) => {
  const { orderId, orderNumber, deliveryDate } = route.params || {};

  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 750,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 65,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleMyOrder = () => {
    navigation.navigate("MyOrdersScreen", {
      orderId,
    });
  };

  const handleContinueShopping = () => {
    navigation.navigate("ShopHome");
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#171717"
        barStyle="light-content"
      />

      <Animated.View
        style={[
          styles.content,
          {
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.handle} />

        {/* Success Illustration */}
        <Animated.View
          style={[
            styles.successCircle,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.innerCircle}>
            <Ionicons
              name="bag-handle-outline"
              size={65}
              color="#171717"
            />
          </View>

          <View style={styles.checkBadge}>
            <Ionicons
              name="checkmark"
              size={35}
              color="#FFFFFF"
            />
          </View>
        </Animated.View>

        {/* Success Message */}
        <Animated.View
          style={{ opacity: fadeAnim, alignItems: "center" }}
        >
          <Text style={styles.title}>
            Thank you!
          </Text>

          <Text style={styles.subtitle}>
            for shopping with us!
          </Text>

          <Text style={styles.description}>
            Your order has been placed successfully.
            {"\n"}
            We'll keep you updated.
          </Text>
        </Animated.View>

        {/* Order Information */}
        <Animated.View
          style={[styles.orderInfo, { opacity: fadeAnim }]}
        >
          <View style={styles.deliveryIcon}>
            <Ionicons
              name="car-outline"
              size={36}
              color="#171717"
            />
          </View>

          <View style={styles.deliveryDetails}>
            <Text style={styles.deliveryLabel}>
              Expected Delivery Date
            </Text>

            <Text style={styles.deliveryDate}>
              {deliveryDate || "Coming soon"}
            </Text>
          </View>
        </Animated.View>

        {/* Order Number */}
        {orderNumber ? (
          <Text style={styles.orderNumber}>
            Order ID: {orderNumber}
          </Text>
        ) : null}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleMyOrder}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryButtonText}>
              My Order
            </Text>

            <Ionicons
              name="arrow-forward"
              size={22}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleContinueShopping}
            activeOpacity={0.85}
          >
            <Text style={styles.secondaryButtonText}>
              Continue Shopping
            </Text>

            <Ionicons
              name="arrow-forward"
              size={22}
              color="#171717"
            />
          </TouchableOpacity>
        </View>

      </Animated.View>
    </View>
  );
};

export default OrderSuccessScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#171717",
    justifyContent: "flex-end",
  },

  content: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    paddingHorizontal: 25,
    paddingTop: 15,
    paddingBottom: 35,
    alignItems: "center",
    minHeight: height * 0.86,
    justifyContent: "space-evenly",
  },

  handle: {
    width: 65,
    height: 5,
    borderRadius: 10,
    backgroundColor: "#DADCE2",
    marginBottom: 15,
  },

  successCircle: {
    width: 145,
    height: 145,
    borderRadius: 75,
    backgroundColor: "#E8F7EC",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },

  innerCircle: {
    width: 110,
    height: 110,
    borderRadius: 60,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  checkBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 48,
    height: 48,
    borderRadius: 25,
    backgroundColor: "#28A745",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#FFFFFF",
  },

  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#171717",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "#171717",
    marginTop: 2,
  },

  description: {
    fontSize: 15,
    color: "#777984",
    textAlign: "center",
    lineHeight: 23,
    marginTop: 17,
  },

  orderInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F3F6",
    borderRadius: 22,
    paddingVertical: 22,
    paddingHorizontal: 15,
    width: "100%",
  },

  deliveryIcon: {
    width: 65,
    alignItems: "center",
    justifyContent: "center",
  },

  deliveryDetails: {
    flex: 1,
    borderLeftWidth: 1,
    borderLeftColor: "#C8C9CE",
    paddingLeft: 18,
    marginLeft: 10,
  },

  deliveryLabel: {
    fontSize: 14,
    color: "#555762",
    marginBottom: 5,
  },

  deliveryDate: {
    fontSize: 17,
    fontWeight: "800",
    color: "#171717",
  },

  orderNumber: {
    fontSize: 13,
    color: "#777984",
    marginTop: -5,
  },

  buttonContainer: {
    width: "100%",
    gap: 14,
  },

  primaryButton: {
    height: 58,
    backgroundColor: "#171717",
    borderRadius: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 12,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  secondaryButton: {
    height: 58,
    borderWidth: 1.5,
    borderColor: "#171717",
    borderRadius: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 12,
  },

  secondaryButtonText: {
    color: "#171717",
    fontSize: 16,
    fontWeight: "700",
  },
});
