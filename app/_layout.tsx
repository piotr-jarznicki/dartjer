import { router, SplashScreen, Stack } from 'expo-router'
import { initializeApp } from 'firebase/app'
import { initializeAuth, getReactNativePersistence } from 'firebase/auth'
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage'
import { firebaseConfig } from '@/services/firebase/config'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { getDatabase } from 'firebase/database'
import AuthContextProvider, { useAuth } from '@/contexts/AuthContext'
import { useFonts } from 'expo-font'

const app = initializeApp(firebaseConfig)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
})

export const db = getDatabase()

export default function RootLayout() {
  const [loaded, error] = useFonts({
    'Inter-Black': require('../assets/fonts/Inter-Black.ttf'),
    'Benton-SansRegular': require('../assets/fonts/BentonSansRegular.otf'),
    'Benton-SansMedium': require('../assets/fonts/BentonSansMedium.otf'),
    'Viga-Regular': require('../assets/fonts/Viga-Regular.ttf'),
    'Inter-Regular': require('../assets/fonts/Inter-Regular.ttf'),
    'Inter-Medium': require('../assets/fonts/Inter-Medium.ttf'),
    'Inter-SemiBold': require('../assets/fonts/Inter-SemiBold.ttf'),
    'Inter-Bold': require('../assets/fonts/Inter-Bold.ttf'),
    'Inter-ExtraBold': require('../assets/fonts/Inter-ExtraBold.ttf'),
  })

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync()
    }
  }, [loaded, error])

  if (!loaded && !error) {
    return null
  }

  return (
    <>
      <StatusBar />
      <AuthContextProvider>
        <RootLayoutContent />
      </AuthContextProvider>
    </>
  )
}

function RootLayoutContent() {
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return
    if (user) {
      router.navigate('/home')
    } else {
      router.navigate('(auth)')
    }
  }, [isLoading, user])

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName='(auth)'
    >
      <Stack.Screen name='(auth)' options={{ headerShown: false }} />
      <Stack.Screen name='home' options={{ headerShown: false }} />
    </Stack>
  )
}
