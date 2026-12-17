
import { createSlice } from "@reduxjs/toolkit";
import { wishlistToggled } from "./wishlistSlice"; 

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
// Lists can be a plain array or an API envelope, so handle every shape
// that extractVariants() in your screen handles.
const patchList = (list, variantId, selected) => {
  if (!Array.isArray(list)) return;
  list.forEach((v) => {
    if (Number(v?.id) === variantId) v.wishlistSelected = selected;
  });
};

const patchContainer = (container, variantId, selected) => {
  if (!container) return;
  if (Array.isArray(container)) {
    patchList(container, variantId, selected);
    return;
  }
  patchList(container.variants, variantId, selected);
  patchList(container.data?.variants, variantId, selected);
  patchList(container.data?.data?.variants, variantId, selected);
  patchList(container.data, variantId, selected); // no-op unless it's an array
};

const categorySlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
   extraReducers: (builder) => {
    builder.addCase(wishlistToggled, (state, action) => {
      const variantId = Number(action.payload.variantId);
      const { selected } = action.payload;

      patchContainer(state.productVariantBySubCat, variantId, selected);
      patchContainer(state.allProductVariantsList, variantId, selected);
      patchContainer(state.allProductVariant, variantId, selected);
    });
  },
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
