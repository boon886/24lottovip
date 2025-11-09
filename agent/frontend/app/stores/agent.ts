export enum RoleStatus {
  NORMAL = 0,
  SUSPEND = 1
}

export enum RoleType {
  ADMIN = 'admin',
  AGENT = 'agent',
  MEMBER = 'member',
}

export interface IRole {
  id: string
  level: number
  parent: string | null
  name: {
    th: string
    en: string
  }
  type: RoleType
  status: RoleStatus
}

export enum TransactionConfigRule {
  FREEDOM = 1,
  DAYS_OF_WEEK = 2,
  EVERYDAY = 3
}

export interface ITransactionConfig {
  rule: TransactionConfigRule
  amountPerDay: number
  mon: boolean
  tue: boolean
  wed: boolean
  thu: boolean
  fri: boolean
  sat: boolean
  sun: boolean
}

export interface IMinMaxRate {
  id: string
  parentRate?: string
  lottoId: string
  enabled: boolean
  min: Partial<Record<IRateName, number>>
  max: Partial<Record<IRateName, number>>
}

export interface IAgent extends IUser {
  txConfig: ITransactionConfig
}

export function isRoleName(l: string): l is keyof IRole['name'] {
  return ['th', 'en'].includes(l)
}

export const useAgentStore = defineStore('agent', {
  state() {
    return {
      roles: [] as IRole[],
      agentSubLevels: [] as IRole[],
      agents: [] as IAgent[],
      isLoadAgents: false,
    }
  },

  getters: {
    getRole: state => (roleId: string) => state.roles.find(role => role.id === roleId),
    getAgent: state => (agentId: string) => state.agents.find(agent => agent.id === agentId),
  },

  actions: {
    async fetchRoles() {
      try {
        const { data } = await axios.get('/api/roles')

        this.agentSubLevels = data
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) { /** empty */ }
    },
    async fetchAvailableAgentSubLevel() {
      try {
        const { data } = await axios.get('/api/agent/sub-level')

        this.agentSubLevels = data
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) { /** empty */ }
    },
    async fetchAgents() {
      console.log('🔄 [AgentStore] Fetching agents from /api/agent/sub...')
      try {
        const { data } = await axios.get('/api/agent/sub')
        console.log('✅ [AgentStore] Agents fetched successfully:', data?.length || 0, 'agents')
        console.log('📊 [AgentStore] Agents data:', data)

        this.agents = data
        this.isLoadAgents = true
      } catch (err) {
        console.error('❌ [AgentStore] Error fetching agents:', err)
        console.error('❌ [AgentStore] Error details:', err instanceof Error ? err.message : err)
      }
      return this.agents
    },
    updateAgent(agent: IAgent) {
      const index = this.agents.findIndex(_agent => _agent.id === agent.id)

      if (index === -1)
        this.agents.push(agent)
      else
        this.agents[index] = agent
    },
    updateAgents(users: IUser[]) {
      users
        .filter((user) => user.type === UserType.AGENT)
        .forEach((agent) => this.updateAgent(agent as IAgent))
    },
    updateAgentShareRate(userId: string, rateId: string, shareRate: IShareRate) {
      const agent = this.agents.find(u => u.id === userId)
      if (!agent) return

      const index = agent.shareRates.findIndex(rate => rate.id === rateId)
      if (index === -1) {
        agent.shareRates.push(shareRate)
      } else {
        Object.assign(agent.shareRates[index], shareRate)
      }
    },
    async saveAgentShareRate(userId: string) {
      const agent = this.agents.find(u => u.id === userId)
      if (!agent) return

      try {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { data } = await axios.post(`/api/agent/${userId}/sharerate`, agent.shareRates)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) {
        /** empty */
      }
    },
    updateAgentMinMaxRate(userId: string, rate: IMinMaxRate) {
      const agent = this.agents.find(u => u.id === userId)
      if (!agent) return

      const index = agent.minMaxRates.findIndex(r => r.id === rate.id || r.lottoId === rate.lottoId)
      if (index === -1) {
        agent.minMaxRates.push(rate)
      } else {
        Object.assign(agent.minMaxRates[index], rate)
      }
    },
    async saveAgentMinMaxRate(userId: string) {
      const index = this.agents.findIndex(u => u.id === userId)
      if (index === -1) return

      try {
        const { data } = await axios.post(`/api/agent/${userId}/minmaxrate`, this.agents[index].minMaxRates)
        this.agents[index] = data.data

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) {
        /** empty */
      }
    },
  },
})


if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAgentStore, import.meta.hot))
}
