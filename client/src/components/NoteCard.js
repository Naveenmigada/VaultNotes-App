
import React, { useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
  PanResponder,
  TouchableOpacity,
} from 'react-native';

export default function NoteCard({ note, onEdit, onDelete, onSummarize }) {
  const panX = useRef(new Animated.Value(0)).current;

  const resetPosition = () => {
    Animated.spring(panX, {
      toValue: 0,
      useNativeDriver: true,
      tension: 70,
      friction: 12,
    }).start();
  };

  const openActions = () => {
    Animated.spring(panX, {
      toValue: -180,
      useNativeDriver: true,
      tension: 70,
      friction: 12,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,

      onMoveShouldSetPanResponder: (_, gestureState) => {
        return (
          Math.abs(gestureState.dx) > Math.abs(gestureState.dy) &&
          Math.abs(gestureState.dx) > 10
        );
      },

      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0 && gestureState.dx > -200) {
          panX.setValue(gestureState.dx);
        } else if (gestureState.dx > 0) {
          panX.setValue(Math.min(gestureState.dx * 0.15, 10));
        }
      },

      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -70) {
          openActions();
        } else {
          resetPosition();
        }
      },

      onPanResponderTerminate: resetPosition,
    })
  ).current;

  const category = note.category || 'Uncategorized';

  return (
    <View style={styles.cardWrapper}>
      {/* Swipe Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.summarizeBtn]}
          onPress={() => {
            resetPosition();
            onSummarize?.();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.actionIcon}>✦</Text>
          <Text style={styles.actionText}>Summary</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.editBtn]}
          onPress={() => {
            resetPosition();
            onEdit?.();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.actionIcon}>✎</Text>
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.deleteBtn]}
          onPress={() => {
            resetPosition();
            onDelete?.();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.actionIcon}>⌫</Text>
          <Text style={styles.actionText}>Delete</Text>
        </TouchableOpacity>
      </View>

      {/* Main Note Card */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.card,
          {
            transform: [{ translateX: panX }],
          },
        ]}
      >
        {/* Subtle top accent */}
        <View style={styles.topAccent} />

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.titleContainer}>
              <Text
                style={styles.cardTitle}
                numberOfLines={1}
              >
                {note.title || 'Untitled Note'}
              </Text>
            </View>

            <View style={styles.categoryBadge}>
              <View style={styles.categoryDot} />
              <Text
                style={styles.categoryText}
                numberOfLines={1}
              >
                {category}
              </Text>
            </View>
          </View>

          <Text
            style={styles.cardBody}
            numberOfLines={2}
          >
            {note.content || 'No additional content'}
          </Text>

          <View style={styles.cardFooter}>
            <View style={styles.noteType}>
              <Text style={styles.noteTypeIcon}>▤</Text>
              <Text style={styles.noteTypeText}>NOTE</Text>
            </View>

            <Text style={styles.swipeHint}>
              Swipe left for options  ›
            </Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    position: 'relative',
    marginBottom: 13,
    borderRadius: 19,
    overflow: 'hidden',
    backgroundColor: '#111827',
  },

  // Swipe actions
  actionsContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 180,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'stretch',
  },

  actionBtn: {
    width: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },

  summarizeBtn: {
    backgroundColor: '#4F46E5',
  },

  editBtn: {
    backgroundColor: '#0F766E',
  },

  deleteBtn: {
    backgroundColor: '#BE123C',
  },

  actionIcon: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 5,
  },

  actionText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },

  // Main card
  card: {
    backgroundColor: '#1A263A',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.17)',
    minHeight: 116,
    justifyContent: 'center',
    overflow: 'hidden',
  },

  topAccent: {
    position: 'absolute',
    top: 0,
    left: 18,
    right: 18,
    height: 1,
    backgroundColor: 'rgba(165, 180, 252, 0.25)',
  },

  cardContent: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 9,
  },

  titleContainer: {
    flex: 1,
    marginRight: 10,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: 0.1,
  },

  categoryBadge: {
    maxWidth: 115,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(129, 140, 248, 0.22)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },

  categoryDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#A5B4FC',
    marginRight: 6,
  },

  categoryText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#C7D2FE',
  },

  cardBody: {
    fontSize: 12,
    lineHeight: 19,
    color: '#A3B1C6',
    marginBottom: 11,
  },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  noteType: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  noteTypeIcon: {
    color: '#818CF8',
    fontSize: 12,
    marginRight: 5,
  },

  noteTypeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#818CF8',
  },

  swipeHint: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '500',
  },
});
