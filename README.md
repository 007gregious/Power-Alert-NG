# PowerAlert NG — React Native MVP

Community-powered electricity outage map for Nigeria.

## Project structure

``` makefile
poweralert-ng/
├── App.tsx                        # Entry point — Provider + Navigator
├── app.json                       # Expo config (permissions, API keys)
├── package.json
├── tsconfig.json
└── src/
    ├── types/
    │   └── index.ts               # All TypeScript interfaces
    ├── utils/
    │   └── theme.ts               # Design tokens (colors, spacing, typography)
    ├── services/
    │   ├── api.ts                 # All HTTP calls (axios)
    │   └── socket.ts              # WebSocket real-time service (socket.io)
    ├── store/
    │   ├── index.ts               # Redux store
    │   └── slices/
    │       ├── authSlice.ts       # Auth state + OTP flow
    │       ├── mapSlice.ts        # Neighbourhoods + real-time updates
    │       ├── reportsSlice.ts    # Outage report submission
    │       └── predictionsSlice.ts # AI predictions + DisCo notices
    ├── hooks/
    │   ├── useAppDispatch.ts      # Typed Redux hooks
    │   ├── useLocation.ts         # Expo Location permission + GPS
    │   └── useRealtimeMap.ts      # WebSocket subscription management
    ├── components/
    │   ├── PowerStatusBadge.tsx   # Reusable status pill (on/off/unknown)
    │   ├── OutageMarker.tsx       # Custom map pin + callout bubble
    │   └── NeighbourhoodCard.tsx  # Bottom sheet card for selected area
    ├── screens/
    │   ├── OnboardingScreen.tsx   # Phone OTP + neighbourhood setup
    │   ├── MapScreen.tsx          # Main crowdsourced map
    │   ├── ReportScreen.tsx       # One-tap status reporting
    │   └── PredictionsScreen.tsx  # AI forecasts + DisCo notices
    └── navigation/
        └── index.tsx              # Stack + Tab navigators
```

## Quick start

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone.

## Environment variables

Create `.env` in the project root:

``` bash
EXPO_PUBLIC_API_URL=https://api.poweralert.ng/v1
EXPO_PUBLIC_WS_URL=wss://api.poweralert.ng
```

## API keys needed

1. **Google Maps** — add to `app.json` under `android.googleMapsApiKey`
2. **Africa's Talking** — for SMS/USSD (configured server-side)

## Backend expected

The app expects a REST API at `EXPO_PUBLIC_API_URL` with these endpoints:

| Method | Path | Purpose |
| -------- | ------ | --------- |
| POST | /auth/otp/request | Send SMS OTP |
| POST | /auth/otp/verify | Verify OTP, return JWT |
| PATCH | /auth/me/location | Save user's neighbourhood |
| POST | /reports | Submit outage report |
| GET | /map/neighbourhoods | Fetch statuses by bounding box |
| GET | /predictions/mine | AI predictions for user's area |
| GET | /disco-notices | Scraped DisCo planned outage notices |

## Key design decisions

- **10-minute report cooldown** — prevents spam; enforced client + server side
- **WebSocket real-time** — map updates instantly when neighbours report
- **Confidence score** — each neighbourhood shows how reliable its status data is
- **USSD fallback** — planned via Africa's Talking for feature phone users
- **Offline-first** — Redux state persists across sessions via AsyncStorage

## Next steps (post-MVP)

1. Add PostgreSQL + PostGIS backend (see database schema prompt)
2. Integrate Africa's Talking USSD (`*384#`)
3. Train XGBoost prediction model on historical feeder data
4. Scrape DisCo public notice pages (EKEDC, IKEDC, IBEDC, AEDC)
5. Add neighbourhood history chart screen
6. Implement Pro subscription (Paystack integration)
