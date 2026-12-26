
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
import { toId } from "../../utils/storage";
import {
  globalLoaderOpen,
  globalLoaderClose,
} from "../slices/globalSlice";
import { fetchAllCartItems } from "./cartAction";
import { fetchAllProductVariantByCategoryId , fetchProductVariantBySubCategory } from "./categoriesAction";
import { wishlistToggled } from "../slices/wishlistSlice";
// Send OTP
// export const addItemstoWishlist = (
//   variantId,
//   categoryId,
//   subcategoryId
// ) => async (dispatch) => {
//   dispatch(globalLoaderOpen());

//   try {
//     const response = await createWishlistItem(variantId);

//     // const refreshPromises = [
//     //   dispatch(fetchAllWishlistItems()),
//     // ];
//     const allWishlists= await dispatch(fetchAllWishlistItems())
//     const filterwishlistItem = allWishlists?.data?.items?.find(
//   (ele) => Number(ele.variant_id) === Number(variantId)
// );
//         if (!filterwishlistItem?.id) {
//             throw new Error("adding wishlist failed");
//         }

//     dispatch(
//       wishlistToggled({
//         variantId,
//         selected: true,
//         item: filterwihslistItem, // must contain the new wishlist row's id and variant_id
//       })
//     );

//    // Only refresh the wishlist list + count. Do NOT refetch variants here.
//     // const refreshResult = await dispatch(fetchAllWishlistItems());
//     // if (!refreshResult?.success) {
//     //   throw new Error(refreshResult?.message || "Wishlist refresh failed");
//     // }
 
//     // const results = await Promise.all(refreshPromises); 
//     // if (subcategoryId) {
//     //   refreshPromises.push(
//     //     dispatch(fetchProductVariantBySubCategory(subcategoryId))
//     //   );
//     // } else if (categoryId) {
//     //   refreshPromises.push(
//     //     dispatch(fetchAllProductVariantByCategoryId(categoryId))
//     //   );
//     // }
//     console.log('chiti lala__',filterwihslistItem)
//     // await Promise.all(refresh,Promises);
    


// // const failedRequest = results.find(
// //   (result) => !result?.success
// // );

// // if (failedRequest) {
// //   throw new Error(failedRequest.message);
// // }
//     dispatch(
//       globalSnackOpen({
//         type: "success",
//         message: response?.message,
//         showButton: false,
//         autoClose: true,
//         duration: 2000,
//       })
//     );

//     return {
//       success: true,
//       data: response,
//     };

//   } catch (err) {
//     console.log("Add wishlist error:", err);
//      dispatch(wishlistToggled({ variantId, selected: false }));
//     return {
//       success: false,
//       message:
//         err?.response?.data?.message ||
//         err?.message ||
//         "Unable to add item to wishlist",
//     };

//   } finally {
//     dispatch(globalLoaderClose());
//   }
// };
export const addItemstoWishlist = (variantId, categoryId, subcategoryId) => async (dispatch) => {
  dispatch(globalLoaderOpen());

  // Optimistic flip
  dispatch(wishlistToggled({ variantId, selected: true }));

  try {
    const response = await createWishlistItem(variantId);

    // Best-effort refresh of the wishlist list + count.
    // Failure here should NOT roll back the heart — the mutation succeeded.
    const allWishlists = await dispatch(fetchAllWishlistItems());
    const wishlistRow = allWishlists?.data?.items?.find(
      (ele) => Number(ele.variant_id) === Number(variantId)
    );

    if (wishlistRow?.id) {
      dispatch(
        wishlistToggled({
          variantId,
          selected: true,
          item: wishlistRow,
        })
      );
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

    return { success: true, data: response };
  } catch (err) {
    console.log("Add wishlist error:", err);
    // Only roll back if the add itself failed.
    dispatch(wishlistToggled({ variantId, selected: false }));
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
// export const addItemstoWishlist = (variantId) => async (dispatch) => {
//   const response = await createWishlistItem(variantId);

//   if (response?.success) {
//     dispatch(
//       wishlistToggled({
//         variantId,
//         selected: true,
//         item: response.data, // must contain the new wishlist row's id and variant_id
//       })
//     );
//   }
//   return response;
// };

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
  dispatch(globalLoaderOpen());

  let response;
  try {
    response = await addtoCartService(variantId);
  } catch (err) {
    return {
      success: false,
      message:
        err?.response?.data?.message ||
        err?.message ||
        "Unable to add item to cart",
    };
  } finally {
    // Don't close here if you want the loader to cover the refresh too;
    // see the note below.
  }

  // Mutation succeeded — refresh dependents in parallel.
  try {
    const [wishlistResult, cartResult] = await Promise.all([
      dispatch(fetchAllWishlistItems()),
      dispatch(fetchAllCartItems()),
    ]);

    if (!wishlistResult?.success) {
      console.log("Wishlist refresh failed:", wishlistResult?.message);
    }
    if (!cartResult?.success) {
      console.log("Cart refresh failed:", cartResult?.message);
    }
  } catch (refreshErr) {
    // Non-fatal: the add-to-cart itself succeeded.
    console.log("Refresh after add-to-cart failed:", refreshErr);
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

  dispatch(globalLoaderClose());

  return {
    success: true,
    data: response,
  };
};
// export const addtoCart = (variantId) => async (dispatch) => {
//   try {
//     //   dispatch(storeEmailId(payload));
//     dispatch(globalLoaderOpen());
//     const response = await addtoCartService(variantId);
//     dispatch(fetchAllWishlistItems())
//     dispatch(fetchAllCartItems())
//     console.log('wishlist data__',response)
//     // dispatch(storeAllWishlistItems(response.items))
//          dispatch(
//         globalSnackOpen({
//         type: "success",
//         message: response?.message,
//         showButton: false,
//         autoClose: true,
//         duration: 2000,
//         })
//     )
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

// now takes variantId too, so the category lists can be patched
// export const deleteWishlistItem = (wishlistItemId, variantId) => async (dispatch) => {
//   dispatch(globalLoaderOpen());

//   try {
//     const response = await deleteWishlistItemService(wishlistItemId);
//      dispatch(fetchAllWishlistItems()),
//     dispatch(wishlistToggled({ variantId, selected: false }));

//     dispatch(
//       globalSnackOpen({
//         type: "success",
//         message: response?.message,
//         showButton: false,
//         autoClose: true,
//         duration: 2000,
//       })
//     );

//     return { success: true, data: response };
//   } catch (err) {
//     console.log("Delete wishlist error:", err);
//     return {
//       success: false,
//       message:
//         err?.response?.data?.message ||
//         err?.message ||
//         "Unable to remove item from wishlist",
//     };
//   } finally {
//     dispatch(globalLoaderClose());
//   }
// };
// export const deleteWishlistItem = (variantId,categoryId,subcategoryId) => async (dispatch) => {
//   try {
//     //   dispatch(storeEmailId(payload));
//     dispatch(globalLoaderOpen());
//      dispatch(wishlistToggled({ variantId, selected: false }));   // ← was missing
//     const response = await deleteWishlistItemService(variantId);
//     //  const refreshPromises = [
//     //   dispatch(fetchAllWishlistItems()),
//     // ];
//  const refreshResult = await dispatch(fetchAllWishlistItems());
//     if (!refreshResult?.success) {
//       throw new Error(refreshResult?.message || "Wishlist refresh failed");
//     }
//     // if (subcategoryId) {
//     //   refreshPromises.push(
//     //     dispatch(fetchProductVariantBySubCategory(subcategoryId))
//     //   );
//     // } else if (categoryId) {
//     //   refreshPromises.push(
//     //     dispatch(fetchAllProductVariantByCategoryId(categoryId))
//     //   );
//     // }

//     // await Promise.all(refreshPromises);
//     //  dispatch(wishlistToggled({ variantId, selected: false }));
//     console.log('wishlist data__',response)
//     // dispatch(storeAllWishlistItems(response.items))
//          dispatch(
//         globalSnackOpen({
//         type: "success",
//         message: response?.message,
//         showButton: false,
//         autoClose: true,
//         duration: 2000,
//         })
//     )
//     return {
//       success: true,
//       data: response,
//     };
//   } catch (err) {
//      dispatch(wishlistToggled({ variantId, selected: true }));  // roll back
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
export const deleteWishlistItem = (wishlistItem) => async (dispatch) => {
  const { id, variant_id: variantId } = wishlistItem;
  dispatch(globalLoaderOpen());
  dispatch(wishlistToggled({ variantId, selected: false }));

  try {
    const response = await deleteWishlistItemService(id); // row ID for the API
    await dispatch(fetchAllWishlistItems());
    dispatch(globalSnackOpen({
      type: "success", message: response?.message,
      showButton: false, autoClose: true, duration: 2000,
    }));
    return { success: true, data: response };
  } catch (err) {
    // restore the full item, so its row ID isn't lost
    dispatch(wishlistToggled({ variantId, selected: true, item: wishlistItem }));
    return { success: false, message: err?.response?.data?.message || err?.message };
  } finally {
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