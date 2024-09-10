export interface Notification {
  gameInterrupted: {
    isGameEnd: boolean
    message: string
  }
}

export interface User {
  nickname: string
  id: string
  notifications: Notification[]
  profilePhoto: string
  gamesPlayed: number
  gamesWon: number
  userStatus: {
    gameId: string | null
    hasNewInvitation: boolean
    currentGameId: string | null
  }
  achievements: Achievement[]
  achievementsNotifications: AchievementNotification[]
}

export interface Player {
  id: string
  nickname: string
}

export interface Invitation {
  id: string
  creatorId: string
}

export interface ThrowData {
  score: number
  timestamp: number
  finalThrow?: boolean
  actualThrows?: number
}

export interface Game {
  players: Player[]
  startingScore: number
  gameLength: number
  legStarter: number
  currentPlayer?: number
  scores: number[]
  legs: number[]
  throws: number[]
  totalScores: number[]
  averages: number[]
  throwsHistory: number[][]
  scoresHistory: number[][]
  checkouts: number[][]
  finished?: boolean
  gameJustEnded?: boolean
  notification?: Notification
  started: boolean
  creatorId: string
  id: string
  createdAt: number | null | object
  finishedAt: number | null
  winner?: Player
  throwHistory: {
    [playerId: string]: {
      [leg: string]: ThrowData[]
    }
  }
  screenType: 'singleScreen' | 'doubleScreen'
}

export type GameInvitation = Game | null

export interface Achievement {
  description: string
  id: string
  title: string
  requirement: {
    type: string
    value: number
    average?: number
    legs?: number
    count?: number
    checkout?: number
    score?: number
  }
}

export interface AchievementNotification {
  achievementId: string
  date: string
  read: boolean
  achievement: Achievement
}
