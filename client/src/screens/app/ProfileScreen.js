
import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();

  const email = user?.email || 'No email found';
  const avatarLetter = email?.[0]?.toUpperCase() || 'U';
  const userId = user?.id || 'N/A';

  const formatUserId = (id) => {
    if (id === 'N/A') return id;
    if (id.length > 24) {
      return `${id.substring(0, 12)}...${id.substring(id.length - 8)}`;
    }
    return id;
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Header */}
        <View style={styles.topHeader}>
          <View>
            <Text style={styles.brand}>VAULTNOTES</Text>
            <Text style={styles.pageTitle}>My Profile</Text>
          </View>

          <View style={styles.headerIcon}>
            <Text style={styles.headerIconText}>⚙</Text>
          </View>
        </View>

        {/* Profile Hero */}
        <View style={styles.profileHero}>
          <View style={styles.avatarOuter}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{avatarLetter}</Text>
            </View>
            <View style={styles.onlineIndicator} />
          </View>

          <Text style={styles.profileName}>Your Account</Text>
          <Text style={styles.profileEmail}>{email}</Text>

          <View style={styles.accountBadge}>
            <View style={styles.badgeDot} />
            <Text style={styles.accountBadgeText}>ACCOUNT ACTIVE</Text>
          </View>
        </View>

        {/* Account Overview */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Account Overview</Text>
          <Text style={styles.sectionCaption}>YOUR DETAILS</Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Text style={styles.infoIconText}>✉</Text>
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email Address</Text>
              <Text style={styles.infoValue}>{email}</Text>
            </View>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Text style={styles.infoIconText}>◈</Text>
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>User ID</Text>
              <Text style={styles.infoValue}>{formatUserId(userId)}</Text>
            </View>
          </View>
        </View>

        {/* Security */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Security</Text>
          <Text style={styles.sectionCaption}>AUTHENTICATION</Text>
        </View>

        <View style={styles.securityCard}>
          <View style={styles.securityIcon}>
            <Text style={styles.securityIconText}>⌑</Text>
          </View>

          <View style={styles.securityContent}>
            <Text style={styles.securityTitle}>Passwordless Sign-in</Text>
            <Text style={styles.securityDescription}>
              Email OTP authentication with secure JWT sessions.
            </Text>
          </View>

          <View style={styles.secureBadge}>
            <Text style={styles.secureBadgeText}>SECURE</Text>
          </View>
        </View>

        {/* Account Actions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Account Actions</Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={logout}
          activeOpacity={0.8}
        >
          <View style={styles.logoutIconContainer}>
            <Text style={styles.logoutIcon}>↗</Text>
          </View>

          <View style={styles.logoutContent}>
            <Text style={styles.logoutTitle}>Log Out</Text>
            <Text style={styles.logoutDescription}>
              Sign out from your VaultNotes account
            </Text>
          </View>

          <Text style={styles.logoutArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text style={styles.backArrow}>←</Text>
          <Text style={styles.backButtonText}>Back to Dashboard</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerBrand}>VAULTNOTES</Text>
          <Text style={styles.footerText}>
            Your thoughts. Your space. Your vault.
          </Text>
          <Text style={styles.version}>MADE FOR YOUR IDEAS</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 35,
  },

  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },

  brand: {
    color: '#818CF8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.5,
    marginBottom: 5,
  },

  pageTitle: {
    color: '#F8FAFC',
    fontSize: 27,
    fontWeight: '800',
  },

  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#1A2740',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerIconText: {
    color: '#A5B4FC',
    fontSize: 21,
  },

  profileHero: {
    alignItems: 'center',
    paddingVertical: 25,
    paddingHorizontal: 15,
    backgroundColor: '#17243A',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.20)',
    marginBottom: 30,
  },

  avatarOuter: {
    width: 106,
    height: 106,
    borderRadius: 53,
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    backgroundColor: 'rgba(99,102,241,0.12)',
  },

  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#29375A',
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 35,
    fontWeight: '800',
  },

  onlineIndicator: {
    position: 'absolute',
    right: 5,
    bottom: 7,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#34D399',
    borderWidth: 3,
    borderColor: '#17243A',
  },

  profileName: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 5,
  },

  profileEmail: {
    color: '#94A3B8',
    fontSize: 13,
    marginBottom: 15,
  },

  accountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52,211,153,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.20)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34D399',
    marginRight: 7,
  },

  accountBadgeText: {
    color: '#6EE7B7',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
    marginTop: 3,
  },

  sectionTitle: {
    color: '#F1F5F9',
    fontSize: 16,
    fontWeight: '700',
  },

  sectionCaption: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
  },

  infoCard: {
    backgroundColor: '#17243A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.13)',
    paddingHorizontal: 16,
    paddingVertical: 5,
    marginBottom: 27,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },

  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(99,102,241,0.13)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  infoIconText: {
    color: '#A5B4FC',
    fontSize: 19,
    fontWeight: '600',
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 5,
  },

  infoValue: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },

  cardDivider: {
    height: 1,
    backgroundColor: 'rgba(148,163,184,0.10)',
    marginLeft: 53,
  },

  securityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#17243A',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.13)',
    borderRadius: 18,
    padding: 15,
    marginBottom: 28,
  },

  securityIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(52,211,153,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  securityIconText: {
    color: '#6EE7B7',
    fontSize: 24,
  },

  securityContent: {
    flex: 1,
  },

  securityTitle: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 5,
  },

  securityDescription: {
    color: '#94A3B8',
    fontSize: 10,
    lineHeight: 16,
  },

  secureBadge: {
    backgroundColor: 'rgba(52,211,153,0.10)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    marginLeft: 5,
  },

  secureBadgeText: {
    color: '#6EE7B7',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.20)',
    borderRadius: 17,
    padding: 15,
    marginBottom: 15,
  },

  logoutIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: 'rgba(239,68,68,0.13)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  logoutIcon: {
    color: '#F87171',
    fontSize: 23,
    fontWeight: '600',
  },

  logoutContent: {
    flex: 1,
  },

  logoutTitle: {
    color: '#FCA5A5',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },

  logoutDescription: {
    color: '#94A3B8',
    fontSize: 10,
  },

  logoutArrow: {
    color: '#F87171',
    fontSize: 25,
    marginLeft: 8,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
  },

  backArrow: {
    color: '#A5B4FC',
    fontSize: 18,
    marginRight: 8,
  },

  backButtonText: {
    color: '#A5B4FC',
    fontSize: 12,
    fontWeight: '600',
  },

  footer: {
    alignItems: 'center',
    marginTop: 26,
  },

  footerLine: {
    width: 45,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#6366F1',
    marginBottom: 15,
  },

  footerBrand: {
    color: '#818CF8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.5,
    marginBottom: 5,
  },

  footerText: {
    color: '#64748B',
    fontSize: 11,
    marginBottom: 10,
  },

  version: {
    color: '#475569',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
});
