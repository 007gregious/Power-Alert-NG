// ─── PowerStatusBadge — the core status pill used everywhere ──────────────
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PowerStatus } from '../types';
import { Colors, Radius, Typography } from '../utils/theme';

interface Props {
  status: PowerStatus;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

const STATUS_CONFIG = {
  on:      { color: Colors.powerOn,      bg: Colors.primaryLight,  label: 'Light dey',   dot: Colors.powerOn },
  off:     { color: Colors.powerOff,     bg: '#FAECE7',            label: 'No light',    dot: Colors.powerOff },
  unknown: { color: Colors.powerUnknown, bg: '#F1EFE8',            label: 'No report',   dot: Colors.powerUnknown },
} as const;

const SIZE_CONFIG = {
  sm: { dotSize: 6,  fontSize: 11, px: 8,  py: 3 },
  md: { dotSize: 8,  fontSize: 13, px: 10, py: 5 },
  lg: { dotSize: 10, fontSize: 15, px: 14, py: 7 },
} as const;

export function PowerStatusBadge({ status, size = 'md', showLabel = true }: Props) {
  const cfg = STATUS_CONFIG[status];
  const sz = SIZE_CONFIG[size];

  return (
    <View style={[
      styles.badge,
      { backgroundColor: cfg.bg, paddingHorizontal: sz.px, paddingVertical: sz.py },
    ]}>
      <View style={[
        styles.dot,
        { width: sz.dotSize, height: sz.dotSize, backgroundColor: cfg.dot },
      ]} />
      {showLabel && (
        <Text style={[styles.label, { color: cfg.color, fontSize: sz.fontSize }]}>
          {cfg.label}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.full,
    gap: 5,
  },
  dot: {
    borderRadius: Radius.full,
  },
  label: {
    fontWeight: '500',
  },
});
