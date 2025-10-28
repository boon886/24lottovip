
export interface IAssistant extends IUser {
  assistantPermission: IAssistantPermission
}

export const useAssistantStore = defineStore('assistant', {
  state() {
    return {
      assistants: [] as IAssistant[],
      loading: false,
    }
  },

  actions: {
    async fetchAssistants() {
      this.loading = true
      try {
        const { data } = await axios.get('/api/assistant/list')
        this.assistants = data

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) { /** empty */ }
      this.loading = false
    },
    updateAssistant(assistant: IAssistant) {
      const index = this.assistants.findIndex(user => user.id === assistant.id)

      if (index === -1) {
        this.assistants.push(assistant)
      } else {
        this.assistants[index] = assistant
      }
    },
    async create() {
      try {
        const { data } = await axios.post('/api/assistant/create')
        this.assistants.push(data.data)

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) { /** empty */ }
    },
    async updateName(userId: string, name: string) {
      try {
        const { data } = await axios.post(`/api/assistant/${userId}/name`, {
          name
        })
        this.updateAssistant(data.data)

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) { /** empty */ }
    },
    async updatePermission(userId: string, permissions: IAssistantPermission) {
      try {
        const { data } = await axios.post(`/api/assistant/${userId}/permission`, permissions)
        this.updateAssistant(data.data)

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) { /** empty */ }
    }
  },
})


if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAssistantStore, import.meta.hot))
}
