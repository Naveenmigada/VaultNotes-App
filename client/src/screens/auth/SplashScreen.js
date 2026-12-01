// client/src/screens/auth/SplashScreen.js
import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SplashScreen({navigation, onFinish }) {
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslate = useRef(new Animated.Value(18)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;

useEffect(() => {
  const animation = Animated.sequence([
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
    ]),

    Animated.parallel([
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(textTranslate, {
        toValue: 0,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(lineWidth, {
        toValue: 1,
        duration: 900,
        useNativeDriver: false,
      }),
    ]),
  ]);

  animation.start();

  const timer = setTimeout(() => {
    if (onFinish) {
      // RootNavigator controls the initial app splash.
      onFinish();
    } else if (navigation) {
      // AuthNavigator controls the splash after logout.
      navigation.replace('Welcome');
    }
  }, 2200);

  return () => {
    animation.stop();
    clearTimeout(timer);
  };
}, [
  navigation,
  onFinish,
  logoScale,
  logoOpacity,
  textOpacity,
  textTranslate,
  lineWidth,
]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0F172A"
      />

      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />

      <View style={styles.centerContent}>
        <Animated.View
          style={[
            styles.logoOuter,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <View style={styles.logoInner}>
            <Text style={styles.logoText}>V</Text>
          </View>

          <View style={styles.logoSparkle}>
            <Text style={styles.sparkleText}>✦</Text>
          </View>
        </Animated.View>

        <Animated.View
          style={{
            opacity: textOpacity,
            transform: [{ translateY: textTranslate }],
            alignItems: 'center',
          }}
        >
          <Text style={styles.brand}>VAULTNOTES</Text>

          <Text style={styles.tagline}>
            Your thoughts. Your space. Your vault.
          </Text>
        </Animated.View>

        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: lineWidth.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>

      <Text style={styles.bottomText}>
        A SPACE FOR EVERYTHING THAT MATTERS
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glowOne: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(99,102,241,0.13)',
    top: '22%',
  },
  glowTwo: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(79,70,229,0.08)',
    bottom: '15%',
    right: -110,
  },
  centerContent: {
    alignItems: 'center',
    width: '100%',
  },
  logoOuter: {
    width: 112,
    height: 112,
    borderRadius: 34,
    backgroundColor: 'rgba(129,140,248,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    shadowColor: '#6366F1',
    shadowOpacity: 0.4,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  logoInner: {
    width: 82,
    height: 82,
    borderRadius: 26,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 49,
    fontWeight: '900',
  },
  logoSparkle: {
    position: 'absolute',
    top: -8,
    right: -7,
  },
  sparkleText: {
    color: '#C7D2FE',
    fontSize: 25,
  },
  brand: {
    color: '#F8FAFC',
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: 5,
  },
  tagline: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 10,
    letterSpacing: 0.5,
  },
  progressTrack: {
    width: 105,
    height: 3,
    borderRadius: 5,
    backgroundColor: '#26344D',
    overflow: 'hidden',
    marginTop: 45,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#818CF8',
    borderRadius: 5,
  },
  bottomText: {
    position: 'absolute',
    bottom: 28,
    color: '#64748B',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
});