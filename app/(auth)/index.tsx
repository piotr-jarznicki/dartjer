import { StyleSheet } from 'react-native'
import { Text, View } from 'react-native'
import { AppTitle } from '@/components/AppTitle'
import AppIcon from '../../assets/icons/app-icon.svg'
import LoginForm from '@/components/LoginForm'

export default function LoginScreen() {
  return (
    <View style={styles.loginScreenContainer}>
      <AppIcon />
      <AppTitle />
      <Text style={styles.subtitleText}>Graj jakbyś był wytrzeźwiały</Text>
      <LoginForm />
    </View>
  )
}

const styles = StyleSheet.create({
  loginScreenContainer: {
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
