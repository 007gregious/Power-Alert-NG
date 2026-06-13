import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../../services/api';
import { AuthState, User } from '../../types';

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
};

// ─── Async thunks ──────────────────────────────────────────────────────────

export const requestOtp = createAsyncThunk(
  'auth/requestOtp',
  async (phone: string, { rejectWithValue }) => {
    try {
      await authApi.requestOtp(phone);
      return phone;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to send OTP');
    }
  }
);

export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async ({ phone, otp }: { phone: string; otp: string }, { rejectWithValue }) => {
    try {
      const { data } = await authApi.verifyOtp(phone, otp);
      await SecureStore.setItemAsync('auth_token', data.token);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Invalid OTP');
    }
  }
);

export const setNeighbourhood = createAsyncThunk(
  'auth/setNeighbourhood',
  async (
    { neighbourhood, lga, city }: { neighbourhood: string; lga: string; city: string },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await authApi.setNeighbourhood(neighbourhood, lga, city);
      return data.data as User;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to save location');
    }
  }
);

// ─── Slice ─────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      SecureStore.deleteItemAsync('auth_token');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(requestOtp.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(requestOtp.fulfilled, (state) => { state.isLoading = false; })
      .addCase(requestOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(verifyOtp.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(setNeighbourhood.fulfilled, (state, action) => {
        if (state.user) {
          state.user = { ...state.user, ...action.payload };
        }
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
