import React from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'

interface SwitchOption {
  label: string
  value: string
}

interface SwitchProps {
  onValueChange: (value: string) => void
  value: string
  options: SwitchOption[]
}

const Switch = ({ onValueChange, value, options }: SwitchProps) => {
  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option.value}
          onPress={() => onValueChange(option.value)}
          style={[styles.button, value === option.value && styles.activeButton]}
        >
          <Text
            style={[styles.label, value === option.value && styles.activeLabel]}
          >
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  button: {
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#252525',

    minWidth: '20%',
  },
  activeButton: {
    backgroundColor: '#15BE77',
  },
  label: {
    fontSize: 14,
    color: '#fff',
    fontFamily: 'BentonSansMedium',
  },
  activeLabel: {
    color: '#fff',
    fontWeight: 'bold',
  },
})

export default Switch
