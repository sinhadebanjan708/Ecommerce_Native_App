
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import globalReducer from "./slices/globalSlice";
import notificationReducer from "./slices/notificationSlice";
import addressReducer from "./slices/addressSlice";
import categoryReducer from "./slices/categoriesSlice";
import wishlistReducer from "./slices/wishlistSlice";
import cartReducer from "./slices/cartSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    global: globalReducer,
    notification: notificationReducer,
    address: addressReducer,
    category: categoryReducer,
    wishlist: wishlistReducer,
    cart: cartReducer
  },
});
