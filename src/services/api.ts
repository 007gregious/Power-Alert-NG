// ─── API service — all HTTP calls live here ────────────────────────────────
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.poweralert.ng/v1';

// Create axios instance with sensible defaults
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
  });

  // Attach JWT on every request
  client.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('auth_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // Global error handling
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token expired — trigger re-auth in the store
        SecureStore.deleteItemAsync('auth_token');
      }
      return Promise.reject(error);
    }
  );

  return client;
};

export const apiClient = createApiClient();

// ─── Auth ──────────────────────────────────────────────────────────────────

export const authApi = {
  // Step 1: send OTP to phone
  requestOtp: (phone: string) =>
    apiClient.post('/auth/otp/request', { phone }),

  // Step 2: verify OTP, receive JWT
  verifyOtp: (phone: string, otp: string) =>
    apiClient.post<{ token: string; user: any }>('/auth/otp/verify', { phone, otp }),

  // Update user's neighbourhood after onboarding
  setNeighbourhood: (neighbourhood: string, lga: string, city: string) =>
    apiClient.patch('/auth/me/location', { neighbourhood, lga, city }),

  // Register push notification token
  registerPushToken: (token: string) =>
    apiClient.patch('/auth/me/push-token', { token }),
};

// ─── Outage reports ────────────────────────────────────────────────────────

export const reportsApi = {
  // Submit a new report for user's neighbourhood
  submit: (payload: {
    status: 'on' | 'off';
    latitude: number;
    longitude: number;
    neighbourhood: string;
  }) => apiClient.post('/reports', payload),

  // Confirm or dispute an existing report
  confirm: (reportId: string, agrees: boolean) =>
    apiClient.post(`/reports/${reportId}/confirm`, { agrees }),

  // Get my report history
  myHistory: (page = 1) =>
    apiClient.get('/reports/mine', { params: { page, pageSize: 20 } }),
};

// ─── Map / neighbourhoods ──────────────────────────────────────────────────

export const mapApi = {
  // Get all neighbourhood statuses within a bounding box
  getNeighbourhoods: (params: {
    swLat: number; swLng: number;
    neLat: number; neLng: number;
  }) => apiClient.get('/map/neighbourhoods', { params }),

  // Get a single neighbourhood's full detail
  getNeighbourhood: (id: string) =>
    apiClient.get(`/map/neighbourhoods/${id}`),

  // Reverse-geocode a lat/lng to a neighbourhood name
  reverseGeocode: (lat: number, lng: number) =>
    apiClient.get('/map/reverse-geocode', { params: { lat, lng } }),
};

// ─── Predictions ───────────────────────────────────────────────────────────

export const predictionsApi = {
  // Get predictions for the user's neighbourhood
  getMyPredictions: () =>
    apiClient.get('/predictions/mine'),

  // Get predictions for a specific neighbourhood
  getForNeighbourhood: (neighbourhoodId: string) =>
    apiClient.get(`/predictions/${neighbourhoodId}`),

  // Get all DisCo planned outage notices
  getDiscoNotices: () =>
    apiClient.get('/disco-notices'),
};
