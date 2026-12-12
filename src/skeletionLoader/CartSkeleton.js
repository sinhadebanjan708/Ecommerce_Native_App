
import React, { useEffect, useRef } from "react";

import {
  View,
  StyleSheet,
  Animated,
  SafeAreaView,
} from "react-native";

// Reusable animated skeleton block
function Bone({
  width,
  height,
  radius = 8,
  style,
  opacity,
}) {
  return (
    <Animated.View
      style={[
        styles.bone,
        {
          width,
          height,
          borderRadius: radius,
          opacity,
        },
        style,
      ]}
    />
  );
}

export default function CartSkeleton() {
  const animatedValue = useRef(
    new Animated.Value(0.35)
  ).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue;

  // --------------------------------------------
  // HEADER SKELETON
  // --------------------------------------------

  const HeaderSkeleton = () => (
    <View style={styles.header}>
      <View style={styles.headerSide} />

      <View style={styles.headerTitle}>
        <Bone width={75} height={17} opacity={opacity} />
        <Bone
          width={43}
          height={17}
          style={{ marginTop: 4 }}
          opacity={opacity}
        />
      </View>

      <View style={styles.headerActions}>
        <Bone
          width={23}
          height={23}
          radius={12}
          opacity={opacity}
        />

        <Bone
          width={23}
          height={23}
          radius={12}
          opacity={opacity}
        />

        <Bone
          width={33}
          height={33}
          radius={18}
          opacity={opacity}
        />
      </View>
    </View>
  );

  // --------------------------------------------
  // SHIPPING CARD SKELETON
  // --------------------------------------------

  const ShippingSkeleton = () => (
    <View style={styles.shippingCard}>
      <View style={styles.shippingTop}>
        <Bone width={155} height={20} opacity={opacity} />
        <Bone
          width={92}
          height={17}
          radius={12}
          opacity={opacity}
        />
      </View>

      <Bone
        width="85%"
        height={14}
        style={{ marginTop: 10 }}
        opacity={opacity}
      />

      <Bone
        width="100%"
        height={8}
        radius={8}
        style={{ marginTop: 10 }}
        opacity={opacity}
      />

      <View style={styles.shippingBottom}>
        <Bone width={92} height={12} opacity={opacity} />
        <Bone width={75} height={12} opacity={opacity} />
      </View>
    </View>
  );

  // --------------------------------------------
  // CART PRODUCT SKELETON
  // --------------------------------------------

  const CartProductSkeleton = () => (
    <View style={styles.cartProduct}>
      <Bone
        width={96}
        height={128}
        radius={16}
        opacity={opacity}
      />

      <View style={styles.cartProductDetails}>
        <View style={styles.productTop}>
          <Bone width={105} height={10} opacity={opacity} />
          <Bone
            width={16}
            height={16}
            radius={4}
            opacity={opacity}
          />
        </View>

        <View style={styles.productMiddle}>
          <Bone
            width="95%"
            height={17}
            opacity={opacity}
          />
          <Bone
            width="68%"
            height={17}
            style={{ marginTop: 5 }}
            opacity={opacity}
          />
          <Bone
            width="60%"
            height={12}
            style={{ marginTop: 6 }}
            opacity={opacity}
          />
        </View>

        <View style={styles.productBottom}>
          <Bone width={65} height={18} opacity={opacity} />
          <Bone
            width={90}
            height={33}
            radius={18}
            opacity={opacity}
          />
        </View>
      </View>
    </View>
  );

  // --------------------------------------------
  // PROMOTION SKELETON
  // --------------------------------------------

  const PromoSkeleton = () => (
    <View style={styles.promoCard}>
      <Bone width={145} height={10} opacity={opacity} />

      <View style={styles.promoInputRow}>
        <Bone
          flex={1}
          height={44}
          radius={25}
          opacity={opacity}
        />

        <Bone
          width={92}
          height={44}
          radius={25}
          opacity={opacity}
        />
      </View>

      <Bone
        width="100%"
        height={29}
        radius={20}
        style={{ marginTop: 9 }}
        opacity={opacity}
      />
    </View>
  );

  // --------------------------------------------
  // ORDER SUMMARY SKELETON
  // --------------------------------------------

  const SummarySkeleton = () => (
    <View style={styles.summaryCard}>
      <Bone
        width={130}
        height={19}
        style={{ marginBottom: 15 }}
        opacity={opacity}
      />

      {[1, 2, 3, 4].map((item) => (
        <View style={styles.summaryRow} key={item}>
          <Bone
            width={item === 4 ? 125 : 85}
            height={13}
            opacity={opacity}
          />

          <Bone
            width={item === 2 ? 65 : 55}
            height={13}
            opacity={opacity}
          />
        </View>
      ))}

      <View style={styles.summaryDivider} />

      <View style={styles.summaryTotal}>
        <View>
          <Bone width={55} height={21} opacity={opacity} />
          <Bone
            width={125}
            height={11}
            style={{ marginTop: 5 }}
            opacity={opacity}
          />
        </View>

        <Bone width={105} height={31} opacity={opacity} />
      </View>
    </View>
  );

  // --------------------------------------------
  // WISHLIST SKELETON
  // --------------------------------------------

  const WishlistProductSkeleton = () => (
    <View style={styles.wishlistCard}>
      <Bone
        width="100%"
        height={205}
        radius={17}
        opacity={opacity}
      />

      <Bone
        width="75%"
        height={9}
        style={{ marginTop: 9 }}
        opacity={opacity}
      />

      <Bone
        width="90%"
        height={13}
        style={{ marginTop: 6 }}
        opacity={opacity}
      />

      <View style={styles.wishlistBottom}>
        <Bone width={45} height={17} opacity={opacity} />
        <Bone
          width={85}
          height={23}
          radius={15}
          opacity={opacity}
        />
      </View>
    </View>
  );

  // --------------------------------------------
  // MAIN SKELETON
  // --------------------------------------------

  return (
    <SafeAreaView
      style={styles.screen}
      edges={["top", "left", "right"]}
    >
      <HeaderSkeleton />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <ShippingSkeleton />

        {/* BAG TITLE */}
        <View style={styles.sectionHeading}>
          <View style={styles.titleGroup}>
            <Bone width={82} height={22} opacity={opacity} />
            <Bone width={52} height={12} opacity={opacity} />
          </View>

          <Bone width={95} height={10} opacity={opacity} />
        </View>

        {/* CART PRODUCTS */}
        <CartProductSkeleton />
        <CartProductSkeleton />

        <PromoSkeleton />

        <SummarySkeleton />

        {/* WISHLIST TITLE */}
        <View style={styles.wishlistHeading}>
          <Bone width={180} height={22} opacity={opacity} />
          <Bone width={45} height={10} opacity={opacity} />
        </View>

        {/* WISHLIST PRODUCTS */}
        <View style={styles.wishlistGrid}>
          <WishlistProductSkeleton />
          <WishlistProductSkeleton />
        </View>

        {/* TRUST BADGES */}
        <View style={styles.trustRow}>
          <View style={styles.trustCard}>
            <Bone
              width={22}
              height={22}
              radius={12}
              opacity={opacity}
            />

            <View>
              <Bone width={105} height={15} opacity={opacity} />
              <Bone
                width={100}
                height={11}
                style={{ marginTop: 4 }}
                opacity={opacity}
              />
            </View>
          </View>

          <View style={styles.trustCard}>
            <Bone
              width={22}
              height={22}
              radius={12}
              opacity={opacity}
            />

            <View>
              <Bone width={75} height={15} opacity={opacity} />
              <Bone
                width={100}
                height={11}
                style={{ marginTop: 4 }}
                opacity={opacity}
              />
            </View>
          </View>
        </View>

        <View style={{ height: 15 }} />
      </Animated.ScrollView>

      {/* FIXED CHECKOUT FOOTER */}
      <View style={styles.checkoutFooter}>
        <View style={styles.checkoutTotal}>
          <Bone width={90} height={10} opacity={opacity} />
          <Bone
            width={100}
            height={27}
            style={{ marginTop: 5 }}
            opacity={opacity}
          />
        </View>

        <Bone
          flex={1.45}
          height={51}
          radius={28}
          opacity={opacity}
        />
      </View>
    </SafeAreaView>
  );
}

// --------------------------------------------
// STYLES
// --------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8F8FA",
  },

  bone: {
    backgroundColor: "#DCDDE1",
    overflow: "hidden",
  },

  // HEADER

  header: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#EEEEEE",
  },

  headerSide: {
    width: 42,
  },

  headerTitle: {
    alignItems: "center",
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  // SCROLL

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 15,
  },

  // SHIPPING

  shippingCard: {
    backgroundColor: "#F0F0F2",
    borderRadius: 27,
    padding: 13,
    marginBottom: 17,
  },

  shippingTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  shippingBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 7,
  },

  // SECTION TITLE

  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  // CART PRODUCT

  cartProduct: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 26,
    padding: 10,
    marginBottom: 9,
    minHeight: 151,
    gap: 12,
  },

  cartProductDetails: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: 2,
  },

  productTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  productMiddle: {
    flex: 1,
    justifyContent: "center",
  },

  productBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  // PROMO

  promoCard: {
    backgroundColor: "#F0F0F2",
    borderRadius: 28,
    padding: 12,
    marginTop: 10,
    marginBottom: 18,
  },

  promoInputRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 8,
  },

  // SUMMARY

  summaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    padding: 13,
    marginBottom: 32,
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  summaryDivider: {
    height: 1,
    backgroundColor: "#EEEEEE",
    marginVertical: 10,
  },

  summaryTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  // WISHLIST

  wishlistHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  wishlistGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 27,
  },

  wishlistCard: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 23,
    padding: 4,
    overflow: "hidden",
  },

  wishlistBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },

  // TRUST

  trustRow: {
    flexDirection: "row",
    gap: 8,
  },

  trustCard: {
    flex: 1,
    backgroundColor: "#F0F0F2",
    borderRadius: 25,
    paddingHorizontal: 9,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  // CHECKOUT

  checkoutFooter: {
    minHeight: 78,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 0.5,
    borderTopColor: "#EAEAEA",
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -3 },
  },

  checkoutTotal: {
    flex: 1,
  },
});
