import { useMemo } from 'react'

import { Game } from '@/types'

export const usePlayerLegWins = (games: Game[], userId: string) => {
  return useMemo(() => {
    return games.reduce((totalLegWins, game) => {
      // Sprawdzamy, czy gra jest zakończona
      if (!game.finished || !game.throwHistory || !game.throwHistory[userId])
        return totalLegWins

      const playerLegWins = Object.values(game.throwHistory[userId]).reduce(
        (legWins, legThrows) => {
          const lastThrow = legThrows[legThrows.length - 1]
          if (lastThrow && lastThrow.finalThrow) {
            return legWins + 1
          }
          return legWins
        },
        0,
      )

      return totalLegWins + playerLegWins
    }, 0)
  }, [games, userId])
}
