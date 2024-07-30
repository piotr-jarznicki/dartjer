import { StyleSheet } from 'react-native'

import { Text, View } from 'react-native'
import AppIcon from '../assets/icons/app-icon.svg'
import Button from '@/components/Button'

import { signOut } from 'firebase/auth'
import { auth } from './_layout'
import { router } from 'expo-router'
import { useUserData } from '@/hooks/useUserData'

export default function HomeScreen() {
  const { userData } = useUserData()

  const handleLogout = async () => {
    try {
      await signOut(auth)
      router.navigate('(auth)')
    } catch (error: any) {
      console.error('Logout error:', error.code, error.message)
    }
  }

  return (
    <View style={styles.homeScreenContainer}>
      <AppIcon />
      <Text style={styles.subtitleText}>Cześć, {userData?.nickname}</Text>
      <Button text='Wyloguj' onPress={handleLogout} />
    </View>
  )
}

const styles = StyleSheet.create({
  homeScreenContainer: {
    flex: 1,
    paddingTop: 30,
    alignItems: 'center',
    backgroundColor: '#0D0D0D',
    width: '100%',
    height: '100%',
  },
  subtitleText: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    letterSpacing: 1,
    marginTop: 5,
  },
})
