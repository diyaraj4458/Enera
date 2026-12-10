import { createSlice } from '@reduxjs/toolkit';

let toastCounter = 0;

const toastSlice = createSlice({
  name: 'toast',
  initialState: {
    toasts: [],
  },
  reducers: {
    addToast: (state, action) => {
      toastCounter += 1;
      state.toasts.push({
        id: toastCounter,
        type: action.payload.type || 'info',
        message: action.payload.message,
      });
      if (state.toasts.length > 4) {
        state.toasts.shift();
      }
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addToast, removeToast } = toastSlice.actions;
export default toastSlice.reducer;
