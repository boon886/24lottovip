export type LotteryType =
  | "all"
  | "thai"
  | "international"
  | "stock"
  | "yeekee"
  | "hanoi"
  | "hanoi-special"
  | "laos"
  | "malay"
  | "government"
  | "foreign"

export interface Lottery {
  id: number
  name: string
  payout: string
  type?: string
  drawTime?: string
  image?: string
  // API data properties
  category?: string
  status?: string
  openAt?: string
  closeAt?: string
  formattedCloseTime?: string
  timeRemaining?: {
    days: number
    hours: number
    minutes: number
    seconds: number
    totalMinutes: number
    isExpired: boolean
  } | null
  isLive?: boolean
  isClosed?: boolean
  closeTime?: Date
}

export type WinStatus = "pending" | "won" | "lost" | "cancelled"

export interface BetType {
  type: string
  numbers: string[]
  amount: number
}

export interface BetNumber {
  type: string
  number: string
  amount: number
  rate: number
  isWinning?: boolean
}

export interface LotteryTicket {
  id: string
  orderId: string
  lotteryName: string
  lotteryType?: string
  drawDate: string
  drawTime?: string
  numbers: string[] | BetNumber[]
  betTypes?: BetType[]
  betAmount: number
  potentialWinnings: number
  status: "pending" | "completed" | "open" | "closed"
  winStatus?: WinStatus
  betType?: string
  specialNote?: string
  createdAt?: string
  updatedAt?: string
  actualWinningNumbers?: { [key: string]: string[] }
}

export interface LotteryStatistics {
  winningHistory: {
    date: string
    numbers: string[]
    prize: number
  }[]
  popularNumbers: {
    number: string
    frequency: number
  }[]
  totalBets: number
  totalWinnings: number
}
