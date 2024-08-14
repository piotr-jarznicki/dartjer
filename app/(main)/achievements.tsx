import React, { useMemo } from 'react'
import {
  SafeAreaView,
  StyleSheet,
  FlatList,
  View,
  Text,
  TouchableOpacity,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import BackButton from '@/components/BackButton'
import useGetAchievements from '@/hooks/useGetAchievements'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import { useUserData } from '@/hooks/useUserData'
import { Game, ThrowData } from '@/types'

const calculateMatchesWon = (games, userId) => {
  return games.filter((game) => game.winner && game.winner.id === userId).length
}

const calculateScoreCount = (games, userId, targetScore) => {
  return games.reduce((count, game) => {
    if (!game.throwHistory || !game.throwHistory[userId]) return count

    const playerThrows = Object.values(game.throwHistory[userId]).flat()
    return (
      count +
      playerThrows.filter((throwData) => throwData.score === targetScore).length
    )
  }, 0)
}

const calculateTotalAverage = (games, userId) => {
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

const calculateLegsWonWithCheckout = (games, userId, requiredCheckout) => {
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

const ProgressBar = ({ progress, completed }) => (
  <View style={styles.progressBarContainer}>
    <LinearGradient
      colors={completed ? ['#808080', '#A9A9A9'] : ['#15BE77', '#53E88B']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={[styles.progressBar, { width: `${progress}%` }]}
    />
  </View>
)

const calculatePlayerLegWins = (games, userId) => {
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

const calculateLegsWonWithAverage = (games, userId, requiredAverage) => {
  let totalQualifyingLegs = 0
  games.forEach((game, gameIndex) => {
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
              console.log(
                `Qualifying leg found in game ${gameIndex}, leg ${legIndex}. Average: ${legAverage.toFixed(
                  2,
                )}`,
              )
            }
          }
        }
      })
    }
  })
  console.log(`Total qualifying legs: ${totalQualifyingLegs}`)
  return totalQualifyingLegs
}

const calculateAchievementProgress = (achievement, games, userId) => {
  switch (achievement.requirement.type) {
    case 'legs_won':
      const legsWon = calculatePlayerLegWins(games, userId)
      return Math.min((legsWon / achievement.requirement.value) * 100, 100)
    case 'legs_won_with_average':
      const qualifyingLegs = calculateLegsWonWithAverage(
        games,
        userId,
        achievement.requirement.average,
      )
      return Math.min(
        (qualifyingLegs / achievement.requirement.legs) * 100,
        100,
      )
    case 'legs_won_with_checkout':
      const qualifyingLegsCheckout = calculateLegsWonWithCheckout(
        games,
        userId,
        achievement.requirement.checkout,
      )
      return Math.min(
        (qualifyingLegsCheckout / achievement.requirement.legs) * 100,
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
        achievement.requirement.score,
      )
      return Math.min((scoreCount / achievement.requirement.count) * 100, 100)
    default:
      return 0
  }
}

const AchievementItem = ({ item, games, userId }) => {
  const completed = item.progress === 100

  let requirementText = ''
  switch (item.requirement.type) {
    case 'legs_won':
      const legsWon = calculatePlayerLegWins(games, userId)
      requirementText = `${Math.min(legsWon, item.requirement.value)}/${
        item.requirement.value
      } legów`
      break
    case 'legs_won_with_average':
      const qualifyingLegs = calculateLegsWonWithAverage(
        games,
        userId,
        item.requirement.average,
      )
      requirementText = `${qualifyingLegs}/${item.requirement.legs} wygranych legów ze średnią ${item.requirement.average}+`
      break
    case 'legs_won_with_checkout':
      const qualifyingLegsCheckout = calculateLegsWonWithCheckout(
        games,
        userId,
        item.requirement.checkout,
      )
      requirementText = `${qualifyingLegsCheckout}/${item.requirement.legs} wygranych legów z checkoutem ${item.requirement.checkout}+`
      break
    case 'total_average':
      const totalAverage = calculateTotalAverage(games, userId)
      requirementText = `Średnia: ${totalAverage.toFixed(2)}/${
        item.requirement.value
      }`
      break
    case 'matches_won':
      const matchesWon = calculateMatchesWon(games, userId)
      requirementText = `${matchesWon}/${item.requirement.value} wygranych meczów`
      break
    case 'score_count':
      const scoreCount = calculateScoreCount(
        games,
        userId,
        item.requirement.score,
      )
      requirementText = `${scoreCount}/${item.requirement.count} rzutów za ${item.requirement.score} punktów`
      break
  }

  return (
    <TouchableOpacity
      style={[
        styles.achievementItem,
        completed && styles.achievementItemCompleted,
      ]}
    >
      <LinearGradient
        colors={completed ? ['#808080', '#A9A9A9'] : ['#15BE77', '#53E88B']}
        style={styles.achievementIcon}
      >
        <Text style={styles.achievementIconText}>{item.id.split('_')[1]}</Text>
      </LinearGradient>
      <View style={styles.achievementContent}>
        <Text
          style={[styles.achievementName, completed && styles.textCompleted]}
        >
          {item.title}
        </Text>
        <Text
          style={[
            styles.achievementDescription,
            completed && styles.textCompleted,
          ]}
        >
          {item.description}
        </Text>
        <ProgressBar progress={item.progress} completed={completed} />
        <View style={styles.achievementRequirements}>
          <Text
            style={[styles.requirementText, completed && styles.textCompleted]}
          >
            {requirementText}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default function AchievementsScreen() {
  const {
    achievements,
    loading: achievementsLoading,
    error: achievementsError,
  } = useGetAchievements()
  const { games, loading: gamesLoading, error: gamesError } = useGetUserGames()
  const { userData, loading: userLoading, error: userError } = useUserData()

  const loading = achievementsLoading || gamesLoading || userLoading
  const error = achievementsError || gamesError || userError

  const achievementsWithProgress = useMemo(() => {
    if (!achievements || !games || !userData) return []

    return Object.values(achievements)
      .filter((ach) =>
        [
          'legs_won',
          'legs_won_with_average',
          'legs_won_with_checkout',
          'total_average',
          'matches_won',
          'score_count',
        ].includes(ach.requirement.type),
      )
      .map((ach) => {
        const progress = calculateAchievementProgress(ach, games, userData.id)
        console.log(`Achievement ${ach.id}: ${progress}% complete`)
        return { ...ach, progress }
      })
      .sort((a, b) => {
        if (a.progress === 100 && b.progress !== 100) return 1
        if (a.progress !== 100 && b.progress === 100) return -1
        return a.requirement.value - b.requirement.value
      })
  }, [achievements, games, userData])

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Ładowanie osiągnięć...</Text>
      </View>
    )
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>
          Wystąpił błąd podczas ładowania danych.
        </Text>
      </View>
    )
  }

  if (!achievementsWithProgress.length) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Brak dostępnych osiągnięć.</Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <BackButton />
      <Text style={styles.title}>Osiągnięcia</Text>
      <FlatList
        data={achievementsWithProgress}
        renderItem={({ item }) => (
          <AchievementItem item={item} games={games} userId={userData?.id} />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 16,
    color: '#ffffff',
  },
  listContainer: {
    padding: 16,
    marginTop: 20,
    paddingBottom: 120,
  },
  achievementItem: {
    flexDirection: 'row',
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  achievementItemCompleted: {
    opacity: 0.6,
  },
  achievementIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  achievementIconText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  achievementContent: {
    flex: 1,
  },
  achievementName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#ffffff',
  },
  achievementDescription: {
    fontSize: 14,
    color: '#b0b0b0',
    marginBottom: 8,
  },
  achievementRequirements: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  requirementText: {
    fontSize: 12,
    color: '#ffffff',
    backgroundColor: '#333333',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  loadingText: {
    color: '#ffffff',
  },
  errorText: {
    color: '#ff6b6b',
  },
  progressBarContainer: {
    width: '100%',
    height: 10,
    backgroundColor: '#333',
    borderRadius: 5,
    overflow: 'hidden',
    marginVertical: 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
  },
  textCompleted: {
    color: '#808080',
  },
})
