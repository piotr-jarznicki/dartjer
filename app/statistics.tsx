import { SafeAreaView, StyleSheet } from 'react-native'
import { Text } from 'react-native'
import BackButton from '@/components/BackButton'

export default function StatisticsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <BackButton />
      <Text style={styles.heading}>Nie działa</Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#0D0D0D',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
  },
  heading: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 60,
    letterSpacing: 1,
    marginTop: 5,
  },
})
