import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getErrorMessage } from '../../services/api';

export const fetchWishlist = createAsyncThunk(
  'wishlist/fetchWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/wishlist');
      return data.products || [];
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to load wishlist'));
    }
  }
);

export const addWishlistItem = createAsyncThunk(
  'wishlist/addWishlistItem',
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/wishlist', { productId });
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to add to wishlist'));
    }
  }
);

export const removeWishlistItem = createAsyncThunk(
  'wishlist/removeWishlistItem',
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/wishlist/${productId}`);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Failed to remove from wishlist'));
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    products: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearLocalWishlist: (state) => {
      state.products = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addWishlistItem.fulfilled, (state, action) => {
        state.products = action.payload.products || [];
      })
      .addCase(removeWishlistItem.fulfilled, (state, action) => {
        state.products = action.payload.products || [];
      });
  },
});

export const { clearLocalWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
