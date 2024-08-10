import { useState, useEffect } from 'react'
import { ref, onValue, off } from 'firebase/database'
import { useAuth } from '@/contexts/AuthContext'
import { Game } from '@/types'
import { db } from '@/services/firebase/config'

export const useGetUserGames = () => {
  const { user, isLoading: authLoading } = useAuth()
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (authLoading) return

    if (!user) {
      setLoading(false)
      setError(new Error('User not authenticated'))
      return
    }

    setLoading(true)
    setError(null)

    const gamesRef = ref(db, 'games')
    const unsubscribe = onValue(
      gamesRef,
      (snapshot) => {
        try {
          const gamesData = snapshot.val() as Record<
            string,
            Omit<Game, 'id'>
          > | null

          if (!gamesData) {
            setGames([])
            setLoading(false)
            return
          }

          const filteredGames = Object.entries(gamesData)
            .filter(([_, game]) =>
              game.players.some((player) => player.id === user.uid),
            )
            .map(([id, game]) => ({ ...game, id } as Game))

          setGames(filteredGames)
          setLoading(false)
        } catch (err) {
          setError(
            err instanceof Error ? err : new Error('An unknown error occurred'),
          )
          setLoading(false)
        }
      },
      (err) => {
        setError(err)
        setLoading(false)
      },
    )

    return () => off(gamesRef, 'value', unsubscribe)
  }, [user, authLoading])

  return { games, loading, error }
}
