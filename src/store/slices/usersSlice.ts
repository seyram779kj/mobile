import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/api';
import { UsersState, User } from '../types';

const initialState: UsersState = {
  currentUser: null,
  contacts: [],
};

export const fetchMe = createAsyncThunk(
  'users/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.getMe();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateMe = createAsyncThunk(
  'users/updateMe',
  async (data: any, { rejectWithValue }) => {
    try {
      const response = await apiService.updateMe(data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchUsers = createAsyncThunk(
  'users/searchUsers',
  async (query: string, { rejectWithValue }) => {
    try {
      const response = await apiService.searchUsers(query);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearContacts: (state) => {
      state.contacts = [];
    },
    updatePresence: (state, action) => {
      const { userId, status } = action.payload;
      // Update presence for the user in contacts or currentUser
      if (state.currentUser && state.currentUser.id === userId) {
        state.currentUser.presence = { status };
      }
      const contact = state.contacts.find(c => c.id === userId);
      if (contact) {
        contact.presence = { status };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.currentUser = action.payload;
      })
      .addCase(updateMe.fulfilled, (state, action) => {
        state.currentUser = action.payload;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.contacts = action.payload;
      });
  },
});

export const { clearContacts, updatePresence } = usersSlice.actions;
export default usersSlice.reducer;