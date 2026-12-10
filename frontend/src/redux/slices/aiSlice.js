import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getErrorMessage } from '../../services/api';

export const sendAiMessage = createAsyncThunk(
  'ai/sendMessage',
  async ({ message }, { getState, rejectWithValue }) => {
    try {
      const history = getState().ai.messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const { data } = await api.post('/ai/chat', { message, history });
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'AI assistant could not respond right now.'));
    }
  }
);

const initialMessages = [
  {
    id: 'welcome',
    role: 'assistant',
    content:
      "Hi! I'm **Enera AI**, your smart shopping concierge. Ask me to find products within your budget, compare laptops or headphones, or pick a gift from our live catalog.",
    suggestedProducts: [],
    provider: 'gemini',
  },
];

const aiSlice = createSlice({
  name: 'ai',
  initialState: {
    isOpen: false,
    messages: initialMessages,
    loading: false,
    provider: null,
  },
  reducers: {
    toggleAiDrawer: (state) => {
      state.isOpen = !state.isOpen;
    },
    openAiDrawer: (state) => {
      state.isOpen = true;
    },
    closeAiDrawer: (state) => {
      state.isOpen = false;
    },
    appendUserMessage: (state, action) => {
      state.messages.push({
        id: `user-${Date.now()}`,
        role: 'user',
        content: action.payload,
        suggestedProducts: [],
      });
    },
    resetAiChat: (state) => {
      state.messages = initialMessages;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendAiMessage.pending, (state) => {
        state.loading = true;
      })
      .addCase(sendAiMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.provider = action.payload.provider;
        state.messages.push({
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: action.payload.reply,
          suggestedProducts: action.payload.suggestedProducts || [],
          provider: action.payload.provider,
        });
      })
      .addCase(sendAiMessage.rejected, (state, action) => {
        state.loading = false;
        state.messages.push({
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: action.payload || 'Sorry, I ran into an issue checking the catalog. Please try again.',
          suggestedProducts: [],
          isError: true,
        });
      });
  },
});

export const {
  toggleAiDrawer,
  openAiDrawer,
  closeAiDrawer,
  appendUserMessage,
  resetAiChat,
} = aiSlice.actions;
export default aiSlice.reducer;
