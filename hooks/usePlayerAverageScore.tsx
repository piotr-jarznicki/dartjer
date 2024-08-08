import { useState, useEffect } from 'react'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import { Game, ThrowData } from '@/types'
import { useAuth } from '@/contexts/AuthContext'

export const usePlayerAverageScore = () => {
  const { user } = useAuth()
  const userGames = useGetUserGames()
  const [averageScore, setAverageScore] = useState<string | null>(null)

  useEffect(() => {
    if (!user || userGames.length === 0) {
      setAverageScore(null)
      return
    }

    const calculateAverageScore = (games: Game[]) => {
      let totalScore = 0
      let totalThrowObjects = 0

      games.forEach((game) => {
        if (game.throwHistory && game.throwHistory[user.uid]) {
          Object.values(game.throwHistory[user.uid]).forEach((leg) => {
            leg.forEach((throwData: ThrowData) => {
              totalScore += throwData.score
              totalThrowObjects++
            })
          })
        }
      })

      if (totalThrowObjects === 0) return null

      const average = totalScore / totalThrowObjects

      return average.toFixed(2)
    }

    const average = calculateAverageScore(userGames)
    setAverageScore(average)
  }, [user, userGames])

  return averageScore
}
