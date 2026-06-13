import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { mapApi } from '../../services/api';
import { MapState, NeighbourhoodStatus, Coordinates } from '../../types';
import dayjs from 'dayjs';

const initialState: MapState = {
  neighbourhoods: [],
  selectedNeighbourhoodId: null,
  userLocation: null,
  isLoading: false,
  lastFetched: null,
  error: null,
};

export const fetchNeighbourhoods = createAsyncThunk(
  'map/fetchNeighbourhoods',
  async (
    bounds: { swLat: number; swLng: number; neLat: number; neLng: number },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await mapApi.getNeighbourhoods(bounds);
      return data.data as NeighbourhoodStatus[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load map data');
    }
  }
);

export const fetchNeighbourhoodDetail = createAsyncThunk(
  'map/fetchNeighbourhoodDetail',
  async (id: string, { rejectWithValue }) => {
    try {
      const { data } = await mapApi.getNeighbourhood(id);
      return data.data as NeighbourhoodStatus;
    } catch (err: any) {
      return rejectWithValue('Failed to load neighbourhood details');
    }
  }
);

const mapSlice = createSlice({
  name: 'map',
  initialState,
  reducers: {
    setUserLocation: (state, action: PayloadAction<Coordinates>) => {
      state.userLocation = action.payload;
    },
    selectNeighbourhood: (state, action: PayloadAction<string | null>) => {
      state.selectedNeighbourhoodId = action.payload;
    },
    // Called when a WebSocket update arrives for a neighbourhood
    applyRealtimeUpdate: (state, action: PayloadAction<NeighbourhoodStatus>) => {
      const idx = state.neighbourhoods.findIndex((n) => n.id === action.payload.id);
      if (idx >= 0) {
        state.neighbourhoods[idx] = action.payload;
      } else {
        state.neighbourhoods.push(action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNeighbourhoods.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNeighbourhoods.fulfilled, (state, action) => {
        state.isLoading = false;
        state.neighbourhoods = action.payload;
        state.lastFetched = dayjs().toISOString();
      })
      .addCase(fetchNeighbourhoods.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchNeighbourhoodDetail.fulfilled, (state, action) => {
        const idx = state.neighbourhoods.findIndex((n) => n.id === action.payload.id);
        if (idx >= 0) state.neighbourhoods[idx] = action.payload;
        else state.neighbourhoods.push(action.payload);
      });
  },
});

export const { setUserLocation, selectNeighbourhood, applyRealtimeUpdate } = mapSlice.actions;
export default mapSlice.reducer;
