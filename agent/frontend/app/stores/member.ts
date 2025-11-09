
export interface IMember extends IUser {
  payRates: IUserPayRate[]
  shareRates: IShareRate[]
  minMaxRates: IMinMaxRate[]
}

export const useMemberStore = defineStore('member', {
  state() {
    return {
      members: [] as IMember[],
      isLoadMember: false,
    }
  },

  getters: {
    getMember: state => (memberId: string) => state.members.find(member => member.id === memberId),
  },

  actions: {
    async fetchMembers() {
      console.log('🔄 [MemberStore] Fetching members from /api/member/sub...')
      try {
        const { data } = await axios.get('/api/member/sub')
        console.log('✅ [MemberStore] Members fetched successfully:', data?.length || 0, 'members')
        console.log('📊 [MemberStore] Members data:', data)

        this.members = data
        this.isLoadMember = true
      } catch (err) {
        console.error('❌ [MemberStore] Error fetching members:', err)
        console.error('❌ [MemberStore] Error details:', err instanceof Error ? err.message : err)
      }
      return this.members
    },
    updateMember(member: IMember) {
      const index = this.members.findIndex(_member => _member.id === member.id)

      if (index === -1)
        this.members.push(member)
      else
        this.members[index] = member
    },
    updateMembers(users: IUser[]) {
      users
        .filter((user) => user.type === UserType.MEMBER)
        .forEach((agent) => this.updateMember(agent as IMember))
    },
    updateMemberShareRate(userId: string, rateId: string, shareRate: IShareRate) {
      const member = this.members.find(u => u.id === userId)
      if (!member) return

      const index = member.shareRates.findIndex(rate => rate.id === rateId)
      if (index === -1) {
        member.shareRates.push(shareRate)
      } else {
        Object.assign(member.shareRates[index], shareRate)
      }
    },
    async saveMemberShareRate(userId: string) {
      const member = this.members.find(u => u.id === userId)
      if (!member) return

      try {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { data } = await axios.post(`/api/member/${userId}/sharerate`, member.shareRates)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) {
        /** empty */
      }
    },
    updateMemberMinMaxRate(userId: string, rate: IMinMaxRate) {
      const member = this.members.find(u => u.id === userId)
      if (!member) return

      const index = member.minMaxRates.findIndex(r => r.id === rate.id || r.lottoId === rate.lottoId)
      if (index === -1) {
        member.minMaxRates.push(rate)
      } else {
        Object.assign(member.minMaxRates[index], rate)
      }
    },
    async saveMemberMinMaxRate(userId: string) {
      const index = this.members.findIndex(u => u.id === userId)
      if (!index) return

      try {
        const { data } = await axios.post(`/api/member/${userId}/minmaxrate`, this.members[index].minMaxRates)
        this.members[index] = data.data

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) {
        /** empty */
      }
    },
  },
})


if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useMemberStore, import.meta.hot))
}
