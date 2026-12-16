
import { axiosInstance } from "../../api/http";
import { getAuthSession } from "../../utils/authStorage";

// ========================================
// PUBLIC BROWSING APIs
// No access token required
// ========================================

// Department categories
export const fetchByDeptIdBrowse = async (departmentId) => {
  const response = await axiosInstance.get(
    `/departments/${departmentId}/categories`
  );

  return response.data;
};

// All subcategories
export const fetchAllSubcategoriesService = async () => {
  const response = await axiosInstance.get("/sub-categories/");

  return response.data;
};

// All products
export const fetchallProducts = async () => {
  const response = await axiosInstance.get("/products");

  return response.data;
};

// Product variants by subcategory
export const fetchVaraintBySubcategoryId = async (subcategoryId) => {
  const response = await axiosInstance.get(
    `/customer/products/subcategories/${subcategoryId}/variants`
  );

  return response.data;
};

// Product variants by category
export const fetchallProductVariantsBycatId = async (categoryId) => {
  const response = await axiosInstance.get(
    `/customer/products/categories/${categoryId}/variants`
  );

  return response.data;
};

// Product variants by product ID
export const fetchProductVariantsByProductId = async (productId) => {
  const response = await axiosInstance.get(
    `/customer/products/${productId}/variants`
  );

  return response.data;
};


// ========================================
// PROTECTED APIs
// Access token required
// ========================================

// Admin: Get specific product variant
export const fetchVaraintByProductIdVariantId = async (
  productId,
  variantId
) => {
  const session = await getAuthSession();

//   if (!session?.accessToken) {
//     throw new Error("Access token not found. Please login again.");
//   }

  const response = await axiosInstance.get(
    `/admin/products/${productId}/variants/${variantId}`,
    // {
    //   headers: {
    //     Authorization: `Bearer ${session.accessToken}`,
    //   },
    // }
  );

  return response.data;
};
