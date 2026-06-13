// ─── useLocation — request and watch device GPS ───────────────────────────
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { useAppDispatch } from './useAppDispatch';
import { setUserLocation } from '../store/slices/mapSlice';

export function useLocation() {
  const dispatch = useAppDispatch();
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission is needed to show your area\'s power status.');
        return;
      }
      setPermissionGranted(true);

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      dispatch(setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      }));
    })();
  }, []);

  return { permissionGranted, error };
}
