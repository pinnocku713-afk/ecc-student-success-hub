import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, Pressable, Animated, StyleSheet } from 'react-native';
import { saveName } from '../data/tasks';

export default function WelcomeScreen({ navigation }) {
  const [name, setName] = useState('');

  const handleStart = async () => {
    if (name.trim()) await saveName(name.trim());
    navigation.replace('Dashboard');
  };

  // Button micro-interaction: shrinks while pressed
  const scale = useRef(new Animated.Value(1)).current;

  // Entrance animation: content fades in and slides up when the screen opens
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 900, useNativeDriver: true }),
    ]).start();
  }, []);

  const animateButton = (newSize) => {
    Animated.spring(scale, {
      toValue: newSize,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.container}>
      <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
        <Text style={styles.heading}>ECC Student Success Hub</Text>
        <Text style={styles.purpose}>
          Read college announcements, organize your academic tasks and manage your settings.
        </Text>

        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Your first name (optional)"
          placeholderTextColor="#6B7F72"
          maxLength={30}
          accessibilityLabel="Your first name"
        />

        <Animated.View style={{ transform: [{ scale: scale }] }}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 48,
    borderRadius: 12,
    backgroundColor: 'white',
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 16,
    color: '#16201A',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
    backgroundColor: '#075B2B',
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: 'white',
    marginBottom: 20,
  },
  purpose: {
    fontSize: 16,
    textAlign: 'center',
    color: '#E4F2E9',
    marginBottom: 30,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    minHeight: 50,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#1A1A1A',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
