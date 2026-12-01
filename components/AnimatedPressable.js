import React, { useRef } from 'react';
import { Pressable, Animated } from 'react-native';

export default function AnimatedPressable({ children, onPress, style }) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (newSize) => {
    Animated.spring(scale, {
      toValue: newSize,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scale }] }, style]}>
      <Pressable
        onPressIn={() => animate(0.96)}
        onPressOut={() => animate(1)}
        onPress={onPress}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}