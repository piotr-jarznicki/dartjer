import { SafeAreaView, StyleSheet } from 'react-native'
import { Text } from 'react-native'
import BackButton from '@/components/BackButton'
import { Href, router } from 'expo-router'
import { signOut } from 'firebase/auth'
import Button from '@/components/Button'
import { auth } from './_layout'
import ProfilePhotoUploader from '@/components/ProfilePhotoUploader'
import UserAvatar from '@/components/UserAvatar'

// TODO: Implement ProfileScreen

export default function ProfileScreen() {
  const handleLogout = async () => {
    try {
      await signOut(auth)
      router.navigate('(auth)' as Href)
    } catch (error: any) {
      console.error('Logout error:', error.code, error.message)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <BackButton />
      <Text style={styles.heading}>Nie działa</Text>
      <ProfilePhotoUploader />
      {/* <UserAvatar /> */}
      <Button theme='red' text='Wyloguj' onPress={handleLogout} />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // alignItems: 'center',
    backgroundColor: '#0D0D0D',
    width: '100%',
    height: '100%',
    // justifyContent: 'center',
  },
  heading: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 60,
    letterSpacing: 1,
    marginTop: 5,
  },
})
