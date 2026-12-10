import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getErrorMessage } from '../../services/api';

const emptySummary = {
  totalItems: 0,
  subtotal: 0,
  totalSavings: 0,
  shippingPrice: 0,
  taxPrice: 0,
  totalPrice: 0,
  freeShippingThreshold: 999,
};

export const fetchCart = createAsyncThunk('cart/fetchCart', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/cart');
    return data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to load cart'));
  }
});

export const addCartItem = createAsyncThunk(
  'cart/addCartItem',
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/cart', { productId, quantity });
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not add item to cart'));
    }
  }
);

export const updateCartQty = createAsyncThunk(
  'cart/updateCartQty',
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity });
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not update cart quantity'));
    }
  }
);

export const removeCartItem = createAsyncThunk(
  'cart/removeCartItem',
  async (productId, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not remove item'));
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    summary: emptySummary,
    loading: false,
    updatingId: null,
    error: null,
  },
  reducers: {
    clearLocalCart: (state) => {
      state.items = [];
      state.summary = emptySummary;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items || [];
        state.summary = action.payload.summary || emptySummary;
      })
      .addCase(fetchCart.rejected, (state) => {
        state.loading = false;
      })
      .addCase(addCartItem.pending, (state, action) => {
        state.updatingId = action.meta.arg.productId;
      })
      .addCase(addCartItem.fulfilled, (state, action) => {
        state.updatingId = null;
        state.items = action.payload.items || [];
        state.summary = action.payload.summary || emptySummary;
      })
      .addCase(addCartItem.rejected, (state, action) => {
        state.updatingId = null;
        state.error = action.payload;
      })
      .addCase(updateCartQty.pending, (state, action) => {
        state.updatingId = action.meta.arg.productId;
      })
      .addCase(updateCartQty.fulfilled, (state, action) => {
        state.updatingId = null;
        state.items = action.payload.items || [];
        state.summary = action.payload.summary || emptySummary;
      })
      .addCase(updateCartQty.rejected, (state, action) => {
        state.updatingId = null;
        state.error = action.payload;
      })
      .addCase(removeCartItem.pending, (state, action) => {
        state.updatingId = action.meta.arg;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.updatingId = null;
        state.items = action.payload.items || [];
        state.summary = action.payload.summary || emptySummary;
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.updatingId = null;
        state.error = action.payload;
      });
  },
});

export const { clearLocalCart } = cartSlice.actions;
export default cartSlice.reducer;
