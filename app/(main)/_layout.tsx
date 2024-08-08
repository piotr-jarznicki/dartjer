import { Href, Stack, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useGameInvitations } from '@/hooks/useGameInvitations'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import Menu from '@/components/Menu'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { GameProvider } from '@/contexts/GameContext'

interface MainAppLayoutProps {
  children: React.ReactNode
}

const MainAppLayout = ({ children }: MainAppLayoutProps) => {
  return <View style={{ flex: 1 }}>{children}</View>
}

const MainLayoutContent = () => {
  return (
    <MainAppLayout>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name='home' />
        <Stack.Screen name='profile' />
        <Stack.Screen name='games' />
        <Stack.Screen name='statistics' />
        <Stack.Screen name='(game)' />
      </Stack>
      <Menu />
    </MainAppLayout>
  )
}

export default function MainLayout() {
  const { user } = useAuth()
  const invitation = useGameInvitations()
  const userGames = useGetUserGames()
  const [isRedirectDecided, setIsRedirectDecided] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function decidePath() {
      // Sprawdź, czy istnieje rozpoczęta, niezakończona gra z widzianym zaproszeniem
      const ongoingGame = userGames.find(
        (game) =>
          game.started === true &&
          game.finished === false &&
          game.invitation === 'seen',
      )

      if (ongoingGame) {
        // Jeśli taka gra istnieje, nie rób nic (nie przekierowuj)
        setIsRedirectDecided(true)
        return
      }

      if (invitation) {
        router.navigate('/(main)/(game)/invitation' as Href)
      } else {
        const unfinishedGame = userGames.find(
          (game) => game.finished === false && game.invitation === 'seen',
        )
        if (unfinishedGame) {
          router.navigate(`/(main)/(game)/${unfinishedGame.id}` as Href)
        } else {
          const justEndedGame = userGames.find(
            (game) => game.finished === true && game.gameJustEnded === true,
          )
          if (justEndedGame) {
            // Handle just ended game scenario
          } else {
            const createdGame = userGames.find(
              (game) => game.creatorId === user?.uid && !game.started,
            )
            if (!createdGame) {
              router.navigate('/(main)/home' as Href)
            }
          }
        }
      }
      setIsRedirectDecided(true)
    }

    decidePath()
  }, [user, invitation, userGames, router])

  if (!isRedirectDecided) {
    return (
      <View style={styles.overlay}>
        <ActivityIndicator size='large' color='#15BE77' />
      </View>
    )
  }

  return (
    <>
      {/* <GameProvider> */}
      <MainLayoutContent />
      {/* </GameProvider> */}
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
