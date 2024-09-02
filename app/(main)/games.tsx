import React, { useMemo } from 'react'
import {
  SafeAreaView,
  StyleSheet,
  FlatList,
  View,
  Text,
  TouchableOpacity,
} from 'react-native'
import BackButton from '@/components/BackButton'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import { Href, router } from 'expo-router'
import { Game } from '@/types'

export default function GamesScreen() {
  const { games, loading, error } = useGetUserGames()

  const sortedGames = useMemo(() => {
    return [...games].sort((a, b) => {
      return (
        new Date(b.finishedAt!).getTime() - new Date(a.finishedAt!).getTime()
      )
    })
  }, [games])

  const decideRedirect = (game: Game) => {
    if (game.finished) {
      router.navigate(`/(main)/gamePreview/${game.id}` as Href)
    } else {
      router.navigate(`/(game)/gameScreen/${game?.id}` as Href)
    }
  }

  const renderGameItem = ({ item }: { item: Game }) => (
    <TouchableOpacity
      style={styles.gameItem}
      onPress={() => decideRedirect(item)}
    >
      <View style={styles.gameInfo}>
        <Text style={styles.gameTitle}>
          {item.players[0].nickname} vs {item.players[1].nickname}
        </Text>
        <Text style={styles.gameDate}>
          {new Date(item?.finishedAt!).toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.gameStatus}>
        <Text
          style={[
            styles.statusText,
            item.finished ? styles.finished : styles.ongoing,
          ]}
        >
          {item.finished ? 'Zakończony' : 'Trwa'}
        </Text>
      </View>
    </TouchableOpacity>
  )

  return (
    <SafeAreaView style={styles.container}>
      <BackButton />
      <Text style={styles.heading}>Gry</Text>
      {loading ? (
        <Text style={styles.loadingText}>Loading games...</Text>
      ) : error ? (
        <Text style={styles.errorText}>Error: {error.message}</Text>
      ) : (
        <FlatList
          data={sortedGames}
          renderItem={renderGameItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No games found</Text>
          }
        />
      )}
    </SafeAreaView>
  )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    width: '100%',
    height: '100%',
  },
  heading: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 36,
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: 20,
    alignSelf: 'center',
  },
  listContainer: {
    paddingBottom: 80,
    paddingHorizontal: 15,
  },
  gameItem: {
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gameInfo: {
    flex: 1,
  },
  gameTitle: {
    color: '#FFF',
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
    marginBottom: 5,
  },
  gameDate: {
    color: '#888',
    fontFamily: 'Inter-Regular',
    fontSize: 14,
  },
  gameStatus: {
    marginLeft: 10,
  },
  statusText: {
    fontFamily: 'Inter-Medium',
    fontSize: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  ongoing: {
    color: '#FFD700',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
  },
  finished: {
    color: '#4CAF50',
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
  },
  loadingText: {
    color: '#FFF',
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    color: '#FF6B6B',
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  emptyText: {
    color: '#888',
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
})
