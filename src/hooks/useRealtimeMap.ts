// ─── useRealtimeMap — subscribe to live neighbourhood updates ──────────────
import { useEffect } from 'react';
import { socketService } from '../services/socket';
import { useAppDispatch, useAppSelector } from './useAppDispatch';
import { applyRealtimeUpdate } from '../store/slices/mapSlice';
import { NeighbourhoodStatus } from '../types';

export function useRealtimeMap() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const neighbourhoods = useAppSelector((s) => s.map.neighbourhoods);

  useEffect(() => {
    if (!token) return;
    socketService.connect(token);

    return () => {
      socketService.disconnect();
    };
  }, [token]);

  // When the neighbourhood list changes, subscribe to each one
  useEffect(() => {
    neighbourhoods.forEach((n) => {
      socketService.subscribeToNeighbourhood(n.id, (update: NeighbourhoodStatus) => {
        dispatch(applyRealtimeUpdate(update));
      });
    });
  }, [neighbourhoods.length]);
}
