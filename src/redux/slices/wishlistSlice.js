
import { createSlice } from "@reduxjs/toolkit";


const initialState = {
  wishlistItemsList: [],
  wishlistItemsCount: 0,
  loading: false,
  error: null,
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,

  reducers: {

    storeAllWishlistItems: (state, action) => {
      state.wishlistItemsList = action.payload;
      state.loading = false;
    },
    setWishlistItemsCount: (state, action) => {
      state.wishlistItemsCount = action.payload;
    },
    wishlistToggled: (state, action) => {
      const { variantId, selected, item } = action.payload;
      const id = Number(variantId);
        console.log('dilruba dilnashi__',item,variantId)
      if (selected) {
        const exists = state.wishlistItemsList.some(
          (e) => Number(e.variant_id) === id
        );
        if (!exists) {
          state.wishlistItemsList.push(item ?? { variant_id: id });
        }
      } else {
        state.wishlistItemsList = state.wishlistItemsList.filter(
          (e) => Number(e.variant_id) !== id
        );
      }

      state.wishlistItemsCount = state.wishlistItemsList.length;
    },
  },
});

export const {
 storeAllWishlistItems,setWishlistItemsCount,wishlistToggled
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
