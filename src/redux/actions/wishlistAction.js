
import {
createWishlistItem,
fetchWishlistItemService,
addtoCartService,
deleteWishlistItemService,
} from "../services/wishlistService";

import {
  storeAllWishlistItems,
  storeProductVariantSubcat,
  setWishlistItemsCount,
  storeAllProducts,
  storeAllProductVariantsByCat,
  storeProductVariantProdVariantId,
} from "../slices/wishlistSlice";
import { globalSnackOpen } from "../slices/notificationSlice";

import {
  globalLoaderOpen,
  globalLoaderClose,
} from "../slices/globalSlice";
import { fetchAllCartItems } from "./cartAction";
import { fetchAllProductVariantByCategoryId , fetchProductVariantBySubCategory } from "./categoriesAction";

// Send OTP
export const addItemstoWishlist = (
  variantId,
  categoryId,
  subcategoryId
) => async (dispatch) => {
  dispatch(globalLoaderOpen());

  try {
    const response = await createWishlistItem(variantId);

    const refreshPromises = [
      dispatch(fetchAllWishlistItems()),
    ];

    if (subcategoryId) {
      refreshPromises.push(
        dispatch(fetchProductVariantBySubCategory(subcategoryId))
      );
    } else if (categoryId) {
      refreshPromises.push(
        dispatch(fetchAllProductVariantByCategoryId(categoryId))
      );
    }

    await Promise.all(refreshPromises);
    const results = await Promise.all(refreshPromises);

const failedRequest = results.find(
  (result) => !result?.success
);

if (failedRequest) {
  throw new Error(failedRequest.message);
}
    dispatch(
      globalSnackOpen({
        type: "success",
        message: response?.message,
        showButton: false,
        autoClose: true,
        duration: 2000,
      })
    );

    return {
      success: true,
      data: response,
    };

  } catch (err) {
    console.log("Add wishlist error:", err);

    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to add item to wishlist",
    };

  } finally {
    dispatch(globalLoaderClose());
  }
};


export const fetchAllWishlistItems = () => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await fetchWishlistItemService();
    console.log('wishlist data__',response)
    dispatch(storeAllWishlistItems(response.items))
    dispatch(
  setWishlistItemsCount(response.total_items || 0)
);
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
export const addtoCart = (variantId) => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await addtoCartService(variantId);
    dispatch(fetchAllCartItems())
    console.log('wishlist data__',response)
    // dispatch(storeAllWishlistItems(response.items))
         dispatch(
        globalSnackOpen({
        type: "success",
        message: response?.message,
        showButton: false,
        autoClose: true,
        duration: 2000,
        })
    )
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
export const deleteWishlistItem = (variantId) => async (dispatch) => {
  try {
    //   dispatch(storeEmailId(payload));
    dispatch(globalLoaderOpen());
    const response = await deleteWishlistItemService(variantId);
    dispatch(fetchAllWishlistItems())
    console.log('wishlist data__',response)
    // dispatch(storeAllWishlistItems(response.items))
         dispatch(
        globalSnackOpen({
        type: "success",
        message: response?.message,
        showButton: false,
        autoClose: true,
        duration: 2000,
        })
    )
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
// addtoCartService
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

// export const fetchProductVariantBySubCategory = (subcategoryId) => async (dispatch) => {
//   try {
//     //   dispatch(storeEmailId(payload));
//     dispatch(globalLoaderOpen());
//     const response = await fetchVaraintBySubcategoryId(subcategoryId);
//     console.log('akdam karak__',response)
//     dispatch(storeProductVariantSubcat(response.data))

//     return {
//       success: true,
//       data: response,
//     };
//   } catch (err) {
//       dispatch(globalLoaderClose());
//     return {
//       success: false,
//       message:
//         err?.response?.data?.message ||
//         err?.message ||
//         "Unable to fetch Departments",
//     };
//   }finally{
//     dispatch(globalLoaderClose());
//   }
// };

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