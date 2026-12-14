export type EmailTheme = 'light' | 'dark'

export type PercentimateStep = 'estimate' | 'survey' | 'result'

export interface CuratedQuestion {
  id: string
  question: string
  actualPercent: number
  sourceLabel: string
}

export interface SurveyPromptDefinition {
  surveyId: string
  surveyQuestion: string
  estimationQuestion: string
}

export interface SurveyTally {
  surveyId: string
  surveyQuestion: string
  estimationQuestion: string
  yesCount: number
  noCount: number
  totalResponses: number
  voters: Record<string, 'yes' | 'no'>
  graduatedAt?: string
  scheduledForPuzzleId?: string
  lockedActualPercent?: number
  updatedAt: string
}

export interface DailyAssignment {
  id: string
  date: string
  questionType: 'curated' | 'crowdsourced'
  questionId: string
  question: string
  actualPercent: number
  sourceLabel: string
  sampleSize?: number
  assignedAt: string
}

export interface LeaderboardEntry {
  email: string
  displayEmail: string
  score: number
  offBy?: number
  guess?: number
  guessCount?: number
  hintsUsed?: number
  wonAt: string
}

export interface LeaderboardRowView {
  rank: number
  displayName: string
  score: string
  scoreNum: number
  isCurrentPlayer: boolean
  hasStreak: boolean
  streak?: number
  streakBadge?: string
}

export interface LeaderboardTabData {
  title: string
  players: LeaderboardRowView[]
  totalPlayers: number
  isEmpty: boolean
  emptyMessage: string
  isPublicDomain?: boolean
  soloNudgeText?: string
}

export type EmailFrequency = 'daily' | 'weekdays'

export interface SubscriberEntry {
  email: string
  domain: string
  subscribedAt: string
  status: 'active' | 'unsubscribed'
  emailFrequency?: EmailFrequency
  pausedUntil?: string | null
  inactivityConfirmedAt?: string | null
  inactivityWarningSentForPuzzle?: string | null
}

export type LeaderboardType = 'general' | 'domain' | 'custom'

export interface UserSettings {
  email: string
  domain: string
  showOnLeaderboard: boolean
  hideEmailOnLeaderboard?: boolean
  daysPlayed?: number
  playedDates?: string[]
  playedPuzzles?: string[]
  submittedPuzzles?: string[]
  openedDates?: string[]
  openedPuzzles?: string[]
  theme?: EmailTheme
  colorCombo?: string
  primaryColor?: string
  secondaryColor?: string
  leaderboardType?: LeaderboardType
  customLeaderboardId?: string
}

export interface PercentimateGameState {
  puzzleId: string
  date: string
  step: PercentimateStep
  guess: number | null
  actualPercent: number | null
  offBy: number | null
  score: number
  hasWon: boolean
  surveyId: string
  surveyQuestion: string
  surveyAnswer: 'yes' | 'no' | null
  shareText: string
  completedAt?: string
  version: number
  updatedAt: string
}

export type GameState = PercentimateGameState

export type Bindings = {
  DB?: D1Database
  GAME_STATE_KV?: KVNamespace
  AUTH_SECRET?: string
  MAILGUN_API_KEY?: string
  MAILGUN_DOMAIN?: string
  SENDER_EMAIL?: string
  PUBLIC_HTTPS_URL?: string
  ADMIN_SECRET?: string
  TEST_EMAILS?: string
  TEST_EMAIL?: string
  ENVIRONMENT?: string
  ASSETS?: any
  SEND_CRON?: string
}

export type StorageBackend =
  | D1Database
  | KVNamespace
  | Bindings
  | { DB?: D1Database; GAME_STATE_KV?: KVNamespace; db?: D1Database; kv?: KVNamespace }
  | undefined


export interface DailyEmailDispatchResult {
  total: number
  sent: number
  failed: number
  recipients: string[]
  errors: Record<string, string>
  puzzleDate?: string
  puzzleId?: string
  unsubscribedDueToInactivity?: string[]
  warnedDueToInactivity?: string[]
  skippedDueToSchedule?: string[]
}

