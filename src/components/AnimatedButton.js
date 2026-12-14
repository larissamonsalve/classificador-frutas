import React, { useRef } from 'react';
import { Animated, Pressable } from 'react-native';

export function AnimatedButton({
  onPress,
  disabled,
  style,
  wrapperStyle,
  children,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  function handlePressIn() {
    if (disabled) return;
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      speed: 28,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }

  function handlePressOut() {
    Animated.spring(scaleAnim, {
      toValue: 1,
      speed: 24,
      bounciness: 8,
      useNativeDriver: true,
    }).start();
  }

  return (
    <Animated.View
      style={[wrapperStyle, { transform: [{ scale: scaleAnim }] }]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={style}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}