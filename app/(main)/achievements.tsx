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

const calculateAchievementProgress = (achievement, legsWon) => {
  if (achievement.requirement.type !== 'legs_won') return 0
  return Math.min((legsWon / achievement.requirement.value) * 100, 100)
}

const AchievementItem = ({ item, legsWon }) => {
  const completed = item.progress === 100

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
            {`${Math.min(legsWon, item.requirement.value)}/${
              item.requirement.value
            } legów`}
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

    const legsWon = calculatePlayerLegWins(games, userData.id)
    console.log(`Total legs won: ${legsWon}`)

    return Object.values(achievements)
      .filter((ach) => ach.requirement.type === 'legs_won')
      .map((ach) => {
        const progress = calculateAchievementProgress(ach, legsWon)
        console.log(
          `Achievement ${ach.id}: ${progress}% complete (${Math.min(
            legsWon,
            ach.requirement.value,
          )}/${ach.requirement.value} legs)`,
        )
        return { ...ach, progress, legsWon }
      })
      .sort((a, b) => {
        // Sortuj najpierw po ukończeniu (nieukończone przed ukończonymi),
        // a następnie po liczbie wymaganych legów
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
        <Text style={styles.errorText}>
          Brak dostępnych osiągnięć typu 'legs_won'.
        </Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <BackButton />
      {/* <Text style={styles.title}>Osiągnięcia (Wygrane Legi)</Text> */}
      <FlatList
        data={achievementsWithProgress}
        renderItem={({ item }) => (
          <AchievementItem item={item} legsWon={item.legsWon} />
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
  achievementIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4a90e2',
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
  achievementItemCompleted: {
    opacity: 0.6,
  },
  textCompleted: {
    color: '#808080',
  },
})
