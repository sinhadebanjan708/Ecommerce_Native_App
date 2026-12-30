
import { createSlice } from "@reduxjs/toolkit";


const initialState = {
  session: null,

  token: null,
  refreshToken: null,
  addedCartStatus:false,
  user: null,
  loggedInUser: null,
  variantDetails:[],
  wishlistItemsList: [],
  permissions: [],
  menus: [],
  productVariantBySubCat:[],
  totalAmount:0,
  totalQuantity:0,
  totalItems:0,
  isAuthenticated: false,
  isBootstrapping: true,
  allCartItemsList:[],
  status: "idle",
  loading: true,
  error: null,
  cartItemsCount: 0,
  totalAmountWithTax:0,
  subTotal:0,
  availableUser: null,
  emailId: null,
};

const cartSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {

    storeAllCartItems: (state, action) => {
      state.allCartItemsList = action.payload?.items;
      state.totalAmount = action.payload.subtotal;
      state.totalQuantity = action.payload.total_quantity;
      state.totalItems = action.payload.total_items;
      state.loading = false;    
    },
    storeTotalAmount: (state, action) => {
      state.totalAmountWithTax = action.payload;
    },
    // storeSubTotalAmount
    storeSubTotalAmount: (state, action) => {
      state.subTotal = action.payload;
    },
     setCartItemsCount: (state, action) => {
      state.cartItemsCount = action.payload;
    },
    storeAddedCartStatus: (state, action) => {
      state.addedCartStatus = action.payload;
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
 storeAllCartItems,setCartItemsCount,storeAddedCartStatus,storeTotalAmount,storeSubTotalAmount
} = cartSlice.actions;

export default cartSlice.reducer;
