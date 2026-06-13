import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { predictionsApi } from '../../services/api';
import { PredictionsState, OutagePrediction, DiscoNotice } from '../../types';

const initialState: PredictionsState = {
  predictions: [],
  discoNotices: [],
  isLoading: false,
  error: null,
};

export const fetchMyPredictions = createAsyncThunk(
  'predictions/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const [predsRes, noticesRes] = await Promise.all([
        predictionsApi.getMyPredictions(),
        predictionsApi.getDiscoNotices(),
      ]);
      return {
        predictions: predsRes.data.data as OutagePrediction[],
        discoNotices: noticesRes.data.data as DiscoNotice[],
      };
    } catch (err: any) {
      return rejectWithValue('Failed to load predictions');
    }
  }
);

const predictionsSlice = createSlice({
  name: 'predictions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyPredictions.pending, (state) => { state.isLoading = true; })
      .addCase(fetchMyPredictions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.predictions = action.payload.predictions;
        state.discoNotices = action.payload.discoNotices;
      })
      .addCase(fetchMyPredictions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export default predictionsSlice.reducer;
