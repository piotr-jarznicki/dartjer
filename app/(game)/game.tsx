import { SafeAreaView, StyleSheet } from 'react-native'
import { Text } from 'react-native'
import { AppTitle } from '@/components/AppTitle'
import AppIcon from '../../assets/icons/app-icon.svg'
import LoginForm from '@/components/LoginForm'
import BackButton from '@/components/BackButton'

export default function GameScreen() {
  return (
    <SafeAreaView style={styles.gameScreen}>
      <BackButton />
      <AppIcon />
      <AppTitle />
      <Text style={styles.subtitleText}>Graj jakbyś był wytrzeźwiały</Text>
      <LoginForm />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  gameScreen: {
    flex: 1,
    paddingTop: 70,
    alignItems: 'center',
    backgroundColor: '#0D0D0D',
    width: '100%',
    height: '100%',
  },
  subtitleText: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    letterSpacing: 1,
    marginTop: 5,
  },
})
