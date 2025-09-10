import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/api';
import { ChatsState, Chat } from '../types';

const initialState: ChatsState = {
  chats: [],
  currentChat: null,
  loading: false,
};

export const fetchChats = createAsyncThunk(
  'chats/fetchChats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.getChats();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchChat = createAsyncThunk(
  'chats/fetchChat',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.getChat(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createChat = createAsyncThunk(
  'chats/createChat',
  async (data: any, { rejectWithValue }) => {
    try {
      const response = await apiService.createChat(data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const chatsSlice = createSlice({
  name: 'chats',
  initialState,
  reducers: {
    setCurrentChat: (state, action) => {
      state.currentChat = action.payload;
    },
    clearCurrentChat: (state) => {
      state.currentChat = null;
    },
    setTyping: (state, action) => {
      // Handle typing indicator
      const { userId, chatId, stop } = action.payload;
      // You can add a typingUsers array to state if needed
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChats.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchChats.fulfilled, (state, action) => {
        state.loading = false;
        state.chats = action.payload;
      })
      .addCase(fetchChats.rejected, (state) => {
        state.loading = false;
      })
      .addCase(fetchChat.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchChat.fulfilled, (state, action) => {
        state.loading = false;
        state.currentChat = action.payload;
      })
      .addCase(fetchChat.rejected, (state) => {
        state.loading = false;
      })
      .addCase(createChat.pending, (state) => {
        state.loading = true;
      })
      .addCase(createChat.fulfilled, (state, action) => {
        state.loading = false;
        state.chats.push(action.payload);
      })
      .addCase(createChat.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { setCurrentChat, clearCurrentChat, setTyping } = chatsSlice.actions;
export default chatsSlice.reducer;