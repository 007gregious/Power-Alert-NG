// ─── PredictionsScreen — upcoming outage predictions + DisCo notices ───────
import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { fetchMyPredictions } from '../store/slices/predictionsSlice';
import { OutagePrediction, DiscoNotice } from '../types';
import { Colors, Spacing, Radius, Typography } from '../utils/theme';

export function PredictionsScreen() {
  const dispatch = useAppDispatch();
  const { predictions, discoNotices, isLoading } = useAppSelector((s) => s.predictions);
  const { user } = useAppSelector((s) => s.auth);

  useEffect(() => { dispatch(fetchMyPredictions()); }, []);

  const SOURCE_LABELS: Record<OutagePrediction['source'], string> = {
    ml_model:    'AI prediction',
    disco_notice: 'DisCo notice',
    pattern:     'Pattern match',
    social:      'Social signal',
  };

  const renderPrediction = ({ item }: { item: OutagePrediction }) => {
    const goingOff = item.predictedOffAt
      ? dayjs(item.predictedOffAt).format('h:mm A')
      : null;
    const comingOn = item.predictedOnAt
      ? dayjs(item.predictedOnAt).format('h:mm A')
      : null;

    return (
      <View style={styles.predCard}>
        <View style={styles.predHeader}>
          <View style={styles.predIconWrap}>
            <Ionicons name="time-outline" size={18} color={Colors.alertAmber} />
          </View>
          <View style={styles.predMeta}>
            <Text style={styles.predTitle}>
              {goingOff ? `Power off ~${goingOff}` : `Power on ~${comingOn}`}
            </Text>
            <Text style={styles.predSub}>
              {item.windowHours}h window · {SOURCE_LABELS[item.source]}
            </Text>
          </View>
          <View style={styles.confBadge}>
            <Text style={styles.confText}>{Math.round(item.confidence * 100)}%</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderNotice = ({ item }: { item: DiscoNotice }) => (
    <View style={styles.noticeCard}>
      <View style={styles.noticeHeader}>
        <View style={[styles.discoTag, { backgroundColor: '#EEEDFE' }]}>
          <Text style={[styles.discoTagText, { color: '#534AB7' }]}>{item.disco}</Text>
        </View>
        <Text style={styles.noticeDates}>
          {dayjs(item.startDate).format('D MMM')} → {dayjs(item.endDate).format('D MMM')}
          {'  '}{item.startTime}–{item.endTime}
        </Text>
      </View>
      <Text style={styles.noticeTitle}>{item.title}</Text>
      <Text style={styles.noticeSub}>
        Affects: {item.affectedAreas.slice(0, 3).join(', ')}
        {item.affectedAreas.length > 3 ? ` +${item.affectedAreas.length - 3} more` : ''}
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading predictions for {user?.neighbourhood}…</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={[]}
      renderItem={null}
      ListHeaderComponent={
        <>
          <Text style={styles.screenTitle}>Upcoming outages</Text>
          <Text style={styles.screenSub}>
            For {user?.neighbourhood ?? 'your area'} · Powered by community reports + AI
          </Text>

          {predictions.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="partly-sunny-outline" size={40} color={Colors.textTertiary} />
              <Text style={styles.emptyTitle}>No predictions yet</Text>
              <Text style={styles.emptySub}>
                More community reports = better predictions. Keep reporting!
              </Text>
            </View>
          )}

          {predictions.map((p, i) => renderPrediction({ item: p }))}

          {discoNotices.length > 0 && (
            <>
              <Text style={[styles.screenTitle, { marginTop: Spacing.xl }]}>
                Official DisCo notices
              </Text>
              <Text style={styles.screenSub}>Scraped automatically from distribution companies</Text>
              {discoNotices.map((n, i) => renderNotice({ item: n }))}
            </>
          )}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, gap: Spacing.md },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  loadingText: { ...Typography.bodySmall },
  screenTitle: { ...Typography.h2, marginBottom: 2 },
  screenSub: { ...Typography.bodySmall, marginBottom: Spacing.md },
  predCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: Colors.alertAmber,
  },
  predHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  predIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.alertAmberBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  predMeta: { flex: 1, gap: 2 },
  predTitle: { ...Typography.h3, fontSize: 14 },
  predSub: { ...Typography.bodySmall },
  confBadge: {
    backgroundColor: Colors.alertAmberBg,
    borderRadius: Radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  confText: { color: Colors.alertAmber, fontWeight: '600', fontSize: 13 },
  noticeCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  noticeHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  discoTag: { borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 3 },
  discoTagText: { fontSize: 11, fontWeight: '600' },
  noticeDates: { ...Typography.bodySmall, flex: 1 },
  noticeTitle: { ...Typography.h3, fontSize: 14 },
  noticeSub: { ...Typography.bodySmall },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyTitle: { ...Typography.h3, color: Colors.textSecondary },
  emptySub: { ...Typography.bodySmall, textAlign: 'center', maxWidth: 260 },
});
