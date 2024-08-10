import React from 'react'
import { StyleSheet, Text, View } from 'react-native'

interface PossibleFinishesProps {
  finishes: string[]
}

const PossibleFinishes: React.FC<PossibleFinishesProps> = ({ finishes }) => (
  <View style={styles.finishesContainer}>
    {finishes.map((finish, index) => (
      <Text key={index} style={styles.finishText}>
        {finish}
      </Text>
    ))}
  </View>
)

export default PossibleFinishes

const styles = StyleSheet.create({
  finishesContainer: {
    marginTop: 5,
  },
  finishText: {
    color: '#FEAD1D',
    fontSize: 12,
  },
})
