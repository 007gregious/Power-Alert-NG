// ─── ReportScreen — one-tap outage reporting ──────────────────────────────
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { submitReport } from '../store/slices/reportsSlice';
import { Colors, Spacing, Radius, Typography } from '../utils/theme';
import dayjs from 'dayjs';

export function ReportScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const { isSubmitting, lastReportTime, error } = useAppSelector((s) => s.reports);
  const { user } = useAppSelector((s) => s.auth);
  const [submitted, setSubmitted] = useState<'on' | 'off' | null>(null);

  // Cooldown check
  const minutesSinceLast = lastReportTime
    ? dayjs().diff(dayjs(lastReportTime), 'minute')
    : 999;
  const onCooldown = minutesSinceLast < 10;

  const handleReport = async (status: 'on' | 'off') => {
    if (onCooldown) {
      Alert.alert(
        'Cooldown active',
        `You can report again in ${10 - minutesSinceLast} minute(s). This stops spamming.`
      );
      return;
    }

    // Get current location
    const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
    if (locStatus !== 'granted') {
      Alert.alert('Location needed', 'We need your location to pin the report to your area.');
      return;
    }
    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });

    const result = await dispatch(submitReport({
      status,
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      neighbourhood: user?.neighbourhood ?? 'Unknown',
    }));

    if (submitReport.fulfilled.match(result)) {
      setSubmitted(status);
      setTimeout(() => {
        setSubmitted(null);
        navigation.goBack();
      }, 2000);
    }
  };

  if (submitted) {
    return (
      <View style={[styles.container, styles.successContainer]}>
        <Ionicons
          name="checkmark-circle"
          size={72}
          color={submitted === 'on' ? Colors.powerOn : Colors.powerOff}
        />
        <Text style={styles.successTitle}>Report submitted!</Text>
        <Text style={styles.successSub}>
          {submitted === 'on'
            ? 'You told your neighbours light is on. Thank you!'
            : 'You told your neighbours light is off. Stay strong!'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What's your power status?</Text>
      <Text style={styles.sub}>
        Reporting from: <Text style={styles.neighbourhood}>{user?.neighbourhood}, {user?.lga}</Text>
      </Text>

      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={16} color={Colors.powerOff} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* The two big buttons — this is the core UX */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.statusBtn, styles.onBtn]}
          onPress={() => handleReport('on')}
          disabled={isSubmitting || onCooldown}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator color={Colors.textInverse} />
          ) : (
            <>
              <Ionicons name="flash" size={40} color={Colors.textInverse} />
              <Text style={styles.statusBtnTitle}>Light dey!</Text>
              <Text style={styles.statusBtnSub}>Power is on</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.statusBtn, styles.offBtn]}
          onPress={() => handleReport('off')}
          disabled={isSubmitting || onCooldown}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator color={Colors.textInverse} />
          ) : (
            <>
              <Ionicons name="flash-off" size={40} color={Colors.textInverse} />
              <Text style={styles.statusBtnTitle}>No light!</Text>
              <Text style={styles.statusBtnSub}>Power is out</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {onCooldown && (
        <View style={styles.cooldownBanner}>
          <Ionicons name="time-outline" size={14} color={Colors.alertAmber} />
          <Text style={styles.cooldownText}>
            Next report available in {10 - minutesSinceLast} min
          </Text>
        </View>
      )}

      {/* Streak / gamification nudge */}
      {user && user.reportCount > 0 && (
        <View style={styles.streak}>
          <Ionicons name="flame-outline" size={16} color={Colors.alertAmber} />
          <Text style={styles.streakText}>
            {user.reportCount} total reports · {user.streakDays}-day streak
          </Text>
        </View>
      )}

      <Text style={styles.privacy}>
        Your exact location is never shown publicly. Reports are aggregated by neighbourhood.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  successContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  successTitle: { ...Typography.h2 },
  successSub: { ...Typography.body, textAlign: 'center', color: Colors.textSecondary },
  title: { ...Typography.h1, marginTop: Spacing.lg },
  sub: { ...Typography.body, color: Colors.textSecondary },
  neighbourhood: { color: Colors.primary, fontWeight: '600' },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FAECE7',
    borderRadius: Radius.sm,
    padding: Spacing.md,
  },
  errorText: { color: Colors.powerOff, fontSize: 13, flex: 1 },
  buttonRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  statusBtn: {
    flex: 1,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
    gap: 8,
    minHeight: 160,
    justifyContent: 'center',
  },
  onBtn:  { backgroundColor: Colors.powerOn },
  offBtn: { backgroundColor: Colors.powerOff },
  statusBtnTitle: {
    color: Colors.textInverse,
    fontSize: 20,
    fontWeight: '700',
  },
  statusBtnSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
  },
  cooldownBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.alertAmberBg,
    borderRadius: Radius.sm,
    padding: Spacing.md,
  },
  cooldownText: { color: Colors.alertAmber, fontSize: 13, fontWeight: '500' },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
  },
  streakText: { color: Colors.textSecondary, fontSize: 13 },
  privacy: {
    ...Typography.bodySmall,
    textAlign: 'center',
    marginTop: 'auto',
  },
});
