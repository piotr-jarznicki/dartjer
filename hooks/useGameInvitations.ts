import { useState, useEffect } from 'react'
import { ref, onValue, off } from 'firebase/database'
import { useAuth } from '@/contexts/AuthContext'
import { Game, GameInvitation } from '@/types'
import { db } from '@/services/firebase/config'

// An invitation is a game that has not started yet and player id is in the list of players

export const useGameInvitations = () => {
  const { user, isLoading } = useAuth()
  const [invitation, setInvitation] = useState<GameInvitation | null>(null)

  useEffect(() => {
    if (isLoading) return
    if (!user) return

    const gamesRef = ref(db, 'games')
    const unsubscribe = onValue(gamesRef, (snapshot) => {
      const games = snapshot.val() as Record<string, Game> | null

      if (!games) return

      const activeInvitation = Object.values(games).find(
        (game) =>
          game.players.find(
            (item) => item.id === user.uid && user.uid !== game.creatorId,
          ) && !game.started,
      )

      setInvitation(activeInvitation || null)
    })

    return () => off(gamesRef, 'value', unsubscribe)
  }, [user, isLoading])

  return invitation
}
