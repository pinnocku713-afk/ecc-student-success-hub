/**
 * File: components/FeedbackBanner.js
 * Authors & Contributions:
 *   - Orville baker: Global status banner with micro-interaction animation
 * Description:
 *   Displays real-time feedback for loading, saving, deleting, and failed actions
 *   across all screens using Animated spring transitions.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useAppContext } from '../context/AppContext';

export default function FeedbackBanner() {
  const { feedback, clearFeedback, theme } = useAppContext();
  const slideAnim = useRef(new Animated.Value(-20)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (feedback) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 6,
          tension: 110,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      slideAnim.setValue(-20);
      opacityAnim.setValue(0);
    }
  }, [feedback, slideAnim, opacityAnim]);

  if (!feedback) return null;

  const accentColor =
    feedback.type === 'error'
      ? theme.danger
      : feedback.type === 'success'
      ? theme.primary
      : theme.gold;

  return (
    <Animated.View
      accessible
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        {
          backgroundColor: theme.surface,
          borderColor: accentColor,
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <View style={styles.row}>
        {feedback.type === 'loading' ? (
          <ActivityIndicator size="small" color={accentColor} style={styles.icon} />
        ) : (
          <View style={[styles.dot, { backgroundColor: accentColor }]} />
        )}
        <Text style={[styles.text, { color: theme.textPrimary }]} numberOfLines={2}>
          {feedback.message}
        </Text>
      </View>

      <Animated.View style={{ transform: [{ scale: pressScale }] }}>
        <Pressable
          onPress={clearFeedback}
          onPressIn={() =>
            Animated.spring(pressScale, { toValue: 0.9, useNativeDriver: true }).start()
          }
          onPressOut={() =>
            Animated.spring(pressScale, { toValue: 1, useNativeDriver: true }).start()
          }
          accessibilityRole="button"
          accessibilityLabel="Dismiss feedback message"
          hitSlop={10}
          style={styles.closeBtn}
        >
          <Text style={[styles.closeText, { color: theme.textSecondary }]}>✕</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  icon: {
    marginRight: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
  },
  closeBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
