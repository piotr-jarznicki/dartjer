import { useState, useEffect } from 'react'
import { ref, onValue, off } from 'firebase/database'
// import { db } from '@/app/_layout'
import { useAuth } from '@/contexts/AuthContext'
import { Game } from '@/types'
import { db } from '@/services/firebase/config'

export const useGetUserGames = () => {
  const { user, isLoading } = useAuth()
  const [userGames, setUserGames] = useState<Game[]>([])

  useEffect(() => {
    if (isLoading) return
    if (!user) return

    const gamesRef = ref(db, 'games')
    const unsubscribe = onValue(gamesRef, (snapshot) => {
      const games = snapshot.val() as Record<string, Omit<Game, 'id'>> | null

      if (!games) {
        setUserGames([])
        return
      }

      const filteredGames = Object.entries(games)
        .filter(([_, game]) =>
          game.players.some((player) => player.id === user.uid),
        )
        .map(([id, game]) => ({ ...game, id } as Game))

      setUserGames(filteredGames)
    })

    return () => off(gamesRef, 'value', unsubscribe)
  }, [user, isLoading])

  return userGames
}
