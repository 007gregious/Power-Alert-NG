// ─── MapScreen — the core crowdsourced outage map ─────────────────────────
import React, { useRef, useState, useCallback, useEffect } from 'react';
import {
  View, StyleSheet, Text, TouchableOpacity,
  ActivityIndicator, Platform,
} from 'react-native';
import MapView, { Region, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { useLocation } from '../hooks/useLocation';
import { useRealtimeMap } from '../hooks/useRealtimeMap';
import { fetchNeighbourhoods, selectNeighbourhood } from '../store/slices/mapSlice';
import { NeighbourhoodStatus } from '../types';
import { Colors, Spacing, Radius, Typography } from '../utils/theme';
import { OutageMarker } from '../components/OutageMarker';
import { NeighbourhoodCard } from '../components/NeighbourhoodCard';
import { PowerStatusBadge } from '../components/PowerStatusBadge';

// Lagos default view
const DEFAULT_REGION: Region = {
  latitude: 6.5244,
  longitude: 3.3792,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

export function MapScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const mapRef = useRef<MapView>(null);

  const { neighbourhoods, isLoading, selectedNeighbourhoodId, userLocation } =
    useAppSelector((s) => s.map);

  const selectedNeighbourhood = neighbourhoods.find(
    (n) => n.id === selectedNeighbourhoodId
  );

  useLocation();
  useRealtimeMap();

  // Load neighbourhood data when map region changes (debounced)
  const loadTimer = useRef<ReturnType<typeof setTimeout>>();
  const handleRegionChange = useCallback((region: Region) => {
    clearTimeout(loadTimer.current);
    loadTimer.current = setTimeout(() => {
      const delta = 0.05;
      dispatch(fetchNeighbourhoods({
        swLat: region.latitude - region.latitudeDelta / 2 - delta,
        swLng: region.longitude - region.longitudeDelta / 2 - delta,
        neLat: region.latitude + region.latitudeDelta / 2 + delta,
        neLng: region.longitude + region.longitudeDelta / 2 + delta,
      }));
    }, 600); // 600ms debounce so we don't hammer the API while panning
  }, [dispatch]);

  // Recenter on user's location
  const recenter = () => {
    if (!userLocation) return;
    mapRef.current?.animateToRegion({
      ...userLocation,
      latitudeDelta: 0.04,
      longitudeDelta: 0.04,
    }, 600);
  };

  // Summary counts for the legend
  const onCount = neighbourhoods.filter((n) => n.status === 'on').length;
  const offCount = neighbourhoods.filter((n) => n.status === 'off').length;

  return (
    <View style={styles.container}>
      {/* ── Map ── */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={DEFAULT_REGION}
        showsUserLocation
        showsMyLocationButton={false}
        onRegionChangeComplete={handleRegionChange}
        onPress={() => dispatch(selectNeighbourhood(null))}
        mapType="standard"
        customMapStyle={mapStyle}
      >
        {neighbourhoods.map((n) => (
          <OutageMarker
            key={n.id}
            neighbourhood={n}
            onPress={(id) => dispatch(selectNeighbourhood(id))}
          />
        ))}
      </MapView>

      {/* ── Legend pill ── */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.powerOn }]} />
          <Text style={styles.legendText}>{onCount} on</Text>
        </View>
        <View style={styles.legendDivider} />
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.powerOff }]} />
          <Text style={styles.legendText}>{offCount} off</Text>
        </View>
        {isLoading && (
          <>
            <View style={styles.legendDivider} />
            <ActivityIndicator size="small" color={Colors.primary} />
          </>
        )}
      </View>

      {/* ── Recenter button ── */}
      <TouchableOpacity style={styles.recenterBtn} onPress={recenter} activeOpacity={0.8}>
        <Ionicons name="locate-outline" size={22} color={Colors.primary} />
      </TouchableOpacity>

      {/* ── Quick report FAB (when no neighbourhood selected) ── */}
      {!selectedNeighbourhood && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('Report')}
          activeOpacity={0.85}
        >
          <Ionicons name="radio-button-on-outline" size={22} color={Colors.textInverse} />
          <Text style={styles.fabText}>Report status</Text>
        </TouchableOpacity>
      )}

      {/* ── Selected neighbourhood sheet ── */}
      {selectedNeighbourhood && (
        <View style={styles.sheet}>
          <NeighbourhoodCard
            neighbourhood={selectedNeighbourhood}
            onReportPress={() => navigation.navigate('Report')}
            onDetailPress={() =>
              navigation.navigate('NeighbourhoodDetail', {
                neighbourhoodId: selectedNeighbourhood.id,
              })
            }
          />
        </View>
      )}
    </View>
  );
}

// Subtle Google Maps style — muted colours so status pins pop
const mapStyle = [
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
];

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  legend: {
    position: 'absolute',
    top: Spacing.xl,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingVertical: 7,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    shadowColor: '#000',
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 3,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, fontWeight: '500', color: Colors.textSecondary },
  legendDivider: { width: 0.5, height: 14, backgroundColor: Colors.border },
  recenterBtn: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: 180,
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 3,
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.xxl,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: 13,
    paddingHorizontal: Spacing.xl,
    shadowColor: Colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 5,
  },
  fabText: { color: Colors.textInverse, fontWeight: '600', fontSize: 15 },
  sheet: {
    position: 'absolute',
    bottom: Spacing.lg,
    left: Spacing.lg,
    right: Spacing.lg,
  },
});
