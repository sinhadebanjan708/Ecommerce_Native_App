import {
  saveAuthSession,
  getAuthSession,
  clearAuthSession,
} from "../../utils/authStorage";

import {axiosInstance} from "../../api/http";

const delay = (ms = 600) =>
  new Promise((resolve) => setTimeout(resolve, ms));

let wishlistDatabase = [
  {
    id: 1,
    productId: 101,
    variantId: 1001,
    brand: "ATELIER OUTERWEAR",
    name: "Raw Wool Trench",
    description: "Warm Taupe • Size M",
    color: "Warm Taupe",
    size: "M",
    price: 240,
    stock: 12,
    stockStatus: "IN_STOCK",
    category: "Outerwear",
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500",
    isPinned: true,
  },
  {
    id: 2,
    productId: 102,
    variantId: 1002,
    brand: "ATELIER FOOTWEAR",
    name: "Chunky Lug Derby",
    description: "Obsidian Black • EU 42",
    color: "Obsidian Black",
    size: "42",
    price: 165,
    stock: 2,
    stockStatus: "LOW_STOCK",
    category: "Footwear",
    image:
      "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=500",
    isPinned: true,
  },
  {
    id: 3,
    productId: 103,
    variantId: 1003,
    brand: "ATELIER STUDIO",
    name: "Oversized Heavyweight Tee",
    description: "Washed Charcoal • Size L",
    color: "Washed Charcoal",
    size: "L",
    price: 45,
    stock: 20,
    stockStatus: "IN_STOCK",
    category: "T-Shirts",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
    isPinned: true,
  },
  {
    id: 4,
    productId: 104,
    variantId: 1004,
    brand: "ATELIER TAILORING",
    name: "Relaxed Pleated Chinos",
    description: "Camel • Size 32",
    color: "Camel",
    size: "32",
    price: 88,
    stock: 15,
    stockStatus: "IN_STOCK",
    category: "Bottomwear",
    image:
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500",
    isPinned: true,
  },
  {
    id: 5,
    productId: 105,
    variantId: 1005,
    brand: "ATELIER LEATHER",
    name: "Calfskin Structured Tote",
    description: "Cognac Brown • One Size",
    color: "Cognac Brown",
    size: "One Size",
    price: 185,
    stock: 8,
    stockStatus: "IN_STOCK",
    category: "Accessories",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500",
    isPinned: true,
  },
];

let bagDatabase = [];

// GET: Fetch wishlist
export const getWishlist = async () => {
  await delay();

  return {
    success: true,
    data: [...wishlistDatabase],
  };
};

// POST: Add item to wishlist
export const createWishlistItem = async (variantId) => {
const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.post(
    `/customer/wishlist/items`, { "variant_id" : variantId},
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

export const fetchCartItemsService = async (variantId) => {
const session = await getAuthSession();

//   console.log("view all add address", payload);

//   if (!session?.accessToken) {
//     throw new Error("Access token not found. Please login again.");
//   }
  const response = await axiosInstance.get(
    `/customer/cart`, 
  );

  return response.data;
};

export const updateQuantitySizeService = async (quantity,size,itemId) => {
const session = await getAuthSession();

//   console.log("view all add address", payload);

//   if (!session?.accessToken) {
//     throw new Error("Access token not found. Please login again.");
//   }
  const response = await axiosInstance.put(
    `/customer/cart/items/${itemId}`, {quantity:quantity,size:size},
    //  {
    //   headers: {
    //     Authorization: `Bearer ${session.accessToken}`,
    //     "Content-Type": "application/json",
    //   },
    // }
  );

  return response.data;
};
// updateQuantitySizeService
export const addtoCartService = async (variantId) => {
const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.post(
    `/customer/wishlist/items/${variantId}/move-to-cart`, 
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};
// 
// service: the explicit header overrides whatever the interceptor added
export const mergeGuestCartService = async (accessToken,addressId) => {
  const res = await axiosInstance.post(
    "/customer/cart/merge",
    {}, 
    {
      params: {
        addressId,
      },
      headers: {
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    }
  );
  return res.data;
};

export const createOrderService = async (payload) => {
  const session = await getAuthSession();
  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.post(
    `/customer/checkout/create-order`, payload,
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    })

  return response.data;
};

export const createRazorpayOrder = async (orderId) => {
   const session = await getAuthSession();
  const response = await axiosInstance.post("customer/payments/razorpay/create-order", {
   order_id: orderId,
  },{
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    },
);

  return response.data;
};

export const verifyRazorpayPayment = async (payload) => {
   const session = await getAuthSession();
  const response = await axiosInstance.post("customer/payments/razorpay/verify", payload,
    {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

export const addtoCartFromVariantGuestService = async (variant_id) => {
const session = await getAuthSession();

//   console.log("view all add address", payload);

  // if (!session?.accessToken) {
  //   throw new Error("Access token not found. Please login again.");
  // }
  const response = await axiosInstance.post(
    `/customer/cart/items`, {quantity:1,variant_id:variant_id},
     {
      headers: {
        // Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};
// 
// export const createWishlistItem = async (item) => {
//   await delay();

//   const existing = wishlistDatabase.find(
//     (saved) => saved.variantId === item.variantId
//   );

//   if (existing) {
//     return {
//       success: false,
//       message: "Variant already exists in wishlist",
//       data: existing,
//     };
//   }

//   const newItem = {
//     ...item,
//     id: Date.now(),
//     isPinned: true,
//   };

//   wishlistDatabase = [newItem, ...wishlistDatabase];

//   return {
//     success: true,
//     message: "Added to wishlist",
//     data: newItem,
//   };
// };

// PATCH: Update wishlist item
export const updateWishlistItem = async (id, updates) => {
  await delay(350);

  const index = wishlistDatabase.findIndex(
    (item) => item.id === id
  );

  if (index === -1) {
    throw new Error("Wishlist item not found");
  }

  wishlistDatabase[index] = {
    ...wishlistDatabase[index],
    ...updates,
  };

  return {
    success: true,
    data: wishlistDatabase[index],
  };
};

// DELETE: Remove wishlist item
// deleteCartlistItemService
export const deleteCartlistItemService = async (id) => {
  const session = await getAuthSession();

//   console.log("view all add address", payload);

//   if (!session?.accessToken) {
//     throw new Error("Access token not found. Please login again.");
//   }
  const response = await axiosInstance.delete(
    `/customer/cart/items/${id}`, 
    //  {
    //   headers: {
    //     Authorization: `Bearer ${session.accessToken}`,
    //     "Content-Type": "application/json",
    //   },
    // }
  );

  return response.data;
};
export const deleteWishlistItemService = async (id) => {
  const session = await getAuthSession();

//   console.log("view all add address", payload);

  if (!session?.accessToken) {
    throw new Error("Access token not found. Please login again.");
  }
  const response = await axiosInstance.delete(
    `/customer/wishlist/items/${id}`, 
     {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

// POST: Add one item to bag
export const addToBag = async (item) => {
  await delay(500);

  const existing = bagDatabase.find(
    (bagItem) => bagItem.variantId === item.variantId
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    bagDatabase.push({
      ...item,
      quantity: 1,
    });
  }

  return {
    success: true,
    message: "Added to bag successfully",
    data: [...bagDatabase],
  };
};

// POST: Add all wishlist items to bag
export const addAllToBag = async (items) => {
  await delay(700);

  items.forEach((item) => {
    const existing = bagDatabase.find(
      (bagItem) => bagItem.variantId === item.variantId
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      bagDatabase.push({
        ...item,
        quantity: 1,
      });
    }
  });

  return {
    success: true,
    message: "All available wishlist items added to bag",
    data: [...bagDatabase],
  };
};

// GET: Fetch bag
export const getBag = async () => {
  await delay(300);

  return {
    success: true,
    data: [...bagDatabase],
  };
};
