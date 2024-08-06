import { useState, useEffect } from 'react'
import { ref, onValue, off } from 'firebase/database'
import { db } from '@/app/_layout'
import { useAuth } from '@/contexts/AuthContext'

export const useGameInvitations = () => {
  const { user, isLoading } = useAuth()
  const [invitation, setInvitation] = useState(null)

  useEffect(() => {
    if (isLoading) return
    if (!user) return

    const gamesRef = ref(db, 'games')
    const unsubscribe = onValue(gamesRef, (snapshot) => {
      const games = snapshot.val()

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
