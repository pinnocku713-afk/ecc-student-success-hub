/**
 * File: screens/WelcomeScreen.js
 * Authors & Contributions:
 *   - Jahari H Shepherd : logo and all assets 
 *   - Urel pinnock: Welcome screen layout, logo, entrance animation and Get Started button micro-interaction
 *   
 * Description:
 *   First screen of the app. Shows the ECC Student Success Hub logo, name and purpose with an
 *   animated entrance, lets the student enter an optional first name, and opens the Dashboard.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  Animated,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { saveName } from '../data/tasks';

const FEATURES = ['📣 Announcements', '✅ Tasks', '🌙 Dark mode'];

export default function WelcomeScreen({ navigation }) {
  const [name, setName] = useState('');

  const handleStart = async () => {
    if (name.trim()) await saveName(name.trim());
    navigation.replace('Dashboard');
  };

  // Animated values
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoFade = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(40)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Entrance: the logo pops in first, then the text fades in and slides up
  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, friction: 5, useNativeDriver: true }),
        Animated.timing(logoFade, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(slide, { toValue: 0, duration: 700, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  // Button micro-interaction: shrinks while pressed
  const animateButton = (newSize) => {
    Animated.spring(buttonScale, {
      toValue: newSize,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Animated.View
          style={[styles.logoCard, { opacity: logoFade, transform: [{ scale: logoScale }] }]}
        >
          <Image
            source={require('../assets/ecc-logo.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="ECC Student Success Hub logo"
          />
        </Animated.View>

        <Animated.View
          style={[styles.textBlock, { opacity: fade, transform: [{ translateY: slide }] }]}
        >
          <Text style={styles.eyebrow}>EXCELSIOR COMMUNITY COLLEGE</Text>
          <Text style={styles.heading}>ECC Student Success Hub</Text>
          <View style={styles.divider} />
          <Text style={styles.purpose}>
            Read college announcements, organize your academic tasks and manage your settings, all
            in one place.
          </Text>

          <View style={styles.pills}>
            {FEATURES.map((item) => (
              <View key={item} style={styles.pill}>
                <Text style={styles.pillText}>{item}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.label}>What should we call you? (optional)</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Your first name"
            placeholderTextColor="#A9C9B6"
            maxLength={30}
            accessibilityLabel="Your first name"
          />

          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: pressed ? '#D99A00' : '#F8B818' },
              ]}
              onPressIn={() => animateButton(0.9)}
              onPressOut={() => animateButton(1)}
              onPress={handleStart}
              accessibilityRole="button"
              accessibilityLabel="Get Started"
            >
              <Text style={styles.buttonText}>Get Started</Text>
            </Pressable>
          </Animated.View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#075B2B',
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  logoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 16,
    marginBottom: 28,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  logo: {
    width: 140,
    height: 190,
  },
  textBlock: {
    width: '100%',
    maxWidth: 420,
  },
  eyebrow: {
    color: '#F8B818',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  heading: {
    color: 'white',
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 6,
  },
  divider: {
    width: 56,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#F8B818',
    alignSelf: 'center',
    marginVertical: 14,
  },
  purpose: {
    color: '#E4F2E9',
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    marginBottom: 18,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 24,
  },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    margin: 4,
  },
  pillText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    height: 50,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    paddingHorizontal: 14,
    fontSize: 16,
    color: 'white',
    marginBottom: 16,
  },
  button: {
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  buttonText: {
    color: '#1A1A1A',
    fontSize: 17,
    fontWeight: 'bold',
  },
});