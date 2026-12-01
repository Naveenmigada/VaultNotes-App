
import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WelcomeScreen({ navigation }) {
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(24)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 750,
        useNativeDriver: true,
      }),
      Animated.spring(slide, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, slide]);

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <View style={styles.container}>
        <View style={styles.glowTop} />
        <View style={styles.glowBottom} />

        {/* Brand */}
        <View style={styles.topBar}>
          <View style={styles.brandIcon}>
            <Text style={styles.brandIconText}>V</Text>
          </View>
          <Text style={styles.brandName}>VAULTNOTES</Text>

          <View style={styles.privateBadge}>
            <View style={styles.privateDot} />
            <Text style={styles.privateText}>YOUR PRIVATE SPACE</Text>
          </View>
        </View>

        <Animated.View
          style={[
            styles.mainContent,
            {
              opacity: fade,
              transform: [{ translateY: slide }],
            },
          ]}
        >
          {/* Illustration */}
          <View style={styles.visualContainer}>
            <View style={styles.visualGlow} />
            <View style={styles.visualRing} />

            <View style={styles.backCard}>
              <View style={styles.backCardTop} />
              <View style={styles.backCardLine} />
              <View style={styles.backCardLineShort} />
            </View>

            <View style={styles.frontCard}>
              <View style={styles.cardIcon}>
                <Text style={styles.cardIconText}>V</Text>
              </View>
              <View style={styles.frontLine} />
              <View style={styles.frontLine} />
              <View style={styles.frontLineShort} />
              <View style={styles.frontLine} />
            </View>

            <View style={styles.floatingStar}>
              <Text style={styles.starText}>✦</Text>
            </View>

            <View style={styles.floatingLock}>
              <Text style={styles.lockText}>◇</Text>
            </View>
          </View>

          {/* Intro */}
          <Text style={styles.eyebrow}>THINK. WRITE. KEEP.</Text>

          <Text style={styles.title}>
            Your mind has
            {'\n'}
            <Text style={styles.titleAccent}>a place here.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Capture your ideas, organize your notes, and keep
            everything that matters together in one personal workspace.
          </Text>

          {/* Feature cards */}
          <View style={styles.featureList}>
            <View style={styles.featureCard}>
              <View style={styles.featureIconBox}>
                <Text style={styles.featureIcon}>✎</Text>
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Capture your thoughts</Text>
                <Text style={styles.featureDescription}>
                  Write notes and save ideas as they come.
                </Text>
              </View>
              <Text style={styles.featureArrow}>›</Text>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIconBox}>
                <Text style={styles.featureIcon}>▤</Text>
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Stay organized</Text>
                <Text style={styles.featureDescription}>
                  Keep your notes grouped and easy to find.
                </Text>
              </View>
              <Text style={styles.featureArrow}>›</Text>
            </View>

            <View style={styles.featureCard}>
              <View style={styles.featureIconBox}>
                <Text style={styles.featureIcon}>◇</Text>
              </View>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>Your personal space</Text>
                <Text style={styles.featureDescription}>
                  Access your workspace with secure sign-in.
                </Text>
              </View>
              <Text style={styles.featureArrow}>›</Text>
            </View>
          </View>
        </Animated.View>

        {/* CTA */}
        <View style={styles.bottomSection}>
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('Login')}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              activeOpacity={1}
            >
              <Text style={styles.buttonText}>Get Started</Text>
              <Text style={styles.buttonArrow}>→</Text>
            </TouchableOpacity>
          </Animated.View>

          <Text style={styles.bottomCaption}>
            YOUR IDEAS. ONE BEAUTIFUL WORKSPACE.
          </Text>
        </View>
      </View>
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
    paddingHorizontal: 22,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },

  glowTop: {
    position: 'absolute',
    top: 100,
    alignSelf: 'center',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(99,102,241,0.12)',
  },

  glowBottom: {
    position: 'absolute',
    bottom: -100,
    left: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(79,70,229,0.10)',
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
  },

  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },

  brandIconText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
  },

  brandName: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },

  privateBadge: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(99,102,241,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.20)',
  },

  privateDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#6EE7B7',
    marginRight: 6,
  },

  privateText: {
    color: '#A5B4FC',
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 0.7,
  },

  mainContent: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 10,
  },

  visualContainer: {
    height: 155,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  visualGlow: {
    position: 'absolute',
    width: 155,
    height: 155,
    borderRadius: 78,
    backgroundColor: 'rgba(99,102,241,0.10)',
  },

  visualRing: {
    position: 'absolute',
    width: 145,
    height: 145,
    borderRadius: 73,
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.18)',
  },

  backCard: {
    position: 'absolute',
    width: 91,
    height: 116,
    borderRadius: 13,
    backgroundColor: '#34436A',
    padding: 13,
    transform: [{ rotate: '11deg' }, { translateX: 13 }],
  },

  backCardTop: {
    width: 28,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#A5B4FC',
    marginBottom: 14,
  },

  backCardLine: {
    width: '100%',
    height: 4,
    borderRadius: 3,
    backgroundColor: '#64748B',
    marginBottom: 9,
  },

  backCardLineShort: {
    width: '60%',
    height: 4,
    borderRadius: 3,
    backgroundColor: '#64748B',
  },

  frontCard: {
    width: 91,
    height: 120,
    borderRadius: 13,
    backgroundColor: '#F8FAFC',
    padding: 13,
    transform: [{ rotate: '-8deg' }],
    shadowColor: '#6366F1',
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
  },

  cardIcon: {
    width: 25,
    height: 25,
    borderRadius: 8,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  cardIconText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },

  frontLine: {
    height: 4,
    width: '100%',
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
    marginBottom: 8,
  },

  frontLineShort: {
    height: 4,
    width: '60%',
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
    marginBottom: 8,
  },

  floatingStar: {
    position: 'absolute',
    top: 12,
    right: '24%',
  },

  starText: {
    color: '#C4B5FD',
    fontSize: 22,
  },

  floatingLock: {
    position: 'absolute',
    bottom: 14,
    left: '24%',
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(30,41,59,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  lockText: {
    color: '#A5B4FC',
    fontSize: 19,
  },

  eyebrow: {
    color: '#A5B4FC',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.5,
    textAlign: 'center',
    marginBottom: 9,
  },

  title: {
    color: '#F8FAFC',
    fontSize: 33,
    lineHeight: 40,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.9,
  },

  titleAccent: {
    color: '#818CF8',
  },

  subtitle: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 16,
    paddingHorizontal: 8,
  },

  featureList: {
    gap: 8,
  },

  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30,41,59,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.15)',
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },

  featureIconBox: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: 'rgba(99,102,241,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  featureIcon: {
    color: '#A5B4FC',
    fontSize: 18,
  },

  featureContent: {
    flex: 1,
  },

  featureTitle: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 3,
  },

  featureDescription: {
    color: '#94A3B8',
    fontSize: 9,
  },

  featureArrow: {
    color: '#818CF8',
    fontSize: 22,
    paddingHorizontal: 5,
  },

  bottomSection: {
    paddingTop: 12,
    paddingBottom: 18,
  },

  button: {
    height: 54,
    borderRadius: 16,
    backgroundColor: '#6366F1',
    borderWidth: 1,
    borderColor: 'rgba(199,210,254,0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOpacity: 0.3,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },

  buttonArrow: {
    color: '#FFFFFF',
    fontSize: 21,
    marginLeft: 11,
  },

  bottomCaption: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.3,
    textAlign: 'center',
    marginTop: 13,
  },
});
