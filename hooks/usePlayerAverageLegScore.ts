import { useState, useEffect } from 'react'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import { Game, ThrowData } from '@/types'
import { useAuth } from '@/contexts/AuthContext'

export const usePlayerAverageLegScore = () => {
  const { user } = useAuth()
  const { games } = useGetUserGames()
  const [averageScore, setAverageScore] = useState<string | null>(null)

  useEffect(() => {
    if (!user || games.length === 0) {
      setAverageScore(null)
      return
    }

    const calculateAverageScore = (games: Game[]) => {
      let totalScore = 0
      let totalLegs = 0

      games.forEach((game) => {
        if (game.throwHistory && game.throwHistory[user.uid]) {
          Object.values(game.throwHistory[user.uid]).forEach((leg) => {
            if (leg.length >= 3) {
              const legScore = leg
                .slice(0, 3)
                .reduce((sum, throwData: ThrowData) => sum + throwData.score, 0)
              totalScore += legScore
              totalLegs++
            }
          })
        }
      })

      if (totalLegs === 0) return null

      const average = totalScore / (totalLegs * 3)
      return average.toFixed(2)
    }

    const average = calculateAverageScore(games)
    setAverageScore(average)
  }, [user, games])

  return averageScore
}
