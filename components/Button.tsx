import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Text, StyleSheet, Pressable, ViewStyle, TextStyle } from 'react-native'

interface ButtonProps {
  text: string
  onPress: () => void
  style?: ViewStyle
  theme?: 'green' | 'red'
}

export default function Button({
  text,
  onPress,
  style,
  theme = 'green',
}: ButtonProps) {
  const gradientColors =
    theme === 'green' ? ['#53E88B', '#15BE77'] : ['#FF5C5C', '#FF2525']

  return (
    <Pressable style={[styles.container, style]} onPress={onPress}>
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.gradient}
      >
        <Text style={styles.text}>{text}</Text>
      </LinearGradient>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 15,
    backgroundColor: '#252525',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    width: 141,
    height: 57,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    letterSpacing: 0.5,
    borderRadius: 15,
    fontFamily: 'BentonSansMedium',
  } as TextStyle,
  gradient: {
    borderRadius: 15,
    width: 141,
    height: 57,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
