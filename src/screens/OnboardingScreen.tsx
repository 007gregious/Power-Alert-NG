// ─── OnboardingScreen — phone OTP + neighbourhood setup ───────────────────
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { requestOtp, verifyOtp, setNeighbourhood } from '../store/slices/authSlice';
import { Colors, Spacing, Radius, Typography } from '../utils/theme';

type Step = 'phone' | 'otp' | 'location';

// Top Nigerian LGAs for quick select — expand this list in production
const LAGOS_LGAS = [
  'Alimosho', 'Ajeromi-Ifelodun', 'Kosofe', 'Mushin', 'Oshodi-Isolo',
  'Ojo', 'Ikorodu', 'Surulere', 'Agege', 'Ikeja',
  'Somolu', 'Apapa', 'Lagos Island', 'Lagos Mainland', 'Shomolu',
  'Amuwo-Odofin', 'Badagry', 'Epe', 'Eti-Osa', 'Ibeju-Lekki',
  'Ifako-Ijaye', 'Ikosi-Ejirin', 'Ojodu', 'Onigbongbo',
];

export function OnboardingScreen() {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((s) => s.auth);

  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [neighbourhood, setNeighbourhoodInput] = useState('');
  const [lga, setLga] = useState('');
  const otpRef = useRef<TextInput>(null);

  const handlePhoneSubmit = async () => {
    const formatted = phone.startsWith('+') ? phone : `+234${phone.replace(/^0/, '')}`;
    const result = await dispatch(requestOtp(formatted));
    if (requestOtp.fulfilled.match(result)) setStep('otp');
  };

  const handleOtpSubmit = async () => {
    const formatted = phone.startsWith('+') ? phone : `+234${phone.replace(/^0/, '')}`;
    const result = await dispatch(verifyOtp({ phone: formatted, otp }));
    if (verifyOtp.fulfilled.match(result)) setStep('location');
  };

  const handleLocationSubmit = async () => {
    if (!neighbourhood.trim() || !lga) return;
    await dispatch(setNeighbourhood({ neighbourhood: neighbourhood.trim(), lga, city: 'Lagos' }));
    // Navigation handled by root navigator reacting to auth state
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Logo / hero */}
      <View style={styles.hero}>
        <View style={styles.logoWrap}>
          <Ionicons name="flash" size={32} color={Colors.primary} />
        </View>
        <Text style={styles.logoText}>PowerAlert NG</Text>
        <Text style={styles.tagline}>Know before the light goes.</Text>
      </View>

      {/* ── Step: Phone ── */}
      {step === 'phone' && (
        <View style={styles.form}>
          <Text style={styles.stepTitle}>Enter your phone number</Text>
          <Text style={styles.stepSub}>We'll send a one-time code to verify you.</Text>
          <View style={styles.phoneRow}>
            <View style={styles.dialCode}>
              <Text style={styles.dialCodeText}>🇳🇬 +234</Text>
            </View>
            <TextInput
              style={[styles.input, styles.phoneInput]}
              placeholder="0801 234 5678"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
              maxLength={11}
              returnKeyType="done"
              onSubmitEditing={handlePhoneSubmit}
            />
          </View>
          {error && <Text style={styles.error}>{error}</Text>}
          <TouchableOpacity
            style={[styles.btn, !phone && styles.btnDisabled]}
            onPress={handlePhoneSubmit}
            disabled={!phone || isLoading}
            activeOpacity={0.8}
          >
            {isLoading
              ? <ActivityIndicator color={Colors.textInverse} />
              : <Text style={styles.btnText}>Send code</Text>}
          </TouchableOpacity>
        </View>
      )}

      {/* ── Step: OTP ── */}
      {step === 'otp' && (
        <View style={styles.form}>
          <Text style={styles.stepTitle}>Enter the code</Text>
          <Text style={styles.stepSub}>Sent to {phone} via SMS.</Text>
          <TextInput
            ref={otpRef}
            style={[styles.input, styles.otpInput]}
            placeholder="_ _ _ _ _ _"
            keyboardType="number-pad"
            value={otp}
            onChangeText={setOtp}
            maxLength={6}
            autoFocus
            textAlign="center"
            letterSpacing={8}
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <TouchableOpacity
            style={[styles.btn, otp.length < 6 && styles.btnDisabled]}
            onPress={handleOtpSubmit}
            disabled={otp.length < 6 || isLoading}
            activeOpacity={0.8}
          >
            {isLoading
              ? <ActivityIndicator color={Colors.textInverse} />
              : <Text style={styles.btnText}>Verify</Text>}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setStep('phone')}>
            <Text style={styles.link}>← Change number</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── Step: Location setup ── */}
      {step === 'location' && (
        <View style={styles.form}>
          <Text style={styles.stepTitle}>Where are you based?</Text>
          <Text style={styles.stepSub}>
            So we can show you power status for your neighbourhood.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Neighbourhood (e.g. Yaba, Ojota)"
            value={neighbourhood}
            onChangeText={setNeighbourhoodInput}
            autoCapitalize="words"
          />
          <Text style={styles.fieldLabel}>Select your LGA</Text>
          <View style={styles.lgaGrid}>
            {LAGOS_LGAS.slice(0, 12).map((l) => (
              <TouchableOpacity
                key={l}
                style={[styles.lgaChip, lga === l && styles.lgaChipSelected]}
                onPress={() => setLga(l)}
                activeOpacity={0.7}
              >
                <Text style={[styles.lgaChipText, lga === l && styles.lgaChipTextSelected]}>
                  {l}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            style={[styles.btn, (!neighbourhood || !lga) && styles.btnDisabled]}
            onPress={handleLocationSubmit}
            disabled={!neighbourhood || !lga || isLoading}
            activeOpacity={0.8}
          >
            {isLoading
              ? <ActivityIndicator color={Colors.textInverse} />
              : <Text style={styles.btnText}>Get started →</Text>}
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    padding: Spacing.xl,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  logoWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoText: { ...Typography.h1, fontSize: 26 },
  tagline: { ...Typography.body, color: Colors.textSecondary },
  form: { gap: Spacing.md },
  stepTitle: { ...Typography.h2 },
  stepSub: { ...Typography.body, color: Colors.textSecondary },
  phoneRow: { flexDirection: 'row', gap: Spacing.sm },
  dialCode: {
    backgroundColor: Colors.surface,
    borderWidth: 0.5,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    justifyContent: 'center',
  },
  dialCodeText: { fontWeight: '500', fontSize: 15 },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 0.5,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  phoneInput: { flex: 1 },
  otpInput: { fontSize: 28, paddingVertical: Spacing.lg },
  fieldLabel: { ...Typography.label, marginTop: 4 },
  lgaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  lgaChip: {
    borderWidth: 0.5,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.surface,
  },
  lgaChipSelected: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  lgaChipText: { fontSize: 13, color: Colors.textSecondary },
  lgaChipTextSelected: { color: Colors.primaryDark, fontWeight: '600' },
  btn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: Colors.textInverse, fontWeight: '600', fontSize: 16 },
  error: { color: Colors.powerOff, fontSize: 13 },
  link: { color: Colors.primary, fontSize: 14, textAlign: 'center', marginTop: 4 },
});
