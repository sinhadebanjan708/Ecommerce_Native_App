import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  getWishlistItemsCount,
  getCartItemsCount,
  saveWishlistItemsCount,
  saveCartItemsCount,
} from "../utils/storage";

import { setWishlistItemsCount } from "../redux/slices/wishlistSlice";
import { setCartItemsCount } from "../redux/slices/cartSlice";

export default function CountsPersistence() {
  const dispatch = useDispatch();
  const [hydrated, setHydrated] = useState(false);

  const wishlistItemsCount = useSelector(
    (state) => state.wishlist.wishlistItemsCount
  );

  const cartItemsCount = useSelector(
    (state) => state.cart.cartItemsCount
  );
useEffect(() => {
  const restoreCounts = async () => {
    try {
      const [wishlistCount, cartCount] = await Promise.all([
        getWishlistItemsCount(),
        getCartItemsCount(),
      ]);

      console.log("SAVED WISHLIST COUNT:", wishlistCount);
      console.log("SAVED CART COUNT:", cartCount);

      dispatch(setWishlistItemsCount(wishlistCount));
      dispatch(setCartItemsCount(cartCount));

    } catch (error) {
      console.log("COUNT RESTORE ERROR:", error);
    } finally {
      setHydrated(true);
    }
  };

  restoreCounts();
}, [dispatch]);
  useEffect(() => {
    const restoreCounts = async () => {
      try {
        const [wishlistCount, cartCount] = await Promise.all([
          getWishlistItemsCount(),
          getCartItemsCount(),
        ]);

        dispatch(setWishlistItemsCount(wishlistCount));
        dispatch(setCartItemsCount(cartCount));
      } catch (error) {
        console.log("Unable to restore item counts:", error);
      } finally {
        setHydrated(true);
      }
    };

    restoreCounts();
  }, [dispatch]);

  useEffect(() => {
    if (!hydrated) return;
    saveWishlistItemsCount(wishlistItemsCount);
  }, [wishlistItemsCount, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveCartItemsCount(cartItemsCount);
  }, [cartItemsCount, hydrated]);

  return null;
}