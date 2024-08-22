import { useEffect } from 'react'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import { useUserData } from '@/hooks/useUserData'
import useGetAchievements from '@/hooks/useGetAchievements'
import { ref, update } from 'firebase/database'
import { db } from '@/services/firebase/config'
import { calculateAchievementProgress } from '@/helpers/achievements.helpers'

export const useAchievementsUpdate = () => {
  const { games } = useGetUserGames()
  const { userData, setUserData } = useUserData()
  const { achievements } = useGetAchievements()

  useEffect(() => {
    if (games && userData && achievements) {
      checkAndUpdateAchievements()
    }
  }, [games, userData, achievements])

  const checkAndUpdateAchievements = async () => {
    if (!userData || !userData.id) return

    const userAchievements = userData.achievements || []
    const newlyAchievedIds: string[] = []

    Object.values(achievements).forEach((achievement) => {
      // @ts-ignore
      if (!userAchievements.includes(achievement.id)) {
        const progress = calculateAchievementProgress(
          achievement,
          games,
          userData.id,
        )
        if (progress === 100) {
          newlyAchievedIds.push(achievement.id)
        }
      }
    })

    if (newlyAchievedIds.length > 0) {
      await updateUserAchievements(newlyAchievedIds)
    }
  }

  const updateUserAchievements = async (newAchievementIds: string[]) => {
    const userRef = ref(db, `users/${userData!.id}`)
    const updatedAchievements = [
      ...(userData!.achievements || []),
      ...newAchievementIds,
    ]
    const newNotifications = newAchievementIds.map((id) => ({
      achievementId: id,
      date: new Date().toISOString(),
      // @ts-ignore
      achievement: achievements[id],
    }))
    const updatedNotifications = [
      ...(userData!.achievementsNotifications || []),
      ...newNotifications,
    ]

    try {
      await update(userRef, {
        achievements: updatedAchievements,
        achievementsNotifications: updatedNotifications,
      })
      // @ts-ignore
      setUserData((prevData) => ({
        ...prevData,
        achievements: updatedAchievements,
        achievementsNotifications: updatedNotifications,
      }))
      console.log('Achievements and notifications updated successfully')
    } catch (error) {
      console.error('Error updating achievements and notifications:', error)
    }
  }
}
