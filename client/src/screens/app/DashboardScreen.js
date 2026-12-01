
import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  BackHandler,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../../context/AuthContext';
import { fetchNotesApi, deleteNoteApi } from '../../services/api';
import NoteCard from '../../components/NoteCard';
import AppAlert from '../../components/appAlert';

export default function DashboardScreen({ navigation, route }) {
  const { user, token } = useAuth();
  const insets = useSafeAreaInsets();

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exitToastVisible, setExitToastVisible] = useState(false);

  const lastBackPress = useRef(0);
  const toastTimer = useRef(null);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: null,
  });

  // Show custom toast for half a second
  const showExitToast = useCallback(() => {
    setExitToastVisible(true);

    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }

    toastTimer.current = setTimeout(() => {
      setExitToastVisible(false);
      toastTimer.current = null;
    }, 800);
  }, []);

  const showAlert = useCallback((type, title, message) => {
    setAlertConfig({
      visible: true,
      type,
      title,
      message,
      onConfirm: null,
    });
  }, []);

  const hideAlert = useCallback(() => {
    setAlertConfig((prev) => ({
      ...prev,
      visible: false,
      onConfirm: null,
    }));
  }, []);

  const showConfirm = useCallback((title, message, onConfirmAction) => {
    setAlertConfig({
      visible: true,
      type: 'confirm',
      title,
      message,
      onConfirm: onConfirmAction,
    });
  }, []);

  // Android double-back-to-exit
  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        const now = Date.now();

        if (now - lastBackPress.current < 2000) {
          if (toastTimer.current) {
            clearTimeout(toastTimer.current);
            toastTimer.current = null;
          }

          BackHandler.exitApp();
          return true;
        }

        lastBackPress.current = now;
        showExitToast();

        return true;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        handleBackPress
      );

      return () => {
        subscription.remove();

        if (toastTimer.current) {
          clearTimeout(toastTimer.current);
          toastTimer.current = null;
        }

        setExitToastVisible(false);
        lastBackPress.current = 0;
      };
    }, [showExitToast])
  );

  const loadNotes = useCallback(async () => {
    try {
      const fetchedNotes = await fetchNotesApi(token);
      setNotes(fetchedNotes);
    } catch (err) {
      console.error('Error loading notes:', err);
      showAlert(
        'error',
        'Load Failed',
        'Could not fetch your notes from the cloud.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, showAlert]);

// Refresh notes whenever Dashboard becomes active
useFocusEffect(
  useCallback(() => {
    loadNotes();
  }, [loadNotes])
);

// Display success notification received from NoteEditor
useEffect(() => {
  const successMessage = route.params?.successMessage;

  if (successMessage) {
    const isUpdate = successMessage.toLowerCase().includes('updated');

    showAlert(
      'success',
      isUpdate ? 'Updated' : 'Saved',
      successMessage
    );

    navigation.setParams({
      refresh: undefined,
      successMessage: undefined,
    });
  }
}, [route.params?.successMessage, navigation, showAlert]);
  // Handle navigation refresh and success message
useFocusEffect(
  useCallback(() => {
    const handleBackPress = () => {
      const now = Date.now();

      if (now - lastBackPress.current <= 1000) {
        if (toastTimer.current) {
          clearTimeout(toastTimer.current);
          toastTimer.current = null;
        }

        BackHandler.exitApp();
        return true;
      }

      lastBackPress.current = now;
      showExitToast();

      return true; // Prevent React Navigation from going back
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress
    );

    return () => {
      subscription.remove();
      lastBackPress.current = 0;

      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
        toastTimer.current = null;
      }
    };
  }, [showExitToast])
);

  // Delete note
  const handleDeleteNote = useCallback((noteId) => {
    showConfirm(
      'Delete Note',
      'Are you sure you want to permanently delete this note?',
      async () => {
        hideAlert();

        try {
          await deleteNoteApi(noteId, token);
          await loadNotes();

          showAlert(
            'success',
            'Deleted',
            'Note successfully removed from your vault.'
          );
        } catch (err) {
          showAlert(
            'error',
            'Deletion Failed',
            err?.error || 'Could not delete note.'
          );
        }
      }
    );
  }, [showConfirm, hideAlert, token, loadNotes, showAlert]);

  // Group notes by category
  const groupedNotes = notes.reduce((acc, note) => {
    const cat = note.category || 'Uncategorized';

    if (!acc[cat]) {
      acc[cat] = [];
    }

    acc[cat].push(note);
    return acc;
  }, {});

  const categories = Object.keys(groupedNotes);

  return (
    <View style={styles.mainContainer}>
      {/* Ambient background decoration */}
      <View style={styles.backgroundGlowTop} />
      <View style={styles.backgroundGlowBottom} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContainer,
          {
            paddingTop: insets.top + 18,
            paddingBottom: insets.bottom + 115,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadNotes();
            }}
            tintColor="#A5B4FC"
            colors={['#818CF8']}
            progressBackgroundColor="#1E293B"
          />
        }
      >
        {/* Dashboard Header */}
        <View style={styles.header}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.appLabel}>VAULTNOTES</Text>

            <Text style={styles.welcomeText}>
              Welcome back
            </Text>

            <Text style={styles.emailText} numberOfLines={1}>
              {user?.email || 'User'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.profileAvatarButton}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.75}
          >
            <View style={styles.avatarInner}>
              <Text style={styles.avatarText}>
                {user?.email?.[0]?.toUpperCase() || 'U'}
              </Text>
            </View>

            <View style={styles.onlineIndicator} />
          </TouchableOpacity>
        </View>

        {/* Overview Card */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewTopRow}>
            <View>
              <Text style={styles.overviewLabel}>
                YOUR COLLECTION
              </Text>

              <Text style={styles.overviewTitle}>
                Your thoughts,{"\n"}all in one place.
              </Text>
            </View>

            <View style={styles.overviewIconContainer}>
              <Text style={styles.overviewIcon}>✦</Text>
            </View>
          </View>

          <View style={styles.overviewDivider} />

          <View style={styles.overviewStats}>
            <View>
              <Text style={styles.statNumber}>{notes.length}</Text>
              <Text style={styles.statLabel}>Total notes</Text>
            </View>

            <View style={styles.statDivider} />

            <View>
              <Text style={styles.statNumber}>{categories.length}</Text>
              <Text style={styles.statLabel}>Categories</Text>
            </View>

            <View style={styles.collectionStatus}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Your vault</Text>
            </View>
          </View>
        </View>

        {/* Section Heading */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Your Notes</Text>
            <Text style={styles.sectionSubtitle}>
              Everything you've saved, organized.
            </Text>
          </View>

          <View style={styles.notesCountBadge}>
            <Text style={styles.notesCountText}>{notes.length}</Text>
          </View>
        </View>

        {/* Loading / Empty State / Notes */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#818CF8" />
            <Text style={styles.loadingText}>
              Opening your vault...
            </Text>
          </View>
        ) : notes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconOuter}>
              <View style={styles.emptyIconInner}>
                <Text style={styles.emptyIcon}>✎</Text>
              </View>
            </View>

            <Text style={styles.emptyTitle}>
              Your vault is waiting
            </Text>

            <Text style={styles.emptySubtitle}>
              Start capturing your ideas, thoughts and
              important moments. Your first note is just
              one tap away.
            </Text>

            <TouchableOpacity
              style={styles.emptyCreateButton}
              onPress={() =>
                navigation.navigate('NoteEditor', { categories })
              }
              activeOpacity={0.8}
            >
              <Text style={styles.emptyCreateButtonText}>
                +  Create your first note
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          categories.map((category, index) => (
            <View key={category} style={styles.categorySection}>
              <View style={styles.categoryHeader}>
                <View style={styles.categoryHeadingLeft}>
                  <View
                    style={[
                      styles.categoryIndicator,
                      index % 4 === 0 && styles.indicatorPurple,
                      index % 4 === 1 && styles.indicatorBlue,
                      index % 4 === 2 && styles.indicatorCyan,
                      index % 4 === 3 && styles.indicatorPink,
                    ]}
                  />

                  <Text style={styles.categoryTitle}>
                    {category}
                  </Text>
                </View>

                <View style={styles.categoryCountBadge}>
                  <Text style={styles.categoryCountText}>
                    {groupedNotes[category].length}
                  </Text>
                </View>
              </View>

              {groupedNotes[category].map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onEdit={() =>
                    navigation.navigate('NoteEditor', {
                      note,
                      categories,
                    })
                  }
                  onDelete={() => handleDeleteNote(note.id)}
                  onSummarize={() =>
                    navigation.navigate('Summary', {
                        note: note,
                    })
                    }
                />
              ))}
            </View>
          ))
        )}
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity
        style={[
          styles.fab,
          { bottom: insets.bottom + 16 },
        ]}
        onPress={() =>
          navigation.navigate('NoteEditor', { categories })
        }
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      {/* Custom exit toast */}
      {exitToastVisible && (
        <View
          pointerEvents="none"
          style={[
            styles.exitToast,
            { bottom: insets.bottom + 35 },
          ]}
        >
          <Text style={styles.exitToastText}>
            Press back again to exit
          </Text>
        </View>
      )}

      {/* App Alert */}
      <AppAlert
        visible={alertConfig.visible}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={hideAlert}
        onConfirm={alertConfig.onConfirm}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    overflow: 'hidden',
  },

  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 22,
  },

  backgroundGlowTop: {
    position: 'absolute',
    top: -130,
    right: -110,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(99, 102, 241, 0.10)',
  },

  backgroundGlowBottom: {
    position: 'absolute',
    bottom: 80,
    left: -150,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(79, 70, 229, 0.07)',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 26,
  },

  headerTextContainer: {
    flex: 1,
    paddingRight: 16,
  },

  appLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 3,
    color: '#818CF8',
    marginBottom: 10,
  },

  welcomeText: {
    fontSize: 15,
    color: '#94A3B8',
    fontWeight: '500',
    marginBottom: 4,
  },

  emailText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },

  profileAvatarButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(129, 140, 248, 0.17)',
    borderWidth: 1,
    borderColor: 'rgba(165, 180, 252, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },

  onlineIndicator: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#34D399',
    borderWidth: 2,
    borderColor: '#0F172A',
    right: 0,
    bottom: 0,
  },

  overviewCard: {
    backgroundColor: 'rgba(49, 46, 129, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(129, 140, 248, 0.23)',
    borderRadius: 25,
    padding: 21,
    marginBottom: 34,
    overflow: 'hidden',
  },

  overviewTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  overviewLabel: {
    color: '#A5B4FC',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 12,
  },

  overviewTitle: {
    color: '#F8FAFC',
    fontSize: 23,
    fontWeight: '800',
    lineHeight: 31,
  },

  overviewIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(129, 140, 248, 0.17)',
    borderWidth: 1,
    borderColor: 'rgba(165, 180, 252, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  overviewIcon: {
    color: '#C4B5FD',
    fontSize: 26,
  },

  overviewDivider: {
    height: 1,
    backgroundColor: 'rgba(203, 213, 225, 0.13)',
    marginTop: 21,
    marginBottom: 17,
  },

  overviewStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  statNumber: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
    marginBottom: 3,
  },

  statLabel: {
    color: '#A5B4FC',
    fontSize: 11,
    fontWeight: '500',
  },

  statDivider: {
    height: 34,
    width: 1,
    backgroundColor: 'rgba(203, 213, 225, 0.18)',
    marginHorizontal: 23,
  },

  collectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34D399',
    marginRight: 6,
  },

  statusText: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '600',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 23,
  },

  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 23,
    fontWeight: '800',
    marginBottom: 5,
  },

  sectionSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
  },

  notesCountBadge: {
    minWidth: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(129, 140, 248, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },

  notesCountText: {
    color: '#A5B4FC',
    fontSize: 14,
    fontWeight: '800',
  },

  loadingContainer: {
    alignItems: 'center',
    marginTop: 65,
  },

  loadingText: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 15,
  },

  emptyContainer: {
    alignItems: 'center',
    marginTop: 38,
    paddingHorizontal: 18,
    paddingVertical: 35,
    backgroundColor: 'rgba(30, 41, 59, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.13)',
    borderRadius: 25,
  },

  emptyIconOuter: {
    width: 92,
    height: 92,
    borderRadius: 30,
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(129, 140, 248, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 23,
  },

  emptyIconInner: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyIcon: {
    color: '#A5B4FC',
    fontSize: 36,
  },

  emptyTitle: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 11,
  },

  emptySubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 23,
  },

  emptyCreateButton: {
    backgroundColor: '#6366F1',
    borderRadius: 14,
    paddingHorizontal: 21,
    paddingVertical: 14,
  },

  emptyCreateButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  categorySection: {
    marginBottom: 27,
  },

  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    paddingHorizontal: 2,
  },

  categoryHeadingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  categoryIndicator: {
    width: 4,
    height: 19,
    borderRadius: 4,
    marginRight: 11,
  },

  indicatorPurple: {
    backgroundColor: '#A78BFA',
  },

  indicatorBlue: {
    backgroundColor: '#60A5FA',
  },

  indicatorCyan: {
    backgroundColor: '#22D3EE',
  },

  indicatorPink: {
    backgroundColor: '#F472B6',
  },

  categoryTitle: {
    color: '#E2E8F0',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  categoryCountBadge: {
    minWidth: 27,
    height: 25,
    borderRadius: 9,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(148, 163, 184, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  categoryCountText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },

  fab: {
    position: 'absolute',
    right: 23,
    width: 62,
    height: 62,
    borderRadius: 22,
    backgroundColor: '#6366F1',
    borderWidth: 1,
    borderColor: 'rgba(199, 210, 254, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#6366F1',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },

  // Custom Android-style exit toast
  exitToast: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: '#323232',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    elevation: 6,
    zIndex: 9999,
  },

  exitToastText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
});
