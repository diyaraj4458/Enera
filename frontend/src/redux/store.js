import { configureStore } from '@reduxjs/toolkit';
import aiReducer from './slices/aiSlice';
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import toastReducer from './slices/toastSlice';
import wishlistReducer from './slices/wishlistSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    toast: toastReducer,
    ai: aiReducer,
  },
});

export default store;
