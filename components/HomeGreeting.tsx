import { StyleSheet } from 'react-native'
import { Text, View } from 'react-native'
import { useUserData } from '@/hooks/useUserData'
import NotificationIcon from '../assets/icons/notification.svg'

const HomeGreeting = () => {
  const { userData } = useUserData()

  return (
    <View style={styles.greetingContainer}>
      <Text style={styles.greetingText}>Cześć, {userData?.nickname}!</Text>
      <View style={styles.notificationIconContainer}>
        <NotificationIcon />
      </View>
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
})
