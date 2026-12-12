
import { createSlice } from "@reduxjs/toolkit";


const initialState = {
  session: null,

  token: null,
  refreshToken: null,

  user: null,
  loggedInUser: null,
  variantDetails:[],
  wishlistItemsList: [],
  permissions: [],
  menus: [],
  productVariantBySubCat:[],
  isAuthenticated: false,
  isBootstrapping: true,
  allProductVariantsList:[],
  status: "idle",
  loading: false,
  error: null,
  wishlistItemsCount: 0,
  availableUser: null,
  emailId: null,
};

const wishlistSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {

    storeAllWishlistItems: (state, action) => {
      state.wishlistItemsList = action.payload;
      state.loading = false;
    },
    setWishlistItemsCount: (state, action) => {
      state.wishlistItemsCount = action.payload;
    },
    // storeProductVariantSubcat: (state, action) =>{
    //    state.productVariantBySubCat = action.payload?.variants
    // },
    // storeAllProducts: (state,action)=>{
    //     state.allProductList = action.payload.products
    // },
    // storeAllProductVariantsByCat: (state,action)=>{
    //     state.allProductVariantsList = action.payload?.variants
    // },
    // storeProductVariantProdVariantId: (state,action)=>{
    //     state.variantDetails = action.payload
    // },
  },
});

export const {
 storeAllWishlistItems,setWishlistItemsCount
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
