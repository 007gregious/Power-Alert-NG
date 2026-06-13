// ─── Core domain types ─────────────────────────────────────────────────────

export type PowerStatus = 'on' | 'off' | 'unknown';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface OutageReport {
  id: string;
  status: PowerStatus;
  coordinates: Coordinates;
  neighbourhood: string;
  lga: string;
  city: string;
  reportedAt: string;
  userId: string;
  confirmations: number;
  isVerified: boolean;
}

export interface NeighbourhoodStatus {
  id: string;
  name: string;
  lga: string;
  city: string;
  status: PowerStatus;
  confidence: number;
  lastUpdated: string;
  activeReports: number;
  avgDailyHours: number;
  currentOutageDuration?: number;
  boundary?: Coordinates[];
}

export interface OutagePrediction {
  neighbourhoodId: string;
  predictedOffAt?: string;
  predictedOnAt?: string;
  confidence: number;
  windowHours: number;
  source: 'ml_model' | 'disco_notice' | 'pattern' | 'social';
  generatedAt: string;
}

export interface User {
  id: string;
  phone: string;
  neighbourhood: string;
  lga: string;
  city: string;
  reportCount: number;
  streakDays: number;
  isPro: boolean;
  pushToken?: string;
  createdAt: string;
}

export interface DiscoNotice {
  id: string;
  disco: string;
  title: string;
  affectedAreas: string[];
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  reason: string;
  sourceUrl: string;
  scrapedAt: string;
}

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  Map: undefined;
  Report: undefined;
  Predictions: undefined;
  History: undefined;
  Profile: undefined;
};

export type MapStackParamList = {
  MapHome: undefined;
  NeighbourhoodDetail: { neighbourhoodId: string };
  DiscoNotices: undefined;
};

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface MapState {
  neighbourhoods: NeighbourhoodStatus[];
  selectedNeighbourhoodId: string | null;
  userLocation: Coordinates | null;
  isLoading: boolean;
  lastFetched: string | null;
  error: string | null;
}

export interface ReportsState {
  myReports: OutageReport[];
  isSubmitting: boolean;
  lastReportTime: string | null;
  error: string | null;
}

export interface PredictionsState {
  predictions: OutagePrediction[];
  discoNotices: DiscoNotice[];
  isLoading: boolean;
  error: string | null;
}

export interface RootState {
  auth: AuthState;
  map: MapState;
  reports: ReportsState;
  predictions: PredictionsState;
}
