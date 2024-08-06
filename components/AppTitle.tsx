import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, Text } from 'react-native'
import MaskedView from '@react-native-masked-view/masked-view'

interface GradientTextProps {
  style?: any
  children: React.ReactNode
}

const GradientText = ({ style, ...rest }: GradientTextProps) => {
  return (
    <MaskedView maskElement={<Text style={[styles.text, style]} {...rest} />}>
      <LinearGradient
        colors={['#53E88B', '#15BE77']}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 0, y: 0.4115 }}
      >
        <Text style={[styles.text, style, { opacity: 0 }]} {...rest} />
      </LinearGradient>
    </MaskedView>
  )
}

export function AppTitle() {
  return <GradientText style={styles.title}>Dartjer</GradientText>
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 40,
    letterSpacing: 0.5,
    fontFamily: 'Viga-Regular',
  },
  title: {
    fontSize: 48,
  },
})
