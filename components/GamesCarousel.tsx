import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native'
import { useGetUserGames } from '@/hooks/useGetUserGames'
import { getOtherUserData } from '@/hooks/getOtherUserData'
import { useAuth } from '@/contexts/AuthContext'
import { convertTimestampToPolishDate } from '@/helpers/convertToPolishTime'
import { Game } from '@/types'
import ContentLoader, { Rect, Circle } from 'react-content-loader/native'
import { LinearGradient } from 'expo-linear-gradient'
import { Href, router } from 'expo-router'

const { width } = Dimensions.get('window')
const ITEM_WIDTH = width * 0.38
const ITEM_SPACING = 10

const getOpponentData = (currentUserId: string, game: Game) => {
  return game.players.find((player) => player?.id !== currentUserId)
}

interface GameItemProps {
  item: Game
  currentUserId: string
}

const GameItemSkeleton = () => (
  <ContentLoader
    speed={2}
    width={147}
    height={154}
    viewBox='0 0 147 154'
    backgroundColor='#f3f3f3'
    foregroundColor='#ecebeb'
  >
    <Circle cx='73.5' cy='50' r='30' />
    <Rect x='33.5' y='90' rx='3' ry='3' width='80' height='10' />
    <Rect x='43.5' y='110' rx='3' ry='3' width='60' height='8' />
  </ContentLoader>
)

const GameItem = ({ item, currentUserId }: GameItemProps) => {
  const opponent = getOpponentData(currentUserId, item)
  const { userData, loading, error } = getOtherUserData(opponent?.id)
  const cleanId = item.id.replace(/[\[\]]/g, '')

  if (loading) return <GameItemSkeleton />

  if (error) {
    return (
      <View style={styles.item}>
        <Text style={styles.title}>Error: {error.message}</Text>
      </View>
    )
  }

  const isWinner = item!.winner?.id === currentUserId
  const gradientColors = isWinner
    ? ['#15BE77', '#15BE7700']
    : ['#FF4B4B', '#FF4B4B00']

  const handlePress = () => {
    router.navigate(`/(main)/gamePreview/${cleanId}` as Href)
  }

  return (
    <TouchableOpacity onPress={handlePress}>
      <LinearGradient
        colors={gradientColors}
        style={styles.gradientBorder}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View
          style={[styles.item, isWinner ? styles.winnerItem : styles.loserItem]}
        >
          <Image
            source={{ uri: userData?.profilePhoto }}
            style={styles.profilePhoto}
          />
          <Text style={styles.title}>{userData?.nickname}</Text>
          <Text style={styles.finishedGameDateText}>
            {convertTimestampToPolishDate(item.finishedAt as number)}
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  )
}

const GamesCarousel = () => {
  const { games, loading: gamesLoading, error: gamesError } = useGetUserGames()
  const { user } = useAuth()
  const [finishedGames, setFinishedGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!gamesLoading && games) {
      const sortedFinishedGames = games
        .filter((game) => game.finished === true)
        .sort((a, b) => (b.finishedAt as number) - (a.finishedAt as number))
        .slice(0, 6)
      setFinishedGames(sortedFinishedGames)
      setIsLoading(false)
    }
  }, [gamesLoading, games])

  const renderItem = ({ item, index }: { item: Game; index: number }) => (
    <View style={index === 0 && styles.firstItem}>
      <GameItem item={item} currentUserId={user?.uid!} />
    </View>
  )

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size='large' color='#15BE77' />
      </View>
    )
  }

  if (gamesError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: {gamesError.message}</Text>
      </View>
    )
  }

  return (
    <FlatList
      data={finishedGames}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={ITEM_WIDTH + ITEM_SPACING}
      decelerationRate='fast'
      contentContainerStyle={styles.container}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
  },
  gradientBorder: {
    width: 149,
    height: 156,
    borderRadius: 16,
    padding: 1,
    marginHorizontal: ITEM_SPACING / 2,
  },
  item: {
    width: 147,
    height: 154,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#252525',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    color: 'white',
  },
  finishedGameDateText: {
    fontSize: 14,
    textAlign: 'center',
    color: 'gray',
    marginTop: 2,
  },
  firstItem: {
    marginLeft: 0,
    marginHorizontal: 0,
  },
  profilePhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 10,
  },
  winnerItem: {
    borderColor: '#15BE77',
    borderWidth: 1,
  },
  loserItem: {
    borderColor: '#FF4B4B',
    borderWidth: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: 200,
    marginTop: 80,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: 200,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
  },
})

export default GamesCarousel
