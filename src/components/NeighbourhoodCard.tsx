// ─── NeighbourhoodCard — detail sheet for a neighbourhood ─────────────────
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { NeighbourhoodStatus } from '../types';
import { Colors, Spacing, Radius, Typography } from '../utils/theme';
import { PowerStatusBadge } from './PowerStatusBadge';

dayjs.extend(relativeTime);

interface Props {
  neighbourhood: NeighbourhoodStatus;
  onReportPress: () => void;
  onDetailPress: () => void;
}

export function NeighbourhoodCard({ neighbourhood, onReportPress, onDetailPress }: Props) {
  const outageMinutes = neighbourhood.currentOutageDuration;
  const outageLabel = outageMinutes
    ? outageMinutes < 60
      ? `Out for ${outageMinutes}m`
      : `Out for ${Math.floor(outageMinutes / 60)}h ${outageMinutes % 60}m`
    : null;

  return (
    <View style={styles.card}>
      {/* Header row */}
      <View style={styles.row}>
        <View style={styles.headerLeft}>
          <Text style={styles.name}>{neighbourhood.name}</Text>
          <Text style={styles.lga}>{neighbourhood.lga} · {neighbourhood.city}</Text>
        </View>
        <PowerStatusBadge status={neighbourhood.status} size="md" />
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <StatPill
          icon="people-outline"
          value={`${neighbourhood.activeReports} reports`}
          color={Colors.textSecondary}
        />
        <StatPill
          icon="time-outline"
          value={outageLabel ?? `Updated ${dayjs(neighbourhood.lastUpdated).fromNow()}`}
          color={neighbourhood.status === 'off' ? Colors.powerOff : Colors.textSecondary}
        />
        <StatPill
          icon="flash-outline"
          value={`~${neighbourhood.avgDailyHours}h/day avg`}
          color={Colors.textSecondary}
        />
      </View>

      {/* Confidence bar */}
      <View style={styles.confidenceRow}>
        <Text style={styles.confidenceLabel}>
          Data confidence: {Math.round(neighbourhood.confidence * 100)}%
        </Text>
        <View style={styles.bar}>
          <View
            style={[
              styles.barFill,
              {
                width: `${neighbourhood.confidence * 100}%` as any,
                backgroundColor: neighbourhood.confidence > 0.6 ? Colors.primary : Colors.alertAmber,
              },
            ]}
          />
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.reportBtn} onPress={onReportPress} activeOpacity={0.75}>
          <Ionicons name="radio-button-on-outline" size={16} color={Colors.textInverse} />
          <Text style={styles.reportBtnText}>Report status</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.detailBtn} onPress={onDetailPress} activeOpacity={0.75}>
          <Text style={styles.detailBtnText}>Full history</Text>
          <Ionicons name="chevron-forward" size={14} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function StatPill({ icon, value, color }: { icon: any; value: string; color: string }) {
  return (
    <View style={statStyles.pill}>
      <Ionicons name={icon} size={12} color={color} />
      <Text style={[statStyles.text, { color }]}>{value}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  text: { fontSize: 11, fontWeight: '500' },
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerLeft: { flex: 1, gap: 2, marginRight: Spacing.sm },
  name: { ...Typography.h3 },
  lga: { ...Typography.bodySmall },
  statsRow: { flexDirection: 'row', gap: Spacing.md, flexWrap: 'wrap' },
  confidenceRow: { gap: 5 },
  confidenceLabel: { ...Typography.label },
  bar: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: Radius.full },
  actions: { flexDirection: 'row', gap: Spacing.sm, marginTop: 2 },
  reportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingVertical: 10,
  },
  reportBtnText: { color: Colors.textInverse, fontWeight: '600', fontSize: 14 },
  detailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderWidth: 0.5,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.sm,
  },
  detailBtnText: { color: Colors.primary, fontWeight: '500', fontSize: 14 },
});
