
export const useBillService = defineStore('billService', {
  state() {
    return {
      list: [],
      loading: false,
    }
  },

  actions: {
    async fetch() {
      this.loading = true
      try {
        const { data } = await axios.get('/api/assistant/list')

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) { /** empty */ }
      this.loading = false
    },
  },
})


if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useBillService, import.meta.hot))
}
