import React, { useState, useRef } from 'react'
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  Modal,
  Pressable,
} from 'react-native'
import CheckIcon from '@/assets/icons/check-icon.svg'
import { Calculator } from './Calculator'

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
  const [isCalculatorVisible, setIsCalculatorVisible] = useState(false)
  const longPressTimer = useRef<NodeJS.Timeout | null>(null)

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'check']

  const handleKeyPress = (key: string) => {
    if (isDisabled) return
    if (key === 'C') onClear()
    else if (key === 'check') onSubmit()
    else onKeyPress(key)
  }

  const handleLongPress = () => {
    setIsCalculatorVisible(true)
  }

  const handlePressIn = () => {
    longPressTimer.current = setTimeout(handleLongPress, 300)
  }

  const handlePressOut = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
    }
  }

  const renderKey = (key: string) => {
    if (key === 'check') {
      return (
        <TouchableOpacity
          key={key}
          style={[styles.key, styles.greenKey]}
          onPress={() => handleKeyPress(key)}
          disabled={isDisabled}
        >
          <CheckIcon width={24} height={24} fill='#FFF' />
        </TouchableOpacity>
      )
    }

    if (key === 'C') {
      return (
        <TouchableOpacity
          key={key}
          style={[styles.key]}
          onPress={() => handleKeyPress(key)}
          onLongPress={handleLongPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={isDisabled}
        >
          <Text style={[styles.keyText, isDisabled && styles.disabledKeyText]}>
            {key}
          </Text>
        </TouchableOpacity>
      )
    }

    return (
      <TouchableOpacity
        key={key}
        style={[styles.key]}
        onPress={() => handleKeyPress(key)}
        disabled={isDisabled}
      >
        <Text style={[styles.keyText, isDisabled && styles.disabledKeyText]}>
          {key}
        </Text>
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.keyboardContainer}>
      <View style={styles.inputTile}>
        <Text style={styles.inputText}>{input}</Text>
      </View>
      <View style={styles.keyboard}>{keys.map(renderKey)}</View>
      <Modal
        visible={isCalculatorVisible}
        transparent={true}
        animationType='slide'
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setIsCalculatorVisible(false)}
        >
          <View style={styles.modalContent}>
            <Calculator onClose={() => setIsCalculatorVisible(false)} />
          </View>
        </Pressable>
      </Modal>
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
  disabledKeyText: {
    color: '#999',
  },
  keyboardContainer: {
    width: '100%',
    aspectRatio: 4 / 4,
    marginBottom: SCREEN_HEIGHT * 0.08,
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },

  calculator: {
    width: '100%',
  },
  calculatorDisplay: {
    backgroundColor: '#333',
    color: '#FFF',
    fontSize: 24,
    padding: 10,
    textAlign: 'right',
    marginBottom: 10,
    borderRadius: SCREEN_WIDTH * 0.02,
  },
  calculatorKeypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  calculatorKey: {
    width: '30%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#161616',
    margin: '1.5%',
    borderRadius: SCREEN_WIDTH * 0.02,
  },
  calculatorKeyText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  calculatorOperatorKey: {
    backgroundColor: '#15BE77',
  },
  calculatorClearKey: {
    backgroundColor: '#FF3B30',
  },
  calculatorSpecialKeyText: {
    color: '#FFF',
  },
  modalContent: {
    backgroundColor: '#242424',
    padding: 20,
    borderRadius: 10,
    width: '80%',
  },
})
