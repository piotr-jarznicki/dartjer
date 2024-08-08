import { SafeAreaView, StyleSheet, TouchableOpacity } from 'react-native'
import { Text, View } from 'react-native'

import HomePlayTileButton from '@/components/HomePlayTileButton'
import HomeGreeting from '@/components/HomeGreeting'
import GamesCarousel from '@/components/GamesCarousel'
import { getAuth } from 'firebase/auth'
import { router } from 'expo-router'

export default function HomeScreen() {
  const auth = getAuth()

  const handleSeeMorePress = () => {
    router.navigate('/games')
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.homeScreenContainer}>
        <HomeGreeting />
        <HomePlayTileButton />
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeadingContainer}>
            <Text style={styles.sectionHeading}>Ostatnie gry</Text>
            <TouchableOpacity onPress={handleSeeMorePress}>
              <Text style={styles.seeMoreText}>Zobacz więcej</Text>
            </TouchableOpacity>
          </View>
          {auth.currentUser ? <GamesCarousel /> : null}
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  homeScreenContainer: {
    flex: 1,
    paddingTop: 30,
    paddingHorizontal: 25,
  },

  sectionHeadingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionHeading: {
    color: '#FFFFFF',
    fontFamily: 'Benton-SansBold',
    fontSize: 15,
    letterSpacing: 1,
  },

  sectionContainer: {
    marginTop: 70,
  },
  seeMoreText: {
    color: '#FF8E4C',
    fontFamily: 'BentonSans Book',
    fontSize: 14,
  },
})
