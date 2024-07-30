import { StyleSheet } from 'react-native'

import { Text, View } from 'react-native'

import { AppTitle } from '@/components/AppTitle'
import AppIcon from '../../assets/icons/app-icon.svg'
import RegisterForm from '@/components/RegisterForm'

export default function RegisterScreen() {
  return (
    <View style={styles.registerScreenContainer}>
      <AppIcon />
      <AppTitle />
      <Text style={styles.subtitleText}>Graj jakbyś był wytrzeźwiały</Text>
      <RegisterForm />
    </View>
  )
}

const styles = StyleSheet.create({
  registerScreenContainer: {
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
