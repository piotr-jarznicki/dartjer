import React from 'react'
import { StyleSheet, Text, View } from 'react-native'

interface PossibleFinishesProps {
  finishes: string[] | undefined
}

const PossibleFinishes: React.FC<PossibleFinishesProps> = ({ finishes }) => (
  <View style={styles.finishesContainer}>
    {finishes && finishes.length > 0
      ? finishes.map((finish, index) => (
          <Text key={index} style={styles.finishText}>
            {finish}
          </Text>
        ))
      : null}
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
  noFinishText: {
    color: '#888',
    fontSize: 12,
    fontStyle: 'italic',
  },
})
