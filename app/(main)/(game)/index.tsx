import { SafeAreaView, StyleSheet, ScrollView, Pressable } from 'react-native'
import { Text, View } from 'react-native'
import BackButton from '@/components/BackButton'
import UserIcon from '@/assets/icons/user.svg'
import SettingsIcon from '@/assets/icons/settings.svg'
import Switch from '@/components/Switch'
import { useEffect, useState } from 'react'
import { useUserData } from '@/hooks/useUserData'
import PlusIcon from '@/assets/icons/iconPlus.svg'
import CloseIcon from '@/assets/icons/closeIcon.svg'
import PlayersModal from '@/components/Modal'
import { useGame } from '@/contexts/GameContext'
import { LinearGradient } from 'expo-linear-gradient'
import TileBackgroundIcon from '@/assets/icons/tile-background.svg'
import ResponseLoading from '@/components/ResponseLoading'
import { ref, onValue, off } from 'firebase/database'
import { Href, router } from 'expo-router'
import UserAvatar from '@/components/UserAvatar'
import { db } from '@/services/firebase/config'

export interface GameSettings {
  gameType: 'single' | 'multiplayer'
  scoringType: 'best' | 'firstTo'
  gameFormat: 'legs' | 'sets'
  gameLength: string
  startingScore: string
}

export default function CreateGameScreen() {
  const [modalVisible, setModalVisible] = useState<boolean>(false)
  const [gameSettings, setGameSettings] = useState<GameSettings>({
    gameType: 'single',
    scoringType: 'best',
    gameFormat: 'legs',
    gameLength: '3',
    startingScore: '501',
  })
  const [showLoading, setShowLoading] = useState<boolean>(false)
  const { userData } = useUserData()
  const { game, removePlayer, createGame } = useGame()
  const [gameKey, setGameKey] = useState('')
  const [gameStarted, setGameStarted] = useState<boolean>(false)

  const handleSettingChange = (setting: keyof GameSettings, value: string) => {
    setGameSettings((prevSettings) => ({
      ...prevSettings,
      [setting]: value,
    }))
  }

  const handleModal = () => {
    setModalVisible(true)
  }

  const handleCreateGame = async () => {
    // @ts-ignore
    const gameKey = await createGame(gameSettings)
    setGameKey(gameKey)
    setShowLoading(true)
    listenForGameStart(gameKey)
  }

  const listenForGameStart = (gameKey: string) => {
    const gameRef = ref(db, `games/${gameKey}`)

    onValue(gameRef, (snapshot) => {
      const gameData = snapshot.val()
      if (gameData && gameData.started) {
        setGameStarted(true)
        setShowLoading(false)
        router.navigate(`/(game)/[${gameKey}]` as Href)
      }
    })
  }

  useEffect(() => {
    return () => {
      const gameRef = ref(db, `games/${gameKey}`)
      off(gameRef)
    }
  }, [])

  const isStartButtonDisabled =
    !game || !game.players || game.players.length !== 2

  return (
    <SafeAreaView style={styles.createGameScreen}>
      <BackButton />
      <PlayersModal
        setModalVisible={setModalVisible}
        modalVisible={modalVisible}
      />
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <View style={styles.container}>
          <View style={styles.tile}>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}
            >
              <UserIcon />
              <Text style={styles.tileHeading}>Gracze</Text>
            </View>
            <View style={{ marginVertical: 20 }}>
              <Switch
                options={[
                  { label: 'Gra pojedyncza', value: 'single' },
                  { label: 'Gra wieloosobowa', value: 'multiplayer' },
                ]}
                onValueChange={(value) =>
                  handleSettingChange('gameType', value)
                }
                value={gameSettings.gameType}
              />
            </View>

            <View style={styles.playersContainer}>
              {game &&
                game.players &&
                game.players.map((player) => (
                  <View key={player.id} style={styles.playerMainContainer}>
                    <View style={styles.playerAvatar}>
                      <UserAvatar userId={player.id} size={70}></UserAvatar>
                      {player.id !== userData?.id ? (
                        <CloseIcon
                          onPress={() => removePlayer(player.id)}
                          style={styles.closeIcon}
                          width={20}
                        />
                      ) : null}
                    </View>
                    <Text style={{ color: 'white', fontSize: 16 }}>
                      {player.nickname}
                    </Text>
                  </View>
                ))}
              {game?.players.length === 2 ? null : (
                <PlusIcon onPress={handleModal} width={50} />
              )}
            </View>
          </View>

          <View style={styles.tile}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 15,
                marginBottom: 10,
              }}
            >
              <SettingsIcon />
              <Text style={styles.tileHeading}>Ustawienia</Text>
            </View>
            <View style={{ marginVertical: 10 }}>
              <Switch
                options={[
                  { label: 'Najlepsze', value: 'best' },
                  { label: 'Pierwszy do', value: 'firstTo' },
                ]}
                onValueChange={(value) =>
                  handleSettingChange('scoringType', value)
                }
                value={gameSettings.scoringType}
              />
            </View>
            <View style={{ marginVertical: 10 }}>
              <Switch
                options={[
                  { label: 'Legi', value: 'legs' },
                  { label: 'Sety', value: 'sets' },
                ]}
                onValueChange={(value) =>
                  handleSettingChange('gameFormat', value)
                }
                value={gameSettings.gameFormat}
              />
            </View>
            <View style={{ marginVertical: 10 }}>
              <Switch
                options={[
                  { label: '3', value: '3' },
                  { label: '5', value: '5' },
                  { label: '7', value: '7' },
                  { label: '10', value: '10' },
                  { label: 'Personalizuj', value: 'custom' },
                ]}
                onValueChange={(value) =>
                  handleSettingChange('gameLength', value)
                }
                value={gameSettings.gameLength}
              />
            </View>
            <View style={{ marginVertical: 10 }}>
              <Switch
                options={[
                  { label: '301', value: '301' },
                  { label: '501', value: '501' },
                  { label: '701', value: '701' },
                  { label: '1001', value: '1001' },
                ]}
                onValueChange={(value) =>
                  handleSettingChange('startingScore', value)
                }
                value={gameSettings.startingScore}
              />
            </View>
          </View>

          <LinearGradient
            colors={['#49D37D', '#15BE77']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 1, y: 0.2 }}
            style={styles.gradient}
          >
            <TileBackgroundIcon
              style={{
                opacity: 0.7,
                position: 'absolute',
                top: 0,
                right: 0,
                transform: [{ rotate: '180deg' }],
              }}
            />
            <TileBackgroundIcon
              style={{
                opacity: 0.5,
                position: 'absolute',
                top: 0,
                left: -20,
                transform: [{ rotate: '180deg' }],
              }}
            />
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Typ gry:</Text>
              <Text style={styles.settingValue}>
                {gameSettings.gameType === 'single'
                  ? 'Gra pojedyncza'
                  : 'Gra wieloosobowa'}
              </Text>
            </View>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Typ punktacji:</Text>
              <Text style={styles.settingValue}>
                {gameSettings.scoringType === 'best'
                  ? 'Najlepsze'
                  : 'Pierwszy do'}
              </Text>
            </View>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Format gry:</Text>
              <Text style={styles.settingValue}>
                {gameSettings.gameFormat === 'legs' ? 'Legi' : 'Sety'}
              </Text>
            </View>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Długość gry:</Text>
              <Text style={styles.settingValue}>{gameSettings.gameLength}</Text>
            </View>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Początkowy wynik:</Text>
              <Text style={styles.settingValue}>
                {gameSettings.startingScore}
              </Text>
            </View>

            <Pressable
              style={[
                styles.createGameButton,
                isStartButtonDisabled && styles.disabledButton,
              ]}
              onPress={handleCreateGame}
              disabled={isStartButtonDisabled}
            >
              <Text
                style={[
                  styles.createGameButtonText,
                  isStartButtonDisabled && styles.disabledButtonText,
                ]}
              >
                Zaczynaj
              </Text>
            </Pressable>
          </LinearGradient>
          {<ResponseLoading visible={showLoading && !gameStarted} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    marginTop: 100,
    paddingHorizontal: 20,
  },
  createGameScreen: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: 'center',
    backgroundColor: '#0D0D0D',
  },
  scrollViewContent: {
    flexGrow: 1,
    marginTop: 20,
    paddingBottom: 20,
  },
  subtitleText: {
    color: '#FFF',
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    letterSpacing: 1,
    marginTop: 5,
  },
  tile: {
    backgroundColor: '#161616',
    width: '100%',
    paddingVertical: 20,
    minHeight: 280,
    paddingHorizontal: 20,
    borderRadius: 15,
    marginVertical: 10,
  },
  tileHeading: {
    fontFamily: 'BentonSansMedium',
    fontSize: 18,
    color: '#FFF',
  },

  playersContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',

    justifyContent: 'center',
    marginTop: 20,
    gap: 40,
  },
  playerAvatar: {
    width: 70,
    height: 70,
    borderRadius: 50,
    backgroundColor: '#0D0D0D',
  },
  closeIcon: {
    position: 'absolute',
    right: -2,
    bottom: -28,
  },
  playerMainContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  finishCreateTile: {
    borderRadius: 15,
    backgroundColor: '#252525',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    width: 141,
    height: 57,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    letterSpacing: 0.5,
    borderRadius: 15,
    fontFamily: 'Benton-SansBold',
    marginVertical: 5,
  },
  gradient: {
    borderRadius: 22,
    width: '100%',
    minHeight: 200,
    marginTop: 50,
    marginBottom: 20,
    padding: 20,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  settingLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Benton-Medium',
  },
  settingValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'BentonSansMedium',
  },
  createGameButton: {
    width: '100%',
    height: 64,
    backgroundColor: '#FEFEFF',
    borderRadius: 15,
    marginTop: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createGameButtonText: {
    color: '#15BE77',
    fontSize: 18,
    letterSpacing: 0.5,
    fontFamily: 'BentonSansMedium',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  disabledButtonText: {
    color: '#666666',
  },
})
