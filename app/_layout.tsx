import { Href, SplashScreen, Stack, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import AuthContextProvider, { useAuth } from '@/contexts/AuthContext'
import { useFonts } from 'expo-font'
import { View, ActivityIndicator, StyleSheet } from 'react-native'

SplashScreen.preventAutoHideAsync()

function useProtectedRoute() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (!isLoading) {
      setIsReady(true)
    }
  }, [isLoading])

  useEffect(() => {
    console.log('PRZEKIEROWANIE')
    if (!isReady) return

    if (!user) {
      router.navigate('/(auth)' as Href)
    } else {
      router.navigate('/(main)/home' as Href)
    }
  }, [user, isReady])

  return isReady
}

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
        <RootLayoutContent />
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
