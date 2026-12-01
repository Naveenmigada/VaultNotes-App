
import React, { useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { sendOtpApi } from '../../services/api';
import AppAlert from '../../components/appAlert';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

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

  const handleSendOtp = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      showAlert(
        'warning',
        'Invalid Email',
        'Please enter a valid email address.'
      );
      return;
    }

    if (loading) return;

    setLoading(true);

    try {
      const data = await sendOtpApi(trimmedEmail);

      navigation.navigate('OtpVerify', {
        email: trimmedEmail,
        successMessage: data.message || 'Your verification code has been sent.',
      });
    } catch (err) {
      showAlert(
        'error',
        'Unable to Send Code',
        err.error || 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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

          {/* Main */}
          <View style={styles.mainContent}>
            <View style={styles.heroIconContainer}>
              <View style={styles.heroGlow} />
              <View style={styles.heroIcon}>
                <Text style={styles.heroIconText}>✉</Text>
              </View>
              <View style={styles.heroSparkle}>
                <Text style={styles.sparkleText}>✦</Text>
              </View>
            </View>

            <Text style={styles.eyebrow}>WELCOME BACK</Text>

            <Text style={styles.title}>
              Your space.
              {'\n'}
              <Text style={styles.titleAccent}>Your thoughts.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Sign in to your personal workspace. We'll send a
              one-time verification code to your email.
            </Text>

            {/* Glass form */}
            <View style={styles.formCard}>
              <View style={styles.cardHighlight} />

              <Text style={styles.formTitle}>Continue with email</Text>
              <Text style={styles.formSubtitle}>
                Enter your registered email address.
              </Text>

              <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>

              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>✉</Text>

                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor="#64748B"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  value={email}
                  onChangeText={setEmail}
                  returnKeyType="go"
                  onSubmitEditing={handleSendOtp}
                  editable={!loading}
                />
              </View>

              <TouchableOpacity
                style={[
                  styles.button,
                  loading && styles.buttonLoading,
                ]}
                onPress={handleSendOtp}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.buttonText}>Continue with Email</Text>
                    <Text style={styles.buttonArrow}>→</Text>
                  </>
                )}
              </TouchableOpacity>

              <View style={styles.securityNote}>
                <Text style={styles.securityIcon}>◇</Text>
                <Text style={styles.securityText}>
                  Passwordless sign-in. No password required.
                </Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.footerLine} />
            <Text style={styles.footerText}>
              YOUR THOUGHTS ARE WORTH PROTECTING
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
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 25,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },

  glowTop: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(99,102,241,0.10)',
    top: 120,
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
    marginTop: 28,
    marginBottom: 25,
  },

  heroIconContainer: {
    width: 82,
    height: 82,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 23,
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

  heroSparkle: {
    position: 'absolute',
    top: 0,
    right: -3,
  },

  sparkleText: {
    color: '#C4B5FD',
    fontSize: 21,
  },

  eyebrow: {
    color: '#818CF8',
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.5,
    marginBottom: 10,
  },

  title: {
    color: '#F8FAFC',
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.8,
  },

  titleAccent: {
    color: '#818CF8',
  },

  subtitle: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 27,
    paddingHorizontal: 5,
  },

  formCard: {
    backgroundColor: 'rgba(30,41,59,0.72)',
    borderRadius: 23,
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.22)',
    padding: 20,
    overflow: 'hidden',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.13,
    shadowRadius: 20,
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
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6,
  },

  formSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 17,
    marginBottom: 23,
  },

  inputLabel: {
    color: '#A5B4FC',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 9,
  },

  inputContainer: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15,23,42,0.72)',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.22)',
    paddingHorizontal: 14,
    marginBottom: 17,
  },

  inputIcon: {
    color: '#A5B4FC',
    fontSize: 18,
    marginRight: 11,
  },

  input: {
    flex: 1,
    height: '100%',
    color: '#F8FAFC',
    fontSize: 14,
    paddingVertical: 0,
  },

  button: {
    height: 54,
    backgroundColor: '#6366F1',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(199,210,254,0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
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
    marginTop: 17,
  },

  securityIcon: {
    color: '#6EE7B7',
    fontSize: 16,
    marginRight: 7,
  },

  securityText: {
    color: '#94A3B8',
    fontSize: 10,
  },

  footer: {
    alignItems: 'center',
    paddingTop: 10,
  },

  footerLine: {
    width: 35,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#6366F1',
    marginBottom: 13,
  },

  footerText: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 7,
    textAlign: 'center',
  },

  footerBrand: {
    color: '#475569',
    fontSize: 8,
    letterSpacing: 1,
  },
});
