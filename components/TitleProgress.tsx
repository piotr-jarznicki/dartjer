import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { Text } from 'react-native'

interface TitleProgressProps {
  currentTitle: string
  nextTitle: string
  progress: number
}

const TitleProgress = ({
  currentTitle,
  nextTitle,
  progress,
}: TitleProgressProps) => {
  return (
    <View style={styles.titleProgressContainer}>
      <Text style={styles.currentTitleText}>{currentTitle}</Text>
      <View style={styles.progressBarContainer}>
        <LinearGradient
          colors={['#15BE77', '#53E88B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressBar, { width: `${progress}%` }]}
        />
      </View>
      <Text style={styles.nextTitleText}>Następny: {nextTitle}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  titleProgressContainer: {
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    padding: 16,
    marginVertical: 10,
    width: '100%',
    alignItems: 'center',
  },
  currentTitleText: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 18,
    marginBottom: 8,
  },
  progressBarContainer: {
    width: '100%',
    height: 10,
    backgroundColor: '#333',
    borderRadius: 5,
    marginVertical: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
  },
  nextTitleText: {
    color: '#B0B0B0',
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    marginTop: 8,
  },
})

export default TitleProgress
