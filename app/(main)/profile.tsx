import React, { useMemo } from 'react'
import {
  SafeAreaView,
  StyleSheet,
  View,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  FlatList,
} from 'react-native'
import { Text } from 'react-native'
import BackButton from '@/components/BackButton'
import { signOut } from 'firebase/auth'
import ProfilePhotoUploader from '@/components/ProfilePhotoUploader'
import UserAvatar from '@/components/UserAvatar'
import { auth } from '@/services/firebase/config'
import { useUserData } from '@/hooks/useUserData'
import { usePlayerAverageScore } from '@/hooks/usePlayerAverageScore'
import ProfileTargetIcon from '@/assets/icons/profileTarget.svg'
import ProfileTrophyIcon from '@/assets/icons/profileChampion.svg'
import LostGameIcon from '@/assets/icons/cancel.svg'
import AverageScoreIcon from '@/assets/icons/dart.svg'
import { Href, router } from 'expo-router'
import useGetAchievements from '@/hooks/useGetAchievements'
import { Ionicons } from '@expo/vector-icons'
import { Achievement } from '@/types'
interface ButtonProps {
  text: string
  onPress: () => void
  style?: ViewStyle
  textStyle?: TextStyle
}

const Button: React.FC<ButtonProps> = ({ text, onPress, style, textStyle }) => {
  return (
    <TouchableOpacity style={[styles.button, style]} onPress={onPress}>
      <Text style={[styles.buttonText, textStyle]}>{text}</Text>
    </TouchableOpacity>
  )
}

export default function ProfileScreen() {
  const { userData, loading: userLoading } = useUserData()
  const averageScore = usePlayerAverageScore()
  const { height } = useWindowDimensions()

  const { achievements, loading: achievementsLoading } = useGetAchievements()

  const userAchievements = useMemo(() => {
    if (!userData?.achievements || !achievements) return []
    return (
      userData.achievements
        // @ts-ignore
        .map((id) => achievements[id])
        .filter((achievement) => achievement != null)
    )
  }, [userData, achievements])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      router.navigate('/(auth)' as Href)
    } catch (error: any) {
      console.error('Logout error:', error.code, error.message)
    }
  }

  if (userLoading || achievementsLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size='large' color='#FFF' />
      </SafeAreaView>
    )
  }

  if (!userData) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Nie znaleziono danych użytkownika</Text>
      </SafeAreaView>
    )
  }

  const gamesLost = userData.gamesPlayed - userData.gamesWon

  const getAchievementIcon = (achievementType: string) => {
    switch (achievementType) {
      case 'legs_won':
        return 'trophy'
      case 'legs_won_with_average':
        return 'stats-chart'
      case 'legs_won_with_checkout':
        return 'checkmark-circle'
      case 'total_average':
        return 'trending-up'
      case 'matches_won':
        return 'medal'
      case 'score_count':
        return 'repeat'
      default:
        return 'ribbon'
    }
  }

  const renderAchievementItem = ({ item }: { item: Achievement }) => (
    <View style={styles.achievementItem}>
      <Ionicons
        name={getAchievementIcon(item.requirement.type)}
        size={24}
        color='#FFFFFF'
      />
      <Text style={styles.achievementTitle}>{item.title}</Text>
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      <BackButton />
      <ScrollView
        contentContainerStyle={[
          styles.scrollViewContent,
          { minHeight: height - 100 },
        ]}
      >
        <View style={styles.content}>
          <View style={styles.topSection}>
            <UserAvatar />
            <Text style={styles.nickname}>{userData.nickname}</Text>
            <View style={styles.averageScoreSection}>
              <AverageScoreIcon width={40} height={40} fill={'white'} />
              <View style={styles.averageScoreTextContainer}>
                <Text style={styles.averageScoreValue}>
                  {averageScore !== null ? averageScore : 'N/A'}
                </Text>
              </View>
            </View>
            <View style={styles.statsSection}>
              <Text style={styles.sectionTitle}>Statystyki</Text>
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <ProfileTargetIcon width={24} height={24} fill={'#545454'} />
                  <Text style={styles.statValue}>{userData.gamesPlayed}</Text>
                  <Text style={styles.statLabel}>Rozegrane</Text>
                </View>
                <View style={styles.statItem}>
                  <ProfileTrophyIcon width={24} height={24} />
                  <Text style={styles.statValue}>{userData.gamesWon}</Text>
                  <Text style={styles.statLabel}>Wygrane</Text>
                </View>
                <View style={styles.statItem}>
                  <LostGameIcon width={24} height={24} />
                  <Text style={styles.statValue}>{gamesLost}</Text>
                  <Text style={styles.statLabel}>Przegrane</Text>
                </View>
              </View>
            </View>

            <View style={styles.achievementsSection}>
              <Text style={styles.sectionTitle}>Osiągnięcia</Text>
              <FlatList
                data={userAchievements}
                renderItem={renderAchievementItem}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={styles.achievementRow}
                scrollEnabled={false}
              />

              <TouchableOpacity
                style={styles.achievementsButton}
                onPress={() => router.navigate('/achievements' as Href)}
              >
                <Text style={styles.achievementsButtonText}>
                  Zobacz wszystkie osiągnięcia
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.bottomSection}>
            <ProfilePhotoUploader />
            <Button text='Wyloguj' onPress={handleLogout} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 120,
    marginTop: 20,
  },
  topSection: {
    alignItems: 'center',
  },
  heading: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 32,
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: 30,
  },
  nickname: {
    color: '#FFF',
    fontFamily: 'Inter-SemiBold',
    fontSize: 24,
    marginTop: 10,
    marginBottom: 20,
  },
  errorText: {
    color: '#F44336',
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  statsSection: {
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    padding: 16,
    marginVertical: 10,
    width: '100%',
  },
  sectionTitle: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 18,
    marginBottom: 20,
    alignSelf: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    marginTop: 8,
  },
  statLabel: {
    color: '#B0B0B0',
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    marginTop: 4,
  },
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  button: {
    backgroundColor: '#2C2C2C',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4A4A4A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#E0E0E0',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  averageScoreSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    backgroundColor: '#1E1E1E',
    padding: 16,
    paddingHorizontal: 30,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  averageScoreTextContainer: {
    marginLeft: 16,
    alignItems: 'flex-start',
  },
  averageScoreValue: {
    color: 'white',
    fontFamily: 'Inter-Bold',
    fontSize: 28,
  },

  achievementsSection: {
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    padding: 16,
    marginVertical: 10,
    width: '100%',
  },
  achievementRow: {
    justifyContent: 'space-between',
  },
  achievementItem: {
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    width: '48%',
    alignItems: 'center',
    justifyContent: 'center',
    height: 100,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  achievementTitle: {
    color: '#FFFFFF',
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  achievementsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3C3C3C',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  achievementsButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
  },
  achievementsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
})
