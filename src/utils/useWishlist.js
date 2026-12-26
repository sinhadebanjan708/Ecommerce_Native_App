import { useCallback, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as actions from "../redux/actions"
// import your actions as you do in your screens

export default function useWishlist(categoryId, subcategoryId) {
  const dispatch = useDispatch();
  const wishlistItems = useSelector(s => s.wishlist.wishlistItemsList);
  const pendingRef = useRef(new Set());

  useEffect(() => {
    dispatch(actions.fetchAllWishlistItems());
  }, [dispatch]);

  const findItem = useCallback(
    (variantId) => wishlistItems.find(e => Number(e.variant_id) === Number(variantId)),
    [wishlistItems]
  );

  const toggleWishlist = useCallback(async (variantId) => {
    const id = Number(variantId);
    if (!id || pendingRef.current.has(id)) return;
    pendingRef.current.add(id);

    try {
      const existing = findItem(id);
      const response = await dispatch(
        existing
          ? actions.deleteWishlistItem(existing)
          : actions.addItemstoWishlist(id, categoryId, subcategoryId)
      );
      if (!response?.success) console.log("Wishlist failed:", response?.message);
    } finally {
      pendingRef.current.delete(id);
    }
  }, [dispatch, findItem, categoryId, subcategoryId]);

  return {
    isWishlisted: (variantId) => Boolean(findItem(variantId)),
    toggleWishlist,
  };
}