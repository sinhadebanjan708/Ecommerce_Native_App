
import {axiosInstance} from "../../api/http";

import {
  saveAuthSession,
  getAuthSession,
  clearAuthSession,
} from "../../utils/authStorage";

// Check whether customer exists
export const fetchByDeptIdBrowse = async (departmentId) => {
     const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.get(
    `/departments/${departmentId}/categories`,
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

export const fetchVaraintBySubcategoryId = async (subcategoryId) => {
     const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.get(
    `/customer/products/subcategories/${subcategoryId}/variants`,
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};
export const fetchAllSubcategoriesService = async () => {
     const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.get(
    `/sub-categories/`,
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};
// fetchAllSubcategoriesService
export const fetchallProducts = async () => {
     const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.get(
    `/products`,
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};
export const fetchallProductVariantsBycatId = async (categoryId) => {
     const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.get(
    `customer/products/categories/${categoryId}/variants`,
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

export const fetchProductVariantsByProductId = async (product_id) => {
     const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.get(
    `customer/products/${product_id}/variants`,
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

export const fetchVaraintByProductIdVariantId = async (productId,variantId) => {
     const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.get(
    `/admin/products/${productId}/variants/${variantId}`,
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};
// fetchVaraintByProductIdVariantId
// fetchallProductVariantsBycatId
// fetchallProducts
// fetchVaraintBySubcategoryId
// Send login OTP
// export const sendLoginOTP = async (emailId) => {
//   const response = await axiosInstance.post(
//     "/auth/login",
//     {
//       email: emailId,
//     }
//   );

//   return response.data;
// };

// Verify login OTP
// export const addressListService = async () => {
//   const session = await getAuthSession();

// //   console.log("view all add address", payload);

//   if (!session?.accessToken) {
//     throw new Error("Access token not found. Please login again.");
//   }

//   const response = await axiosInstance.get(
//     "/customer/addresses/get-address",
//     {
//       headers: {
//         Authorization: `Bearer ${session.accessToken}`,
//         "Content-Type": "application/json",
//       },
//     }
//   );

//   return response.data;
// };

// // Restore saved session
// // export const restoreAuthSession = async () => {
// //   return await getAuthSession();
// // };

// // Logout
// export const addAddressService = async (payload) => {
//   const session = await getAuthSession();

//   console.log("add new address", payload);

//   if (!session?.accessToken) {
//     throw new Error("Access token not found. Please login again.");
//   }

//   const response = await axiosInstance.post(
//     "/customer/addresses/add-address",
//     payload,
//     {
//       headers: {
//         Authorization: `Bearer ${session.accessToken}`,
//         "Content-Type": "application/json",
//       },
//     }
//   );

//   return response.data;
// };
// export const updateAddressListService = async (addressId, payload) => {
//   const session = await getAuthSession();

//   console.log("add new address", payload);

//   if (!session?.accessToken) {
//     throw new Error("Access token not found. Please login again.");
//   }

//   const response = await axiosInstance.put(
//     `/customer/addresses/put-address/${addressId}`,
//     payload,
//     {
//       headers: {
//         Authorization: `Bearer ${session.accessToken}`,
//         "Content-Type": "application/json",
//       },
//     }
//   );

//   return response.data;
// };
// export const deleteAddressService = async (addressId) => {
//   const session = await getAuthSession();

//   if (!session?.accessToken) {
//     throw new Error("Access token not found. Please login again.");
//   }

//   const response = await axiosInstance.delete(
//     `/customer/addresses/del-address/${addressId}`,
//     {
//       headers: {
//         Authorization: `Bearer ${session.accessToken}`,
//       },
//     }
//   );

//   return response.data;
// };
// deleteAddressService
// updateAddressListService
