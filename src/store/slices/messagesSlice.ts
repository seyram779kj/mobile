import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/api';
import { MessagesState, Message } from '../types';

const initialState: MessagesState = {
  messages: [],
  loading: false,
};

export const fetchMessages = createAsyncThunk(
  'messages/fetchMessages',
  async (chatId: string, { rejectWithValue }) => {
    try {
      const response = await apiService.getMessages(chatId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendMessage = createAsyncThunk(
  'messages/sendMessage',
  async ({ chatId, data }: { chatId: string; data: any }, { rejectWithValue, dispatch }) => {
    try {
      // If it's a media message, upload first
      let mediaMeta = data.mediaMeta;
      if (data.type === 'image' && data.fileUri) {
        const apiService = (await import('../../services/api')).default;
        const { getFileInfo } = await import('../../utils/mediaUpload');
        const { fileName, fileType } = getFileInfo(data.fileUri);
        const uploadResult = await apiService.uploadMedia(data.fileUri, fileName, fileType, 0);
        if (!uploadResult.success) {
          throw new Error(uploadResult.error);
        }
        mediaMeta = { url: uploadResult.url, type: 'image' };
      }

      // Optimistic UI: Add message immediately
      const tempMessage = {
        id: `temp-${Date.now()}`,
        chatId,
        senderId: 'currentUser', // Will be set by server
        content: data.content,
        timestamp: new Date().toISOString(),
        read: false,
        delivered: false,
        type: data.type,
        mediaMeta,
        ephemeral: data.ephemeral,
      };
      dispatch(addMessage(tempMessage));

      // Send via socket
      const socketService = (await import('../../services/socketService')).default;
      socketService.sendMessage(chatId, { ...data, mediaMeta });

      // For now, return the temp message; in real implementation, wait for server confirmation
      return tempMessage;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const markRead = createAsyncThunk(
  'messages/markRead',
  async ({ chatId, messageId }: { chatId: string; messageId: string }, { rejectWithValue }) => {
    try {
      const response = await apiService.markRead(chatId, messageId);
      return { messageId };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const messagesSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    clearMessages: (state) => {
      state.messages = [];
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    socketMarkDelivered: (state, action) => {
      const message = state.messages.find(m => m.id === action.payload.messageId);
      if (message) {
        message.delivered = true;
      }
    },
    socketMarkRead: (state, action) => {
      const message = state.messages.find(m => m.id === action.payload.messageId);
      if (message) {
        message.read = true;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })
      .addCase(fetchMessages.rejected, (state) => {
        state.loading = false;
      })
      .addCase(sendMessage.pending, (state) => {
        state.loading = true;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.messages.push(action.payload);
      })
      .addCase(sendMessage.rejected, (state) => {
        state.loading = false;
      })
      .addCase(markRead.pending, (state) => {
        // No loading for markRead
      })
      .addCase(markRead.fulfilled, (state, action) => {
        const message = state.messages.find(m => m.id === action.payload.messageId);
        if (message) {
          message.read = true;
        }
      })
      .addCase(markRead.rejected, (state) => {
        // Handle error if needed
      });
  },
});

export const { clearMessages, addMessage, socketMarkDelivered, socketMarkRead } = messagesSlice.actions;
export default messagesSlice.reducer;