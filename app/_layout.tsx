import { SplashScreen, Stack, useRouter, useSegments } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import AuthContextProvider, { useAuth } from '@/contexts/AuthContext'
import { useFonts } from 'expo-font'
import Menu from '@/components/Menu'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { GameProvider } from '@/contexts/GameContext'

function useProtectedRoute() {
  const { user, isLoading } = useAuth()
  const segments = useSegments()
  const router = useRouter()
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (!isLoading) {
      setIsReady(true)
    }
  }, [isLoading])

  useEffect(() => {
    if (!isReady) return

    const inAuthGroup = segments[0] === '(auth)'

    if (!user && !inAuthGroup) {
      router.navigate('/(auth)')
    } else if (user && inAuthGroup) {
      router.navigate('/(main)/home')
    }
  }, [user, isReady, segments])

  return isReady
}

SplashScreen.preventAutoHideAsync()

interface AppLayoutProps {
  children: React.ReactNode
}

function AppLayout({ children }: AppLayoutProps) {
  return <View style={{ flex: 1 }}>{children}</View>
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    'Inter-Black': require('../assets/fonts/Inter-Black.ttf'),
    BentonSansRegular: require('../assets/fonts/BentonSansRegular.otf'),
    BentonSansMedium: require('../assets/fonts/BentonSansMedium.otf'),
    'Benton-SansBold': require('../assets/fonts/Benton-SansBold.otf'),
    'Benton-SansBook': require('../assets/fonts/BentonSans Book.otf'),
    'Viga-Regular': require('../assets/fonts/Viga-Regular.ttf'),
    'Inter-Regular': require('../assets/fonts/Inter-Regular.ttf'),
    'Inter-Medium': require('../assets/fonts/Inter-Medium.ttf'),
    'Inter-SemiBold': require('../assets/fonts/Inter-SemiBold.ttf'),
    'Inter-Bold': require('../assets/fonts/Inter-Bold.ttf'),
    'Inter-ExtraBold': require('../assets/fonts/Inter-ExtraBold.ttf'),
  })

  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync()
      setIsReady(true)
    }
  }, [loaded, error])

  if (!isReady) {
    return null
  }

  // TODO: Transfer GameProvider to the MainLayout
  return (
    <>
      <StatusBar style='light' />
      <AuthContextProvider>
        <GameProvider>
          <RootLayoutContent />
        </GameProvider>
      </AuthContextProvider>
    </>
  )
}

function RootLayoutContent() {
  const isReady = useProtectedRoute()

  if (!isReady) {
    return (
      <View style={styles.overlay}>
        <ActivityIndicator size='large' color='#15BE77' />
      </View>
    )
  }

  return (
    <>
      <AppLayout>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name='(auth)' options={{ headerShown: false }} />
          <Stack.Screen name='(main)' options={{ headerShown: false }} />
        </Stack>
      </AppLayout>
      <Menu />
    </>
  )
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
})
