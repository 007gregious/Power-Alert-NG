import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reportsApi } from '../../services/api';
import { ReportsState, OutageReport } from '../../types';
import dayjs from 'dayjs';

const COOLDOWN_MINUTES = 10; // prevent spam: one report per 10 min per user

const initialState: ReportsState = {
  myReports: [],
  isSubmitting: false,
  lastReportTime: null,
  error: null,
};

export const submitReport = createAsyncThunk(
  'reports/submit',
  async (
    payload: {
      status: 'on' | 'off';
      latitude: number;
      longitude: number;
      neighbourhood: string;
    },
    { getState, rejectWithValue }
  ) => {
    const { reports } = getState() as { reports: ReportsState };

    // Enforce cooldown on client side
    if (reports.lastReportTime) {
      const minutesSince = dayjs().diff(dayjs(reports.lastReportTime), 'minute');
      if (minutesSince < COOLDOWN_MINUTES) {
        return rejectWithValue(
          `Please wait ${COOLDOWN_MINUTES - minutesSince} more minutes before reporting again`
        );
      }
    }

    try {
      const { data } = await reportsApi.submit(payload);
      return data.data as OutageReport;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to submit report');
    }
  }
);

export const fetchMyReports = createAsyncThunk(
  'reports/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await reportsApi.myHistory();
      return data.data as OutageReport[];
    } catch (err: any) {
      return rejectWithValue('Failed to load your reports');
    }
  }
);

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitReport.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(submitReport.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.myReports.unshift(action.payload);
        state.lastReportTime = dayjs().toISOString();
      })
      .addCase(submitReport.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload as string;
      })
      .addCase(fetchMyReports.fulfilled, (state, action) => {
        state.myReports = action.payload;
      });
  },
});

export const { clearError } = reportsSlice.actions;
export default reportsSlice.reducer;
