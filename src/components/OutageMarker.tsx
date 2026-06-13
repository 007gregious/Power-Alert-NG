// ─── OutageMarker — custom map pin with power status colour ───────────────
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { NeighbourhoodStatus } from '../types';
import { Colors, Typography, Radius } from '../utils/theme';
import { PowerStatusBadge } from './PowerStatusBadge';

interface Props {
  neighbourhood: NeighbourhoodStatus;
  onPress: (id: string) => void;
}

export function OutageMarker({ neighbourhood, onPress }: Props) {
  const pinColor =
    neighbourhood.status === 'on'
      ? Colors.powerOn
      : neighbourhood.status === 'off'
      ? Colors.powerOff
      : Colors.powerUnknown;

  return (
    <Marker
      coordinate={{
        latitude: neighbourhood.boundary?.[0]?.latitude ?? 6.5244,
        longitude: neighbourhood.boundary?.[0]?.longitude ?? 3.3792,
      }}
      onPress={() => onPress(neighbourhood.id)}
      tracksViewChanges={false} // perf: don't re-render marker every frame
    >
      {/* Custom pin shape */}
      <View style={[styles.pin, { borderColor: pinColor }]}>
        <View style={[styles.pinDot, { backgroundColor: pinColor }]} />
      </View>

      {/* Callout bubble on tap */}
      <Callout tooltip onPress={() => onPress(neighbourhood.id)}>
        <View style={styles.callout}>
          <Text style={styles.calloutName}>{neighbourhood.name}</Text>
          <PowerStatusBadge status={neighbourhood.status} size="sm" />
          <Text style={styles.calloutSub}>
            {neighbourhood.activeReports} report{neighbourhood.activeReports !== 1 ? 's' : ''}
          </Text>
          <Text style={styles.calloutTap}>Tap for details →</Text>
        </View>
      </Callout>
    </Marker>
  );
}

const styles = StyleSheet.create({
  pin: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2.5,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  callout: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: 12,
    minWidth: 160,
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  calloutName: {
    ...Typography.h3,
    fontSize: 14,
    marginBottom: 2,
  },
  calloutSub: {
    ...Typography.bodySmall,
    marginTop: 2,
  },
  calloutTap: {
    ...Typography.label,
    color: Colors.primary,
    marginTop: 4,
  },
});
