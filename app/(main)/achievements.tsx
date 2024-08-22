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
import {
  calculateAchievementProgress,
  calculateLegsWonWithAverage,
  calculateLegsWonWithCheckout,
  calculateMatchesWon,
  calculatePlayerLegWins,
  calculateScoreCount,
  calculateTotalAverage,
} from '@/helpers/achievements.helpers'
import { Achievement, Game } from '@/types'

interface AchievementItemProps {
  item: Achievement & { progress: number }
  games: Game[]
  userId: string
}

interface ProgressBarProps {
  progress: number
  completed: boolean
}

const ProgressBar = ({ progress, completed }: ProgressBarProps) => (
  <View style={styles.progressBarContainer}>
    <LinearGradient
      colors={completed ? ['#808080', '#A9A9A9'] : ['#15BE77', '#53E88B']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={[styles.progressBar, { width: `${progress}%` }]}
    />
  </View>
)

const AchievementItem = ({ item, games, userId }: AchievementItemProps) => {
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
        item.requirement.average!,
      )
      requirementText = `${qualifyingLegs}/${item.requirement.legs} wygranych legów ze średnią ${item.requirement.average}+`
      break
    case 'legs_won_with_checkout':
      const qualifyingLegsCheckout = calculateLegsWonWithCheckout(
        games,
        userId,
        item.requirement.checkout!,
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
        item.requirement.score!,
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
      <FlatList
        data={achievementsWithProgress}
        renderItem={({ item }) => (
          <AchievementItem
            item={item}
            games={games}
            userId={userData?.id as string}
          />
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
    marginTop: 70,
    paddingBottom: 140,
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
