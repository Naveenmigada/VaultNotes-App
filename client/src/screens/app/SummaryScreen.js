
import React, { useEffect, useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { generateNoteSummaryApi } from '../../services/api';

export default function SummaryScreen({ navigation, route }) {
  const { token } = useAuth();
  const insets = useSafeAreaInsets();

  const { note } = route.params;

  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const generateSummary = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setSummary('');

      const result = await generateNoteSummaryApi(note.id, token);

      setSummary(result.summary || '');
    } catch (err) {
      console.error('Summary screen error:', err);

      setError(
        err?.error ||
        err?.details ||
        'Unable to generate summary. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [note.id, token]);

  useEffect(() => {
    generateSummary();
  }, [generateSummary]);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + 12 },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>AI Summary</Text>
          <Text style={styles.headerSubtitle}>
            Your note, simplified
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 30 },
        ]}
      >
        <View style={styles.noteInfoCard}>
          <Text style={styles.noteLabel}>SUMMARY FOR</Text>

          <Text style={styles.noteTitle}>
            {note.title || 'Untitled Note'}
          </Text>

          <Text style={styles.category}>
            {note.category || 'Uncategorized'}
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View style={styles.summaryIcon}>
              <Text style={styles.sparkle}>✦</Text>
            </View>

            <View>
              <Text style={styles.summaryHeading}>
                Generated Summary
              </Text>
              <Text style={styles.summarySubheading}>
                Powered by AI
              </Text>
            </View>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator
                size="large"
                color="#818CF8"
              />

              <Text style={styles.loadingTitle}>
                Generating your summary...
              </Text>

              <Text style={styles.loadingSubtitle}>
                This may take a few moments.
              </Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorTitle}>
                Summary generation failed
              </Text>

              <Text style={styles.errorMessage}>
                {error}
              </Text>

              <TouchableOpacity
                style={styles.retryButton}
                onPress={generateSummary}
              >
                <Text style={styles.retryButtonText}>
                  Try Again
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.summaryText}>
              {summary}
            </Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1220',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148,163,184,0.12)',
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#1A263A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  backText: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 36,
  },

  headerTextContainer: {
    flex: 1,
  },

  headerTitle: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '800',
  },

  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 3,
  },

  scrollContent: {
    padding: 20,
  },

  noteInfoCard: {
    backgroundColor: '#1A263A',
    borderRadius: 17,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.15)',
  },

  noteLabel: {
    color: '#818CF8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 9,
  },

  noteTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '800',
  },

  category: {
    color: '#A5B4FC',
    fontSize: 11,
    marginTop: 8,
  },

  summaryCard: {
    backgroundColor: '#1A263A',
    borderRadius: 19,
    padding: 19,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.15)',
    minHeight: 230,
  },

  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },

  summaryIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: 'rgba(99,102,241,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  sparkle: {
    color: '#A5B4FC',
    fontSize: 21,
  },

  summaryHeading: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },

  summarySubheading: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 3,
  },

  summaryText: {
    color: '#CBD5E1',
    fontSize: 14,
    lineHeight: 24,
  },

  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 35,
  },

  loadingTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 17,
  },

  loadingSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 7,
  },

  errorContainer: {
    alignItems: 'center',
    paddingVertical: 25,
  },

  errorTitle: {
    color: '#FDA4AF',
    fontSize: 15,
    fontWeight: '800',
  },

  errorMessage: {
    color: '#CBD5E1',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 10,
  },

  retryButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 11,
    marginTop: 20,
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
});
