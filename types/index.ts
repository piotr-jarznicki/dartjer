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
}

export interface Player {
  id: string
  nickname: string
}

export interface Invitation {
  id: string
  creatorId: string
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
  invitation: 'not-seen' | 'seen'
  finishedAt: number | null
  winner?: Player
}

export type GameInvitation = Game | null
