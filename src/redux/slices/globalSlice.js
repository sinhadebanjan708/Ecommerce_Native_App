import { createSlice } from "@reduxjs/toolkit";
// import GlobalLoader from "../../Components/ui/Loader/GlobalLoader";

const initialState = {
  globalloader: {
    loading: false,
    isOpen:false
  },
};

 const globalSlice = createSlice({
  name: "global",
  initialState,
  reducers: {
 globalLoaderOpen: (state, action) => {
      state.isOpen = true;

      // Allow optional loader configuration
      state.message = action.payload?.message ?? "Loading";
      state.fullScreen = action.payload?.fullScreen ?? true;
      state.overlay = action.payload?.overlay ?? true;
      state.size = action.payload?.size ?? 58;
    },

    globalLoaderClose: (state) => {
      state.isOpen = false;
    },
  },
});

export const { globalLoaderOpen, globalLoaderClose } = globalSlice.actions;

export default globalSlice.reducer;
