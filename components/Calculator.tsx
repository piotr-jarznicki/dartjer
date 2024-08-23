import React, { useState } from 'react'
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
} from 'react-native'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

interface CalculatorProps {
  onClose: () => void
}

export const Calculator: React.FC<CalculatorProps> = ({ onClose }) => {
  const [calculatorInput, setCalculatorInput] = useState('')

  const calculateResult = () => {
    try {
      const result = eval(calculatorInput)
      setCalculatorInput(result.toString())
    } catch (error) {
      setCalculatorInput('Error')
    }
  }

  const handleCalculatorKeyPress = (key: string) => {
    if (key === '=') {
      calculateResult()
    } else if (key === 'C') {
      setCalculatorInput('')
    } else if (key === 'X') {
      onClose()
    } else {
      setCalculatorInput((prev) => prev + key)
    }
  }

  const calculatorKeys = [
    '1',
    '2',
    '3',
    '4',
    '5',
    '6',
    '7',
    '8',
    '9',
    'C',
    '0',
    '+',
    '-',
    'X',
    '=',
  ]

  return (
    <View style={styles.calculator}>
      <View style={styles.calculatorDisplay}>
        <Text style={styles.calculatorDisplayText}>{calculatorInput}</Text>
      </View>
      <View style={styles.calculatorKeypad}>
        {calculatorKeys.map((key) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.calculatorKey,
              key === 'X' && styles.calculatorClearKey,
            ]}
            onPress={() => handleCalculatorKeyPress(key)}
          >
            <Text
              style={[
                styles.calculatorKeyText,
                (key === '+' ||
                  key === '-' ||
                  key === '=' ||
                  key === 'C' ||
                  key === 'X') &&
                  styles.calculatorSpecialKeyText,
              ]}
            >
              {key}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  calculator: {
    width: '100%',
  },
  calculatorDisplay: {
    backgroundColor: '#333',
    color: '#FFF',
    fontSize: 24,
    height: 50,
    padding: 10,
    textAlign: 'right',
    marginBottom: 10,
    borderRadius: SCREEN_WIDTH * 0.02,
  },
  calculatorDisplayText: {
    color: '#FFF',
    fontSize: 24,
    textAlign: 'right',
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
  calculatorCloseKey: {
    backgroundColor: '#007AFF',
  },
  calculatorSpecialKeyText: {
    color: '#FFF',
  },
})
