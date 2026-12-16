
import { createSlice } from "@reduxjs/toolkit";


const initialState = {
  session: null,

  token: null,
  refreshToken: null,
  subcategoryList:[],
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
  allProductVariant:[],
  availableUser: null,
  emailId: null,
  subcategoryId:null,
  categoryId:null
};

const categorySlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    // loginSuccess: (state, action) => {
    //   const session = action.payload;

    //   state.session = session;
    //     console.log('GTA 6',session)
    //   state.token = session.accessToken;
    //   state.refreshToken = session.refreshToken;
    //   state.accessToken = session.accessToken;

    //   state.user = session.user;
    //   state.loggedInUser = session.user;

    //   state.address = session.addresses;
    //   state.permissions = session.permissions ?? [];
    //   state.menus = session.menus ?? [];

    //   state.isAuthenticated = true;
    //   state.isBootstrapping = false;

    //   state.status = "succeeded";
    //   state.loading = false;
    //   state.error = null;
    // },

    // restoreSessionSuccess: (state, action) => {
    //   const session = action.payload;

    //   state.session = session;

    //   state.token = session?.accessToken ?? null;
    //   state.refreshToken = session?.refreshToken ?? null;

    //   state.user = session?.user ?? null;
    //   state.loggedInUser = session?.user ?? null;

    //   state.address = session?.address ?? null;
    //   state.permissions = session?.permissions ?? [];
    //   state.menus = session?.menus ?? [];

    //   state.isAuthenticated = Boolean(session?.accessToken);
    //   state.isBootstrapping = false;
    // },

    // checkUserAvailable: (state, action) => {
    //   state.availableUser = action.payload;
    // },

    storeDepartmentList: (state, action) => {
      state.departmentList = action.payload;
      state.loading = false;
    },
    storeProductVariantSubcat: (state, action) =>{
       state.productVariantBySubCat = action.payload?.variants
       state.subcategoryId = action.payload?.subcategoryId
        state.allProductVariantsList = []
         state.allProductVariant = []
    },
    storeAllProducts: (state,action)=>{
        state.allProductList = action.payload.products
    },
    storeAllProductVariantsByCat: (state,action)=>{
        state.allProductVariantsList = action.payload?.variants
        state.categoryId = action.payload?.categoryId
         state.allProductVariant = []
        state.productVariantBySubCat = []
    },
    storeProductVariantProdVariantId: (state,action)=>{
        state.variantDetails = action.payload
    },
    storeSubcategoryList:(state,action)=>{
        state.subcategoryList = action.payload.content
    },
    storeProductVariantbyProductId:(state,action)=>{
        state.allProductVariant = action.payload?.variants
        state.productVariantBySubCat = []
         state.allProductVariantsList = []
    },
  },
});

export const {
storeProductVariantbyProductId, storeSubcategoryList,storeProductVariantProdVariantId,storeDepartmentList,storeProductVariantSubcat,storeAllProducts,storeAllProductVariantsByCat
} = categorySlice.actions;

export default categorySlice.reducer;
