
import {
  fetchByDeptIdBrowse,
  fetchVaraintBySubcategoryId,
  fetchallProducts,
  fetchallProductVariantsBycatId,
  fetchVaraintByProductIdVariantId,
  fetchAllSubcategoriesService,
  fetchProductVariantsByProductId,
} from "../services/categoriesService";

import {
  storeDepartmentList,
  storeProductVariantSubcat,
  storeAllProducts,
  storeAllProductVariantsByCat,
  storeProductVariantProdVariantId,
  storeSubcategoryList,
  storeProductVariantbyProductId
} from "../slices/categoriesSlice";

import {
  globalLoaderOpen,
  globalLoaderClose,
} from "../slices/globalSlice";

// Send OTP
export const fetchAllProducts = () => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await fetchallProducts();
    console.log('akdam karak__',response)
    dispatch(storeAllProducts(response.data))

    return {
      success: true,
      data: response,
    };
  } catch (err) {
      dispatch(globalLoaderClose());
    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to fetch Departments",
    };
  }finally{
    dispatch(globalLoaderClose());
  }
};
export const fetchAllProductVariantByCategoryId = (categoryId) => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await fetchallProductVariantsBycatId(categoryId);
    console.log('akdam karak prod variants__',response)
    dispatch(storeAllProductVariantsByCat(response.data))

    return {
      success: true,
      data: response,
    };
  } catch (err) {
      dispatch(globalLoaderClose());
    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to fetch Departments",
    };
  }finally{
    dispatch(globalLoaderClose());
  }
};

export const fetchBrowserByDeptId = (deptId) => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await fetchByDeptIdBrowse(deptId);
    console.log('akdam karak__',response)
    dispatch(storeDepartmentList(response.data))

    return {
      success: true,
      data: response,
    };
  } catch (err) {
      dispatch(globalLoaderClose());
    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to fetch Departments",
    };
  }finally{
    dispatch(globalLoaderClose());
  }
};

export const fetchProductVariantBySubCategory = (subcategoryId) => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await fetchVaraintBySubcategoryId(subcategoryId);
    console.log('akdam karak__',response)
    dispatch(storeProductVariantSubcat(response.data))

    return {
      success: true,
      data: response,
    };
  } catch (err) {
      dispatch(globalLoaderClose());
    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to fetch Departments",
    };
  }finally{
    dispatch(globalLoaderClose());
  }
};

export const fetchProductVariantByProductandVariantId = (productId,VariantId) => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await fetchVaraintByProductIdVariantId(productId,VariantId);
    console.log('akdam karak__',response)
    dispatch(storeProductVariantProdVariantId(response.data))

    return {
      success: true,
      data: response,
    };
  } catch (err) {
      dispatch(globalLoaderClose());
    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to fetch Departments",
    };
  }finally{
    dispatch(globalLoaderClose());
  }
};

export const fetchProductVariantByProductId = (productId) => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await fetchProductVariantsByProductId(productId);
    console.log('Product Variants by productId',response)
    dispatch(storeProductVariantbyProductId(response.data))

    return {
      success: true,
      data: response,
    };
  } catch (err) {
      dispatch(globalLoaderClose());
    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to fetch Departments",
    };
  }finally{
    dispatch(globalLoaderClose());
  }
};
export const fetchAllSubcategorylist = () => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await fetchAllSubcategoriesService();
    console.log('akdam karak__',response)
    dispatch(storeSubcategoryList(response.data))

    return {
      success: true,
      data: response,
    };
  } catch (err) {
      dispatch(globalLoaderClose());
    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to fetch Departments",
    };
  }finally{
    dispatch(globalLoaderClose());
  }
};
// // Verify OTP
// export const viewAddressList = () => async (dispatch) => {
//   try {
//     const response = await addressListService();

//     console.log('view all address',response)

//     // dispatch(storeAddressList(response));

//     return {
//       success: true,
//       data: response,
//     };
//   } catch (err) {
//     return {
//       success: false,
//       message:
//         err?.response?.data?.message ||
//         err?.message ||
//         "OTP verification failed",
//     };
//   }
// };


// export const updateAddress = (addressId, payload) => async (dispatch) => {
//   try {
//     const response = await updateAddressListService(addressId, payload);

//     console.log('view edited address',response)

//     // dispatch(storeAddressList(response));

//     return {
//       success: true,
//       data: response,
//     };
//   } catch (err) {
//     return {
//       success: false,
//       message:
//         err?.response?.data?.message ||
//         err?.message ||
//         "OTP verification failed",
//     };
//   }
// };

// // Check existing user
// export const setUserAddress = (addressId) => async (dispatch) => {
//   try {
//     const response = await setSelectedAddress(addressId);

//     const message = response?.message;

//     // dispatch(checkUserAvailable(message));

//     return {
//       success: true,
//       message,
//       data: response,
//     };
//   } catch (err) {
//       throw err;
//   }
// };

// // Check user and send OTP
// export const deleteAddress = (addressId) => async (dispatch) => {
//   dispatch(globalLoaderOpen());

//   try {
//     const response = await deleteAddressService(addressId);

//     return {
//       success: true,
//       message: response?.message || "Address deleted successfully",
//       data: response?.data ?? response,
//     };
//   } catch (error) {
//     return {
//       success: false,
//       message:
//         error?.response?.data?.message ||
//         error?.message ||
//         "Address delete failed",
//     };
//   } finally {
//     dispatch(globalLoaderClose());
//   }
// };

// Restore saved session when app starts
// export const bootstrapAuth = () => async (dispatch) => {
//   try {
//     const session = await restoreAuthSession();

//     if (session?.accessToken) {
//       dispatch(restoreSessionSuccess(session));
//     }

//     return {
//       success: true,
//       data: session,
//     };
//   } catch (error) {
//     console.log("Auth restoration failed:", error);

//     return {
//       success: false,
//       message: error?.message,
//     };
//   }
// };

// Logout
// export const userLogout = (refreshToken) => async (dispatch) => {
//   try {
//     await logoutService(refreshToken);

//     dispatch(logout());

//     return { success: true };
//   } catch (err) {
//     // Local logout should still be possible if server logout fails.
//     dispatch(logout());

//     return {
//       success: false,
//       message:
//         err?.response?.data?.message ||
//         err?.message ||
//         "Logout failed",
//     };
//   }
// };
// export const bootstrapAuth = () => async (dispatch) => {
//   try {
//     const session = await restoreAuthSession();

//     dispatch(restoreSessionSuccess(session ?? null));

//     return {
//       success: true,
//       data: session,
//     };
//   } catch (error) {
//     console.log("Auth restoration failed:", error);

//     dispatch(restoreSessionSuccess(null));

//     return {
//       success: false,
//       message: error?.message,
//     };
//   }
// };