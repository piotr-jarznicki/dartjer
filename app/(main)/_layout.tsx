import { Stack, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useGameInvitations } from '@/hooks/useGameInvitations'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import Menu from '@/components/Menu'
import { Text } from 'react-native'

export default function MainLayout() {
  const { user } = useAuth()
  const invitation = useGameInvitations()
  const userGames = useGetUserGames()
  const [isRedirectDecided, setIsRedirectDecided] = useState(false)
  const router = useRouter()

  useEffect(() => {
    async function decidePath() {
      if (invitation) {
        router.navigate('/(main)/(game)/invitation')
      } else {
        const unfinishedGame = userGames.find(
          (game) => game.finished === false && game.invitation === 'seen',
        )
        if (unfinishedGame) {
          router.navigate(`/(main)/(game)/${unfinishedGame.id}`)
        } else {
          const justEndedGame = userGames.find(
            (game) => game.finished === true && game.gameJustEnded === true,
          )
          if (justEndedGame) {
            // Handle just ended game scenario
            // For example: router.replace(`/(main)/(game)/results/${justEndedGame.id}`);
          } else {
            const createdGame = userGames.find(
              (game) => game.creatorId === user?.uid && !game.started,
            )
            if (!createdGame) {
              router.navigate('/(main)/home')
            }
          }
        }
      }
      setIsRedirectDecided(true)
    }

    decidePath()
  }, [user, invitation, userGames])

  if (!isRedirectDecided) {
    return <Text> Loading in Main Layout... </Text>
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name='home' />
        <Stack.Screen name='profile' />
        <Stack.Screen name='games' />
        <Stack.Screen name='statistics' />
        <Stack.Screen name='(game)' />
      </Stack>
      <Menu />
    </>
  )
}
