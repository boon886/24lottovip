export enum LottoPeriodStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  CLOSED = 'closed'
}

export interface ILottoPeriod {
  id: string
  lottoId: string
  name: {
    th: string
    en: string
  }
  round: number
  status: LottoPeriodStatus,
  openAt: Date
  closeAt: Date
  result?: Record<string, string>
}

export interface ILottoPeriodWithBetAmount extends ILottoPeriod {
  betDiscount: number
  betRefund: number
  betKeep: number
  betTotal: number
}

export interface ILottoCategory {
  id: string
  code: string
  name: {
    th: string
    en: string
  }
  items: ILotto[]
  sortOrder: number
  enabled: boolean
  createdAt: Date
  createdBy: string
  updatedAt: Date
  updatedBy: string
}

export interface ILotto {
  id: string
  code: string
  name: {
    th: string
    en: string
  }

  /** @deprecated */
  timeclose: string
  /** @deprecated */
  interval: string

  openTime: string
  openInterval: string
  closeTime: string
  closeInterval: string
  sortOrder: number
  enabled: boolean
  createdAt: Date
  createdBy: string
  updatedAt: Date
  updatedBy: string
}

export interface ILottoWithGroup extends ILotto {
  group: Omit<ILottoCategory, 'items'>
}

export enum ERateName {
  '4บน' = '4บน',
  '4ล่าง' = '4ล่าง',
  '4โต้ด' = '4โต้ด',
  '3บน' = '3บน',
  '3ล่าง' = '3ล่าง',
  '3โต้ด' = '3โต้ด',
  '2บน' = '2บน',
  '2ล่าง' = '2ล่าง',
  '2โต้ด' = '2โต้ด',
  'วิ่งบน' = 'วิ่งบน',
  'วิ่งล่าง' = 'วิ่งล่าง',
}

export type IRateName = keyof typeof ERateName

export type IPayRate = {
  id: string
  name: {
    th: string
    en: string
  }
  default: boolean
  enabled: boolean
  lottos: IUserPayRateLotto[]
}

export type IPayRateLotto = {
  lottoId: string
  enabled: boolean
  rate: Partial<Record<IRateName, number>>
  commission: Partial<Record<IRateName, number>>
}

export type IUserPayRateLotto = IPayRateLotto & {
  rateId: string
}

export type IUserPayRate = IPayRate & {
  rateId: string
  lottos: IUserPayRateLotto[]
}

export const enableRateNames: IRateName[] = [
  ERateName['3บน'],
  ERateName['3ล่าง'],
  ERateName['3โต้ด'],
  ERateName['2บน'],
  ERateName['2ล่าง'],
  ERateName['วิ่งบน'],
  ERateName['วิ่งล่าง'],
]

export const RateSpecialConfig: Record<IRateName, { digits: number, shuffle?: boolean, links?: IRateName[], maxNumbers: number }> = {
  [ERateName['4บน']]: {
    digits: 4,
    shuffle: true,
    links: [ERateName['4ล่าง'], ERateName['4โต้ด']],
    maxNumbers: 10000,
  },
  [ERateName['4ล่าง']]: {
    digits: 4,
    shuffle: true,
    maxNumbers: 10000,
  },
  [ERateName['4โต้ด']]: {
    digits: 4,
    maxNumbers: 210,
  },
  [ERateName['3บน']]: {
    digits: 3,
    shuffle: true,
    links: [ERateName['3ล่าง'], ERateName['3โต้ด']],
    maxNumbers: 1000,
  },
  [ERateName['3ล่าง']]: {
    digits: 3,
    shuffle: true,
    maxNumbers: 1000,
  },
  [ERateName['3โต้ด']]: {
    digits: 3,
    maxNumbers: 220,
  },
  [ERateName['2บน']]: {
    digits: 2,
    shuffle: true,
    links: [ERateName['2ล่าง']],
    maxNumbers: 100,
  },
  [ERateName['2ล่าง']]: {
    digits: 2,
    shuffle: true,
    links: [ERateName['2บน']],
    maxNumbers: 100,
  },
  [ERateName['2โต้ด']]: {
    digits: 2,
    maxNumbers: 45,
  },
  [ERateName['วิ่งบน']]: {
    digits: 1,
    maxNumbers: 10,
  },
  [ERateName['วิ่งล่าง']]: {
    digits: 1,
    maxNumbers: 10,
  },
}

export function RateNameObject<T>(defaultValue: T): Record<IRateName, T> {
  return enableRateNames.reduce((p, c) => (p[c] = defaultValue, p), {} as Record<IRateName, T>)
}

export const useLottoStore = defineStore('lotto', {
  state() {
    return {
      categories: [] as ILottoCategory[],
      payRateDefault: [] as IPayRate[],
      loadingCategory: false,
      loadingPayRateDefault: false,
      loadedPayRateDefault: false,
      __debounceFetchCategories: null as null | Promise<void>,
      __debounceFetchPayRates: null as null | Promise<void>,
    }
  },

  getters: {
    lottos: state => state.categories.reduce((prev, current) => { prev.push(...current.items.map(i => ({ ...i, group: current }))); return prev }, [] as ILottoWithGroup[])
  },

  actions: {
    replaceCategories(categories: ILottoCategory[]) {
      this.categories = categories
    },

    fetchCategories() {
      if (this.__debounceFetchCategories) return this.__debounceFetchCategories

      const task = this._fetchCategories()

      this.__debounceFetchCategories = task
      setTimeout(() => {
        this.__debounceFetchCategories = null
      }, 500)

      return task
    },

    async _fetchCategories() {
      this.loadingCategory = true

      try {
        const { data } = await axios.get('/api/lotto/category/list')

        this.categories = data
      } catch (err) { /** empty */ }

      this.loadingCategory = false
    },

    fetchPayRates() {
      if (this.__debounceFetchPayRates) return this.__debounceFetchPayRates

      const task = this._fetchPayRates()

      this.__debounceFetchPayRates = task
      setTimeout(() => {
        this.__debounceFetchPayRates = null
      }, 500)

      return task
    },

    async _fetchPayRates() {
      this.loadingPayRateDefault = true
      console.log('🔄 [LottoStore] Fetching pay rates from /api/payrate/default...')

      try {
        const { data } = await axios.get('/api/payrate/default')
        console.log('✅ [LottoStore] Pay rates fetched successfully:', data?.length || 0, 'rates')
        console.log('📊 [LottoStore] Pay rates data:', data)

        this.payRateDefault = data
        this.loadedPayRateDefault = true
      } catch (err) {
        console.error('❌ [LottoStore] Error fetching pay rates:', err)
        console.error('❌ [LottoStore] Error details:', err instanceof Error ? err.message : err)
      }

      this.loadingPayRateDefault = false
      console.log('🏁 [LottoStore] Fetch pay rates completed')
    }
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAgentStore, import.meta.hot))
}
