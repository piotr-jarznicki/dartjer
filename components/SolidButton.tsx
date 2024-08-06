import { Pressable, StyleSheet, ViewStyle, TextStyle } from 'react-native'
import { Text } from 'react-native'

interface ButtonProps {
  text: string
  onPress: () => void
  containerStyle?: ViewStyle
  textStyle?: TextStyle
}

const SolidButton = ({
  onPress,
  text,
  containerStyle,
  textStyle,
}: ButtonProps) => {
  return (
    <Pressable style={[styles.container, containerStyle]} onPress={onPress}>
      <Text style={[styles.text, textStyle]}>{text}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    width: 92,
    height: 38,
    borderRadius: 6,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#15BE77',
    fontSize: 15,
    letterSpacing: 0.5,
    fontFamily: 'BentonSansMedium',
  },
})

export default SolidButton
