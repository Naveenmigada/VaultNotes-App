// client/src/screens/auth/OtpVerifyScreen.js
import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { verifyOtpApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import AppAlert from '../../components/appAlert'; // Fixed casing

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function OtpVerifyScreen({ route, navigation }) {
  const { email, successMessage } = route.params || {};

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const otpInputRef = useRef(null);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: null,
  });

  const showAlert = (type, title, message) => {
    setAlertConfig({
      visible: true,
      type,
      title,
      message,
      onConfirm: null,
    });
  };

  useEffect(() => {
    if (successMessage) {
      showAlert('success', 'Code Sent', successMessage);
    }
  }, [successMessage]);

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      showAlert(
        'warning',
        'Incomplete Code',
        'Please enter the complete 6-digit OTP code.'
      );
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      const data = await verifyOtpApi(email, otp);
      await login(data.token, data.user);
    } catch (err) {
      showAlert(
        'error',
        'Verification Failed',
        err.error || 'Invalid OTP code. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const maskedEmail = (value = '') => {
    const parts = value.split('@');

    if (parts.length !== 2 || !parts[0]) {
      return value;
    }

    const name = parts[0];
    const visible = name.length <= 2 ? name[0] : name.slice(0, 2);

    return `${visible}${'*'.repeat(Math.min(Math.max(name.length - visible.length, 2), 5))}@${parts[1]}`;
  };

  const focusOtpInput = () => {
    if (!loading) {
      otpInputRef.current?.focus();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.glowTop} />

          {/* Header */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              disabled={loading}
              activeOpacity={0.7}
            >
              <Text style={styles.backArrow}>‹</Text>
            </TouchableOpacity>

            <View style={styles.brandContainer}>
              <View style={styles.brandIcon}>
                <Text style={styles.brandIconText}>V</Text>
              </View>
              <Text style={styles.brandName}>VAULTNOTES</Text>
            </View>

            <View style={styles.headerSpacer} />
          </View>

          {/* Main content */}
          <View style={styles.mainContent}>
            <View style={styles.heroIconContainer}>
              <View style={styles.heroGlow} />

              <View style={styles.heroIcon}>
                <Text style={styles.heroIconText}>✉</Text>
              </View>

              <View style={styles.checkBadge}>
                <Text style={styles.checkBadgeText}>✓</Text>
              </View>
            </View>

            <Text style={styles.eyebrow}>SECURE VERIFICATION</Text>

            <Text style={styles.title}>
              Check your
              {'\n'}
              <Text style={styles.titleAccent}>inbox.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Enter the six-digit verification code sent to your
              email to securely access your VaultNotes workspace.
            </Text>

            {/* Email glass card */}
            <View style={styles.emailCard}>
              <View style={styles.emailIconContainer}>
                <Text style={styles.emailIcon}>✉</Text>
              </View>

              <View style={styles.emailContent}>
                <Text style={styles.emailLabel}>VERIFICATION SENT TO</Text>
                <Text style={styles.emailValue}>
                  {maskedEmail(email)}
                </Text>
              </View>

              <View style={styles.sentBadge}>
                <View style={styles.sentDot} />
                <Text style={styles.sentText}>SENT</Text>
              </View>
            </View>

            {/* OTP glass card */}
            <View style={styles.formCard}>
              <View style={styles.cardHighlight} />

              <Text style={styles.formTitle}>Enter your code</Text>
              <Text style={styles.formSubtitle}>
                Type the 6-digit code from your email.
              </Text>

              {/* Six circular OTP indicators */}
              <TouchableOpacity
                activeOpacity={1}
                onPress={focusOtpInput}
                style={styles.otpContainer}
                disabled={loading}
              >
                <View style={styles.otpCircles}>
                  {Array.from({ length: 6 }, (_, index) => {
                    const digit = otp[index];
                    const isActive = index === otp.length && otp.length < 6;

                    return (
                      <View
                        key={index}
                        style={[
                          styles.otpCircle,
                          isActive && styles.otpCircleActive,
                          digit && styles.otpCircleFilled,
                        ]}
                      >
                        <Text style={styles.otpDigit}>
                          {digit || ''}
                        </Text>
                        {!digit && isActive && (
                          <View style={styles.activeDot} />
                        )}
                      </View>
                    );
                  })}
                </View>

                <TextInput
                  ref={otpInputRef}
                  style={styles.hiddenInput}
                  value={otp}
                  onChangeText={(value) => {
                    setOtp(value.replace(/[^0-9]/g, '').slice(0, 6));
                  }}
                  keyboardType="number-pad"
                  maxLength={6}
                  editable={!loading}
                  caretHidden
                  textContentType="oneTimeCode"
                  autoComplete="sms-otp"
                />
              </TouchableOpacity>

              <Text style={styles.otpHint}>
                {otp.length}/6 DIGITS ENTERED
              </Text>

              <TouchableOpacity
                style={[
                  styles.button,
                  loading && styles.buttonLoading,
                ]}
                onPress={handleVerifyOtp}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.buttonText}>
                      Verify & Login
                    </Text>
                    <Text style={styles.buttonArrow}>→</Text>
                  </>
                )}
              </TouchableOpacity>

              <View style={styles.securityNote}>
                <Text style={styles.securityIcon}>◇</Text>
                <Text style={styles.securityText}>
                  Your account is protected with secure authentication.
                </Text>
              </View>
            </View>

            {/* Back to email */}
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.changeEmailButton}
              disabled={loading}
              activeOpacity={0.7}
            >
              <Text style={styles.changeEmailText}>
                Wrong email address?
              </Text>
              <Text style={styles.changeEmailLink}> Go back</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.footerLine} />
            <Text style={styles.footerText}>
              ALMOST THERE. YOUR NOTES ARE WAITING.
            </Text>
            <Text style={styles.footerBrand}>
              VAULTNOTES  •  PRIVATE BY DESIGN
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AppAlert
        visible={alertConfig.visible}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={() =>
          setAlertConfig((prev) => ({
            ...prev,
            visible: false,
          }))
        }
        onConfirm={alertConfig.onConfirm}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 30,
    justifyContent: 'flex-start', // Changed from space-between so content scrolls correctly
    minHeight: SCREEN_HEIGHT - 60,
  },

  glowTop: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(99,102,241,0.10)',
    top: 110,
    alignSelf: 'center',
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(30,41,59,0.75)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  backArrow: {
    color: '#CBD5E1',
    fontSize: 30,
    lineHeight: 34,
    marginTop: -4,
  },

  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  brandIcon: {
    width: 29,
    height: 29,
    borderRadius: 9,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  brandIconText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },

  brandName: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },

  headerSpacer: {
    width: 40,
  },

  mainContent: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },

  heroIconContainer: {
    width: 82,
    height: 82,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  heroGlow: {
    position: 'absolute',
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: 'rgba(99,102,241,0.14)',
  },

  heroIcon: {
    width: 68,
    height: 68,
    borderRadius: 23,
    backgroundColor: 'rgba(99,102,241,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroIconText: {
    color: '#A5B4FC',
    fontSize: 31,
  },

  checkBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: '#10B981',
    borderWidth: 3,
    borderColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },

  eyebrow: {
    color: '#818CF8',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.3,
    marginBottom: 8,
  },

  title: {
    color: '#F8FAFC',
    fontSize: 32,
    lineHeight: 39,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.8,
  },

  titleAccent: {
    color: '#818CF8',
  },

  subtitle: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 16,
    paddingHorizontal: 5,
  },

  emailCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99,102,241,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.22)',
    borderRadius: 15,
    padding: 12,
    marginBottom: 13,
  },

  emailIconContainer: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: 'rgba(99,102,241,0.17)',
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  emailIcon: {
    color: '#A5B4FC',
    fontSize: 18,
  },

  emailContent: {
    flex: 1,
  },

  emailLabel: {
    color: '#818CF8',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 5,
  },

  emailValue: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '600',
  },

  sentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52,211,153,0.10)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },

  sentDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#6EE7B7',
    marginRight: 5,
  },

  sentText: {
    color: '#6EE7B7',
    fontSize: 8,
    fontWeight: '800',
  },

  formCard: {
    width: '100%',
    backgroundColor: 'rgba(30,41,59,0.75)',
    borderRadius: 21,
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.22)',
    padding: 17,
    overflow: 'hidden',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 7,
  },

  cardHighlight: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },

  formTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 5,
  },

  formSubtitle: {
    color: '#94A3B8',
    fontSize: 10,
    textAlign: 'center',
    marginBottom: 19,
  },

  otpContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  otpCircles: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  otpCircle: {
    width: 42,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(15,23,42,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  otpCircleActive: {
    borderColor: '#818CF8',
    borderWidth: 2,
    backgroundColor: 'rgba(99,102,241,0.13)',
  },

  otpCircleFilled: {
    borderColor: 'rgba(129,140,248,0.75)',
    backgroundColor: 'rgba(99,102,241,0.20)',
  },

  otpDigit: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '800',
  },

  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#A5B4FC',
  },

  hiddenInput: {
    position: 'absolute',
    width: '100%',
    height: 55,
    opacity: 0,
    color: 'transparent',
  },

  otpHint: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.4,
    textAlign: 'center',
    marginBottom: 17,
  },

  button: {
    height: 52,
    backgroundColor: '#6366F1',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(199,210,254,0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.24,
    shadowRadius: 9,
    elevation: 4,
  },

  buttonLoading: {
    opacity: 0.8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },

  buttonArrow: {
    color: '#FFFFFF',
    fontSize: 21,
    marginLeft: 10,
  },

  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },

  securityIcon: {
    color: '#6EE7B7',
    fontSize: 15,
    marginRight: 6,
  },

  securityText: {
    color: '#94A3B8',
    fontSize: 8,
  },

  changeEmailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
  },

  changeEmailText: {
    color: '#94A3B8',
    fontSize: 11,
  },

  changeEmailLink: {
    color: '#A5B4FC',
    fontSize: 11,
    fontWeight: '700',
  },

  footer: {
    alignItems: 'center',
    paddingTop: 16,
    marginTop: 'auto',
  },

  footerLine: {
    width: 35,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#6366F1',
    marginBottom: 12,
  },

  footerText: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 7,
    textAlign: 'center',
  },

  footerBrand: {
    color: '#475569',
    fontSize: 8,
    letterSpacing: 1,
  },
});