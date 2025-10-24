
export type IRiskLimitLotto = {
  lottoId: string
  rates: Partial<Record<IRateName, number>>
}

export interface IRiskLimitNumberDetail {
  number: string
  limit: number
}

export type IRiskLimitNumber = {
  lottoId: string
  rates: Partial<Record<IRateName, IRiskLimitNumberDetail[]>>
}

export const useLimitStore = defineStore('limit', {
  state(): {
    listLotto: IRiskLimitLotto[]
    listNumber: null | IRiskLimitNumber
    loading: boolean
  } {
    return {
      listLotto: [],
      listNumber: null,
      loading: false,
    }
  },

  actions: {
    async fetchLotto() {
      this.loading = true
      try {
        const { data } = await axios.get('/api/limit/lotto')
        this.listLotto = data
      } catch (err) { /** empty */ }
      this.loading = false
    },

    async fetchNumber(lottoId: string, lottoPeriodId: string) {
      this.loading = true
      try {
        const { data } = await axios.get('/api/limit/number', {
          params: { lotto: lottoId, period: lottoPeriodId },
        })
        this.listNumber = data
      } catch (err) { /** empty */ }
      this.loading = false
    },

    async saveLotto(limits: IRiskLimitLotto[]) {
      this.loading = true
      try {
        const { data } = await axios.post('/api/limit/lotto', limits)
        this.listLotto = data
      } catch (err) { /** empty */ }
      this.loading = false
    },

    async updateNumber(data: IRiskLimitNumber) {
      this.listNumber = data
    }
  },
})


if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useLimitStore, import.meta.hot))
}
