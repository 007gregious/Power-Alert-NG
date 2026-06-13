// ─── Redux store ───────────────────────────────────────────────────────────
import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authReducer from './slices/authSlice';
import mapReducer from './slices/mapSlice';
import reportsReducer from './slices/reportsSlice';
import predictionsReducer from './slices/predictionsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    map: mapReducer,
    reports: reportsReducer,
    predictions: predictionsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these paths for serialization checks (dates stored as strings)
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
