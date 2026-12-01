
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';

export default function AppAlert({
  visible,
  type = 'success',
  title,
  message,
  onClose,
  onConfirm,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  duration = 2500,
}) {
  const isConfirm = type === 'confirm';

  // Toast animation values
  const translateY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;

  const timerRef = useRef(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  // Always keep the latest callback without restarting animation
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const alertStyles = {
    success: {
      icon: '✓',
      color: '#22C55E',
      background: '#052E24',
      border: '#166534',
      defaultTitle: 'Success',
    },
    error: {
      icon: '✕',
      color: '#F87171',
      background: '#3B151C',
      border: '#7F1D1D',
      defaultTitle: 'Something went wrong',
    },
    info: {
      icon: 'i',
      color: '#60A5FA',
      background: '#172554',
      border: '#1D4ED8',
      defaultTitle: 'Information',
    },
    warning: {
      icon: '!',
      color: '#FBBF24',
      background: '#422006',
      border: '#92400E',
      defaultTitle: 'Warning',
    },
    confirm: {
      icon: '?',
      color: '#A5B4FC',
      background: '#1E1B4B',
      border: '#4338CA',
      defaultTitle: 'Are you sure?',
    },
  };

  const config = alertStyles[type] || alertStyles.info;

  const clearToastTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Close toast
  const closeToast = () => {
    if (closingRef.current) return;

    closingRef.current = true;
    clearToastTimer();

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -120,
        duration: 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 0.9,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        onCloseRef.current?.();
      }
    });
  };

  // Run toast animation only when a new toast becomes visible.
  // Confirmation alerts never enter this effect.
  useEffect(() => {
    if (!visible || isConfirm) {
      clearToastTimer();
      return;
    }

    closingRef.current = false;

    translateY.setValue(-120);
    opacity.setValue(0);
    scale.setValue(0.85);

    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        speed: 25,
        bounciness: 12,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        speed: 25,
        bounciness: 8,
        useNativeDriver: true,
      }),
    ]).start();

    timerRef.current = setTimeout(() => {
      closeToast();
    }, duration);

    return () => {
      clearToastTimer();
      translateY.stopAnimation();
      opacity.stopAnimation();
      scale.stopAnimation();
    };

    // Intentionally start only when visibility/type/duration changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, isConfirm, duration]);

  // Confirmation modal: independent from toast animation
  if (isConfirm) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View
              style={[
                styles.confirmIcon,
                { backgroundColor: config.color + '20' },
              ]}
            >
              <Text
                style={[
                  styles.confirmIconText,
                  { color: config.color },
                ]}
              >
                {config.icon}
              </Text>
            </View>

            <Text style={styles.modalTitle}>
              {title || config.defaultTitle}
            </Text>

            <Text style={styles.modalMessage}>
              {message}
            </Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                activeOpacity={0.8}
                onPress={onClose}
              >
                <Text style={styles.cancelText}>
                  {cancelText}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                activeOpacity={0.8}
                onPress={onConfirm}
              >
                <Text style={styles.confirmText}>
                  {confirmText}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  if (!visible) return null;

  // Toast notification
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.toastContainer,
        {
          opacity,
          transform: [
            { translateY },
            { scale },
          ],
        },
      ]}
    >
      <View
        style={[
          styles.toast,
          {
            backgroundColor: config.background,
            borderColor: config.border,
          },
        ]}
      >
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: config.color + '20' },
          ]}
        >
          <Text
            style={[
              styles.iconText,
              { color: config.color },
            ]}
          >
            {config.icon}
          </Text>
        </View>

        <View style={styles.toastContent}>
          <Text style={styles.toastTitle}>
            {title || config.defaultTitle}
          </Text>

          <Text style={styles.toastMessage}>
            {message}
          </Text>
        </View>

        <TouchableOpacity
          onPress={closeToast}
          style={styles.closeButton}
          activeOpacity={0.7}
        >
          <Text style={styles.closeText}>×</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    zIndex: 9999,
    elevation: 20,
  },

  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },

  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  iconText: {
    fontSize: 19,
    fontWeight: 'bold',
  },

  toastContent: {
    flex: 1,
  },

  toastTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 3,
  },

  toastMessage: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 18,
  },

  closeButton: {
    paddingHorizontal: 5,
    paddingVertical: 3,
  },

  closeText: {
    color: '#94A3B8',
    fontSize: 23,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  modalContent: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#111827',
    borderRadius: 22,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    elevation: 15,
  },

  confirmIcon: {
    width: 58,
    height: 58,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  confirmIconText: {
    fontSize: 27,
    fontWeight: 'bold',
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 10,
  },

  modalMessage: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 25,
  },

  buttonRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },

  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 11,
    backgroundColor: '#293548',
    borderWidth: 1,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },

  confirmButton: {
    flex: 1,
    height: 48,
    borderRadius: 11,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '600',
  },

  confirmText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
