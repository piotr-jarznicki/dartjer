import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'

interface NumericKeyboardProps {
  onKeyPress: (key: string) => void
  onSubmit: () => void
  onClear: () => void
  input: string
  isDisabled: boolean
}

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
  key: {
    width: '30%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#161616',
    margin: 5,
    borderRadius: 10,
  },
  greenKey: {
    backgroundColor: '#15BE77',
  },
  keyText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  inputContainer: {
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 5,
    marginBottom: 5,
    width: '90%',
    alignItems: 'center',
  },
  inputText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  keyboardContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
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
})
