import { SafeAreaView, StyleSheet } from 'react-native'
import { Text, View } from 'react-native'
import { Href, router } from 'expo-router'
import { useUserData } from '@/hooks/useUserData'
import NotificationIcon from '../assets/icons/notification.svg'
import TargetIcon from '../assets/icons/target.svg'
import TileBackground from '../assets/icons/tile-background.svg'
import { LinearGradient } from 'expo-linear-gradient'
import SolidButton from '@/components/SolidButton'

export default function HomeScreen() {
  const { userData } = useUserData()

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.homeScreenContainer}>
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingText}>Cześć, {userData?.nickname}!</Text>
          <View style={styles.notificationIconContainer}>
            <NotificationIcon />
          </View>
        </View>

        <View style={styles.playTileWrapper}>
          <View style={styles.iconContainer}>
            <TargetIcon />
          </View>
          <LinearGradient
            colors={['#53E88B', '#15BE77']}
            start={{ x: 0.4, y: 0 }}
            end={{ x: 1, y: 0.01 }}
            style={styles.playTileContainer}
          >
            <TileBackground style={{ position: 'absolute', left: 3 }} />
            <View style={styles.playGameButtonContainer}>
              <SolidButton
                containerStyle={{ width: 140, height: 50 }}
                textStyle={{ fontSize: 18, fontWeight: 'bold' }}
                text='Zagraj'
                onPress={() => {
                  router.navigate('(game)' as Href)
                }}
              />
            </View>
          </LinearGradient>
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  playTileWrapper: {
    marginTop: 50,
    height: 122,
    width: '100%',
    position: 'relative',
  },
  playTileContainer: {
    height: '100%',
    width: '100%',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconContainer: {
    position: 'absolute',
    left: 20,
    bottom: 2,
    zIndex: 4,
  },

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
  userTileContainer: {
    borderRadius: 15,
    height: 100,
    width: '100%',
    backgroundColor: '#1D1D1D',
    marginTop: 30,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  homeScreenContainer: {
    flex: 1,
    paddingTop: 30,
    paddingHorizontal: 25,
  },
  subtitleText: {
    color: '#FFF',
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    letterSpacing: 1,
    marginTop: 5,
    padding: 20,
  },

  playNewGameText: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 18,
    letterSpacing: 1,
    position: 'absolute',
    right: 20,
    width: 170,
    top: 20,
  },
  playGameButtonContainer: {
    position: 'absolute',
    left: 165,
    bottom: 35,
  },
})
