import { Href, router, SplashScreen, Stack, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import AuthContextProvider, { useAuth } from '@/contexts/AuthContext'
import { useFonts } from 'expo-font'
import { useGameInvitations } from '@/hooks/useGameInvitations'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import Menu from '@/components/Menu'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { GameProvider } from '@/contexts/GameContext'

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
  const [isRedirectDecided, setIsRedirectDecided] = useState(false)
  const [initialRoute, setInitialRoute] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    async function decidePath() {
      let route: string | null = null
      if (user === null) {
        route = '/(auth)'
      }
      if (invitation) {
        route = '/(game)/invitation'
      } else {
        const unfinishedGame = userGames.find(
          (game) => game.finished === false && game.invitation === 'seen',
        )
        if (unfinishedGame) {
          route = `/(game)/[${unfinishedGame.id}]`
        } else {
          const justEndedGame = userGames.find(
            (game) => game.finished === true && game.gameJustEnded === true,
          )
          if (justEndedGame) {
            // Handle just ended game scenario
          } else {
            const createdGame = userGames.find(
              (game) => game.creatorId === user!.uid && !game.started,
            )
            if (!createdGame) {
              route = '/home'
            }
          }
        }
      }

      setInitialRoute(route)
      setIsRedirectDecided(true)
    }

    decidePath()
  }, [isLoading, user, invitation, userGames])

  useEffect(() => {
    if (isRedirectDecided && initialRoute) {
      if (!user && initialRoute !== '/(auth)') {
        router.replace('/(auth)' as Href<string>)
      } else {
        router.replace(initialRoute as Href<string>)
      }
    }
  }, [isRedirectDecided, initialRoute, router, user])

  if (!isRedirectDecided) {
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
          <Stack.Screen name='home' options={{ headerShown: false }} />
          <Stack.Screen name='(game)' options={{ headerShown: false }} />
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
