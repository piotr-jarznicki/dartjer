import { Achievement, Game } from '@/types'

export const calculateMatchesWon = (games: Game[], userId: string) => {
  return games.filter((game) => game.winner && game.winner.id === userId).length
}

export const calculateScoreCount = (
  games: Game[],
  userId: string,
  targetScore: number,
) => {
  return games.reduce((count, game) => {
    if (!game.throwHistory || !game.throwHistory[userId]) return count

    const playerThrows = Object.values(game.throwHistory[userId]).flat()
    return (
      count +
      playerThrows.filter((throwData) => throwData.score === targetScore).length
    )
  }, 0)
}

export const calculateTotalAverage = (games: Game[], userId: string) => {
  let totalScore = 0
  let totalThrowObjects = 0

  games.forEach((game) => {
    if (game.throwHistory && game.throwHistory[userId]) {
      Object.values(game.throwHistory[userId]).forEach((leg) => {
        leg.forEach((throwData) => {
          totalScore += throwData.score
          totalThrowObjects++
        })
      })
    }
  })

  if (totalThrowObjects === 0) return 0

  return totalScore / totalThrowObjects
}

export const calculateLegsWonWithCheckout = (
  games: Game[],
  userId: string,
  requiredCheckout: number,
) => {
  return games.reduce((totalQualifyingLegs, game) => {
    if (!game.finished || !game.throwHistory || !game.throwHistory[userId]) {
      return totalQualifyingLegs
    }

    const qualifyingLegsInGame = Object.values(
      game.throwHistory[userId],
    ).reduce((legCount, leg) => {
      const lastThrow = leg[leg.length - 1]
      if (
        lastThrow &&
        lastThrow.finalThrow &&
        lastThrow.score >= requiredCheckout
      ) {
        return legCount + 1
      }
      return legCount
    }, 0)

    return totalQualifyingLegs + qualifyingLegsInGame
  }, 0)
}

export const calculatePlayerLegWins = (games: Game[], userId: string) => {
  return games.reduce((totalLegWins, game) => {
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
}

export const calculateLegsWonWithAverage = (
  games: Game[],
  userId: string,
  requiredAverage: number,
) => {
  let totalQualifyingLegs = 0
  games.forEach((game, _) => {
    if (game.finished && game.throwHistory && game.throwHistory[userId]) {
      Object.values(game.throwHistory[userId]).forEach((leg, legIndex) => {
        if (leg.length >= 3) {
          const lastThrow = leg[leg.length - 1]
          if (lastThrow.finalThrow) {
            const legAverage =
              leg.reduce((sum, throwData) => sum + throwData.score, 0) /
              leg.length
            if (legAverage >= requiredAverage) {
              totalQualifyingLegs++
            }
          }
        }
      })
    }
  })
  return totalQualifyingLegs
}

export const calculateAchievementProgress = (
  achievement: Achievement,
  games: Game[],
  userId: string,
) => {
  switch (achievement.requirement.type) {
    case 'legs_won':
      const legsWon = calculatePlayerLegWins(games, userId)
      return Math.min((legsWon / achievement.requirement.value) * 100, 100)
    case 'legs_won_with_average':
      const qualifyingLegs = calculateLegsWonWithAverage(
        games,
        userId,
        achievement.requirement.average as number,
      )
      return Math.min(
        (qualifyingLegs / achievement.requirement.legs!) * 100,
        100,
      )
    case 'legs_won_with_checkout':
      const qualifyingLegsCheckout = calculateLegsWonWithCheckout(
        games,
        userId,
        achievement.requirement.checkout!,
      )
      return Math.min(
        (qualifyingLegsCheckout / achievement.requirement.legs!) * 100,
        100,
      )
    case 'total_average':
      const totalAverage = calculateTotalAverage(games, userId)
      return Math.min((totalAverage / achievement.requirement.value) * 100, 100)
    case 'matches_won':
      const matchesWon = calculateMatchesWon(games, userId)
      return Math.min((matchesWon / achievement.requirement.value) * 100, 100)
    case 'score_count':
      const scoreCount = calculateScoreCount(
        games,
        userId,
        achievement.requirement.score!,
      )
      return Math.min((scoreCount / achievement.requirement.count!) * 100, 100)
    default:
      return 0
  }
}
