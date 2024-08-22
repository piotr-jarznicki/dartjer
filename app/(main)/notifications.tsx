import React, { useEffect, useCallback, useMemo } from 'react'
import { StyleSheet, View, Text, FlatList, SafeAreaView } from 'react-native'
import { useUserData } from '@/hooks/useUserData'
import { ref, update } from 'firebase/database'
import { db } from '@/services/firebase/config'
import BackButton from '@/components/BackButton'
import { AchievementNotification } from '@/types'

export default function NotificationsScreen() {
  const { userData, setUserData } = useUserData()

  const sortedNotifications = useMemo(() => {
    return [...(userData?.achievementsNotifications || [])].sort((a, b) => {
      if (a.read === b.read) {
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      }
      return a.read ? 1 : -1
    })
  }, [userData?.achievementsNotifications])

  const markNotificationsAsRead = useCallback(async () => {
    if (!userData?.achievementsNotifications?.length) return

    const unreadNotifications = userData.achievementsNotifications.filter(
      (notif) => !notif.read,
    )
    if (unreadNotifications.length === 0) return

    const userRef = ref(db, `users/${userData.id}`)
    const updatedNotifications = userData.achievementsNotifications.map(
      (notif) => ({
        ...notif,
        read: true,
      }),
    )

    try {
      await update(userRef, { achievementsNotifications: updatedNotifications })
      // @ts-ignore
      setUserData((prevData) => ({
        ...prevData,
        achievementsNotifications: updatedNotifications,
      }))
    } catch (error) {
      console.error('Error updating notifications:', error)
    }
  }, [userData, setUserData])

  useEffect(() => {
    markNotificationsAsRead()
  }, [markNotificationsAsRead])

  const renderNotificationItem = ({
    item,
  }: {
    item: AchievementNotification
  }) => (
    <View style={styles.notificationItem}>
      {!item.read && <Text style={styles.newLabel}>Nowy</Text>}
      <Text style={styles.notificationTitle}>{item.achievement.title}</Text>
      <Text style={styles.notificationDate}>
        {new Date(item.date).toLocaleDateString()}
      </Text>
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      <BackButton />
      <FlatList
        data={sortedNotifications || []}
        renderItem={renderNotificationItem}
        keyExtractor={(item) => item.achievementId}
        style={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Brak powiadomień</Text>
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    paddingBottom: 120,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  notificationItem: {
    backgroundColor: '#1E1E1E',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  notificationTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  notificationDate: {
    color: '#B0B0B0',
    fontSize: 12,
    marginTop: 5,
  },
  emptyText: {
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 20,
  },
  listContainer: {
    marginTop: 80,
    paddingHorizontal: 20,
  },
  newLabel: {
    color: '#4CAF50',
    fontWeight: 'bold',
    marginBottom: 5,
    position: 'absolute',
    right: 15,
    top: '50%',
    transform: [{ translateY: 5 }],
  },
})
