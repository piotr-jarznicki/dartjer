import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

interface LegsScoreProps {
  legs: number[]
}

export default function LegsScore({ legs }: LegsScoreProps) {
  return (
    <View style={styles.container}>
      <View style={styles.innerContainer}>
        <View>
          <Text style={styles.subtitleText}>KULE</Text>
        </View>
        <Text style={styles.winLegCounter}>{legs[0]}</Text>
      </View>
      <View style={styles.innerContainer}>
        <Text style={styles.winLegCounter}>{legs[1]}</Text>
        <View>
          <Text style={styles.subtitleText}>KULE</Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  subtitleText: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 16,
    letterSpacing: 1,
    marginTop: 5,
  },
  container: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },

  innerContainer: {
    flexDirection: 'row',
    alignContent: 'center',
    alignItems: 'center',
    gap: 30,
  },
  winLegCounter: {
    color: '#15BE77',
    fontFamily: 'Viga-Regular',
    fontSize: 48,
    letterSpacing: 1,
    textAlign: 'center',
    marginHorizontal: 10,
    marginTop: 10,
  },
})
