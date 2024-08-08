import { StyleSheet } from 'react-native'
import { View } from 'react-native'
import { Href, router } from 'expo-router'
import TargetIcon from '../assets/icons/target.svg'
import TileBackground from '../assets/icons/tile-background.svg'
import { LinearGradient } from 'expo-linear-gradient'
import SolidButton from '@/components/SolidButton'

const HomePlayTileButton = () => {
  return (
    <View style={styles.playTileWrapper}>
      <View style={styles.iconContainer}>
        <TargetIcon width={180} height={180} />
      </View>
      <LinearGradient
        colors={['#53E88B', '#15BE77']}
        start={{ x: 0.4, y: 0 }}
        end={{ x: 1, y: 0.01 }}
        style={styles.playTileContainer}
      >
        <TileBackground style={{ position: 'absolute', left: 0, bottom: 0 }} />
        <TileBackground
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            transform: [{ rotate: '180deg' }],
          }}
        />
        <View style={styles.playGameButtonContainer}>
          <SolidButton
            containerStyle={{
              width: 120,
              height: 50,
              position: 'absolute',
              left: 16,
              bottom: -20,
              borderRadius: 6,
            }}
            textStyle={{
              fontSize: 18,
              fontFamily: 'Benton-SansBold',
            }}
            text='Zagraj'
            onPress={() => {
              router.navigate('(game)' as Href)
            }}
          />
        </View>
      </LinearGradient>
    </View>
  )
}

export default HomePlayTileButton

const styles = StyleSheet.create({
  playTileWrapper: {
    marginTop: 50,
    height: 122,
    // width: '100%',
    // position: 'relative',
  },
  playTileContainer: {
    // width: '100%',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    height: 150,
    // overflow: 'hidden',
  },
  iconContainer: {
    position: 'absolute',
    left: 10,
    bottom: -30,
    zIndex: 4,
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
    bottom: 65,
  },
  playTitle: {
    color: '#0D0D0D',
    fontFamily: 'Benton-SansBold',
    lineHeight: 24,
    fontSize: 22,
    letterSpacing: 1,
    marginTop: 5,
    position: 'absolute',
    right: -10,
    top: 20,
    width: 170,
  },
})
