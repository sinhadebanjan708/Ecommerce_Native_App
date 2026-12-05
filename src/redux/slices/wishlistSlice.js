
import { createSlice } from "@reduxjs/toolkit";


const initialState = {
  session: null,

  token: null,
  refreshToken: null,

  user: null,
  loggedInUser: null,
  variantDetails:[],
  departmentList: [],
  permissions: [],
  menus: [],
  productVariantBySubCat:[],
  isAuthenticated: false,
  isBootstrapping: true,
  allProductVariantsList:[],
  status: "idle",
  loading: false,
  error: null,

  availableUser: null,
  emailId: null,
};

const wishlistSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {

    storeDepartmentList: (state, action) => {
      state.departmentList = action.payload;
      state.loading = false;
    },
    storeProductVariantSubcat: (state, action) =>{
       state.productVariantBySubCat = action.payload?.variants
    },
    storeAllProducts: (state,action)=>{
        state.allProductList = action.payload.products
    },
    storeAllProductVariantsByCat: (state,action)=>{
        state.allProductVariantsList = action.payload?.variants
    },
    storeProductVariantProdVariantId: (state,action)=>{
        state.variantDetails = action.payload
    },
  },
});

export const {
 storeProductVariantProdVariantId,storeDepartmentList,storeProductVariantSubcat,storeAllProducts,storeAllProductVariantsByCat
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
