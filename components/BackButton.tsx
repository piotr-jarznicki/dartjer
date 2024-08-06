import { router } from 'expo-router'
import React from 'react'
import { StyleSheet, Pressable, ViewStyle } from 'react-native'
import BackIcon from '../assets/icons/back.svg'

interface BackButton {
  onPress?: () => void
  left?: number
  top?: number
}

export default function BackButton({
  onPress,
  left = 20,
  top = 80,
}: BackButton) {
  const handleGoBack = () => {
    if (onPress) {
      onPress()
      return
    }
    router.back()
  }

  const containerStyle: ViewStyle = {
    ...styles.container,
    left,
    top,
  }

  return (
    <Pressable style={containerStyle} onPress={handleGoBack}>
      <BackIcon />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 1,
  },
})
