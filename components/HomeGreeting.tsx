import { StyleSheet, TouchableOpacity } from 'react-native'
import { Text, View } from 'react-native'
import { useUserData } from '@/hooks/useUserData'
import NotificationIcon from '@/assets/icons/notification.svg'
import { router } from 'expo-router'

const HomeGreeting = () => {
  const { userData } = useUserData()

  const handleNotificationPress = () => {
    router.navigate('/notifications')
  }

  const hasNewNotifications =
    userData?.achievementsNotifications &&
    userData.achievementsNotifications.some((notif) => !notif.read)

  return (
    <View style={styles.greetingContainer}>
      <Text style={styles.greetingText}>Cześć, {userData?.nickname}!</Text>
      <TouchableOpacity
        style={[styles.notificationIconContainer]}
        onPress={handleNotificationPress}
      >
        <NotificationIcon />
        {hasNewNotifications && <View style={styles.notificationDot} />}
      </TouchableOpacity>
    </View>
  )
}
export default HomeGreeting

const styles = StyleSheet.create({
  notificationIconContainer: {
    width: 45,
    height: 45,
    backgroundColor: '#252525',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingText: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 24,
    letterSpacing: 1,
  },

  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF8E4C',
  },
})
