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
import { useGameInvitations } from '@/hooks/useGameInvitations'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import Menu from '@/components/Menu'
import { View } from 'react-native'
import { GameProvider } from '@/contexts/GameContext'

SplashScreen.preventAutoHideAsync()

interface AppLayoutProps {
  children: React.ReactNode
}

function AppLayout({ children }: AppLayoutProps) {
  return (
    <>
      <View style={{ flex: 1 }}>{children}</View>
    </>
  )
}

const app = initializeApp(firebaseConfig)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
})

export const db = getDatabase()

export default function RootLayout() {
  const [loaded, error] = useFonts({
    'Inter-Black': require('../assets/fonts/Inter-Black.ttf'),
    BentonSansRegular: require('../assets/fonts/BentonSansRegular.otf'),
    BentonSansMedium: require('../assets/fonts/BentonSansMedium.otf'),
    'Benton-SansBold': require('../assets/fonts/Benton-SansBold.otf'),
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
  const { user, isLoading } = useAuth()
  const invitation = useGameInvitations()
  const userGames = useGetUserGames()
  useEffect(() => {
    if (isLoading || !user) return

    if (invitation) {
      router.navigate('/(game)/invitation')
    } else {
      const unfinishedGame = userGames.find(
        (game) => game.finished === false && game.invitation === 'seen',
      )
      if (unfinishedGame) {
        router.navigate(`/(game)/[${unfinishedGame.id}]`)
      } else {
        const justEndedGame = userGames.find(
          (game) => game.finished === true && game.gameJustEnded === true,
        )
        if (justEndedGame) {
          return
        } else {
          const createdGame = userGames.find(
            (game) => game.creatorId === user.uid && !game.started,
          )
          if (!createdGame) {
            router.navigate('/home')
          }
        }
      }
    }
  }, [isLoading, user, invitation, userGames])

  return (
    <>
      <AppLayout>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
          initialRouteName='(auth)'
        >
          <Stack.Screen name='(auth)' options={{ headerShown: false }} />
          <Stack.Screen name='home' options={{ headerShown: false }} />
        </Stack>
      </AppLayout>
      <Menu />
    </>
  )
}
