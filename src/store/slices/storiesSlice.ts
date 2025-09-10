import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/api';
import { StoriesState, Story } from '../types';

const initialState: StoriesState = {
  stories: [],
  loading: false,
};

export const fetchStories = createAsyncThunk(
  'stories/fetchStories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.getStories();
      return response.stories;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createStory = createAsyncThunk(
  'stories/createStory',
  async (data: { mediaUrl: string; thumbnailUrl?: string; type: 'image' | 'video' }, { rejectWithValue }) => {
    try {
      const response = await apiService.createStory(data);
      return response.story;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteStory = createAsyncThunk(
  'stories/deleteStory',
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.deleteStory(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const storiesSlice = createSlice({
  name: 'stories',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStories.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStories.fulfilled, (state, action) => {
        state.loading = false;
        state.stories = action.payload;
      })
      .addCase(fetchStories.rejected, (state) => {
        state.loading = false;
      })
      .addCase(createStory.fulfilled, (state, action) => {
        state.stories.unshift(action.payload);
      })
      .addCase(deleteStory.fulfilled, (state, action) => {
        state.stories = state.stories.filter(s => s.id !== action.payload);
      });
  },
});

export default storiesSlice.reducer;