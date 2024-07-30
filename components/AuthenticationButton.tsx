import React from 'react'
import { Text, StyleSheet, Pressable } from 'react-native'
import GoogleIcon from '../assets/icons/google.svg'
import FacebookIcon from '../assets/icons/facebook.svg'

interface AuthenticationButtonProps {
  text: string
  method: string
  onPress: () => void
}

const getIcon = (method: string) => {
  switch (method) {
    case 'Google':
      return <GoogleIcon />
    case 'Facebook':
      return <FacebookIcon />
  }
}

export default function AuthenticationButton({
  text,
  method,
  onPress,
}: AuthenticationButtonProps) {
  return (
    <Pressable style={styles.container} onPress={onPress}>
      {getIcon(method)}
      <Text style={styles.text}>{text}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 15,
    backgroundColor: '#252525',
    height: 57,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 13,
    width: 152,
    fontFamily: 'Inter-Black',
  },
  text: {
    color: 'white',
    fontSize: 14,
    letterSpacing: 0.5,
    fontFamily: 'Benton-SansMedium',
  },
})
