import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
} from 'react-native'

interface NumericKeyboardProps {
  onKeyPress: (key: string) => void
  onSubmit: () => void
  onClear: () => void
  input: string
  isDisabled: boolean
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')

const NumericKeyboard = ({
  onKeyPress,
  onSubmit,
  onClear,
  input,
  isDisabled,
}: NumericKeyboardProps) => {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓']

  const handleKeyPress = (key: string) => {
    if (isDisabled) return
    if (key === 'C') onClear()
    else if (key === '✓') onSubmit()
    else onKeyPress(key)
  }

  return (
    <View style={styles.keyboardContainer}>
      <View style={styles.inputTile}>
        <Text style={styles.inputText}>{input}</Text>
      </View>
      <View style={styles.keyboard}>
        {keys.map((key) => (
          <TouchableOpacity
            key={key}
            style={[styles.key, key === '✓' && styles.greenKey]}
            onPress={() => handleKeyPress(key)}
            disabled={isDisabled}
          >
            <Text
              style={[styles.keyText, isDisabled && styles.disabledKeyText]}
            >
              {key}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

export default NumericKeyboard

const styles = StyleSheet.create({
  keyboard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    padding: 10,
  },

  greenKey: {
    backgroundColor: '#15BE77',
  },
  keyText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },

  inputText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },

  inputTile: {
    backgroundColor: '#161616',
    height: 50,
    borderRadius: 10,
    width: '90%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledKey: {
    backgroundColor: '#3D3D3D',
    opacity: 0.5,
  },
  disabledKeyText: {
    color: '#999',
  },
  keyboardContainer: {
    width: '100%',
    aspectRatio: 4 / 4,
    marginBottom: SCREEN_HEIGHT * 0.07,
    alignItems: 'center',
  },
  key: {
    width: '30%',
    aspectRatio: 1,
    margin: '1.5%',
    borderRadius: SCREEN_WIDTH * 0.02,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#161616',
  },
})
