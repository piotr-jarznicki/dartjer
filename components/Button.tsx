import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Text, StyleSheet, Pressable } from 'react-native'

interface Button {
  text: string
  onPress: () => void
}

export default function Button({ text, onPress }: Button) {
  return (
    <Pressable style={styles.container} onPress={onPress}>
      <LinearGradient
        colors={['#53E88B', '#15BE77']}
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
    fontFamily: 'Benton-SansBold',
  },
  gradient: {
    borderRadius: 15,
    width: 141,
    height: 57,
    justifyContent: 'center',
    alignItems: 'center',
  },
})
