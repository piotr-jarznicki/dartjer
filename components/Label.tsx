import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Text, StyleSheet, Pressable, View } from 'react-native'

interface Button {
  text: string
}

export default function Label({ text }: Button) {
  return (
    <View style={styles.container}>
      <View style={styles.background} />
      <Text style={styles.text}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 80,
    // width: 100,
    maxWidth: 200,
    paddingHorizontal: 20,
    height: 47,
    overflow: 'hidden',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FEAD1D',
    opacity: 0.1,
  },
  text: {
    color: '#FEAD1D',
    fontSize: 16,
    letterSpacing: 0.5,
    fontFamily: 'Benton-SansBold',
  },
})
