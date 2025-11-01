import { AxiosError } from "axios"

export enum UserStatus {
  NORMAL = 'normal',
  SUSPEND_BET = 'suspend_bet',
  SUSPEND_LOGIN = 'suspend_login',
}

export enum UserType {
  ADMIN = 'admin',
  ASSIT = 'assitant',
  AGENT = 'agent',
  MEMBER = 'member',
}

interface AssistantPermissionDetail {
  view: boolean
  edit: boolean
}

export interface IAssistantPermission {
  bet: AssistantPermissionDetail
  user: AssistantPermissionDetail
  winlose: AssistantPermissionDetail
  finance: AssistantPermissionDetail
}

export interface IShareRate {
  id: string
  parentRate?: string
  lottoId: string
  enabled: boolean
  receive_rate: number
  keep_rate: number
  downline_rate: number
}

export interface IEnableLotto {
  id: string
  lottoId: string
  enabled: boolean
}

export interface IUser {
  id: string
  username: string
  name: string
  phoneNumber: string
  status: UserStatus
  usedCredit: number
  remainCredit: number
  totalCredit: number
  type: UserType
  role?: IRole
  payRates: IUserPayRate[]
  minMaxRates: IMinMaxRate[]
  shareRates: IShareRate[]
  enableLottos: IEnableLotto[]
  assistantPermission?: IAssistantPermission
  createdAt: Date
  updatedAt: Date
  lastLogin: Date
}

export const useAuth = defineStore('user', {
  state() {
    return {
      user: null as IUser | null
    }
  },

  getters: {
    isLogin: state => !!state.user,
    isAdmin: state => state.user?.role?.type === RoleType.ADMIN,
    isAgent: state => state.user?.role?.type === RoleType.AGENT,
    isMember: state => state.user?.role?.type === RoleType.MEMBER,
  },

  actions: {
    async fetch() {
      const router = useRouter()

      try {
        const { data } = await axios.get('/api/user/fetch')
        this.user = data
      } catch (err) {
        if (err instanceof AxiosError) {
          if (err.response?.status === 403) {
            this.user = null
            router.replace({
              name: 'login',
            })
          }
        }
      }
    },
    async update(user: IUser) {
      this.user = user
    },
    async login(username: string, password: string, captcha: string) {
      const { data } = await axios.post('/api/user/login', {
        username,
        password,
        captcha,
      })

      if (data.user)
        this.user = data.user as IUser

      return data
    },
    async logout() {
      const router = useRouter()

      try {
        await axios.post('/api/user/logout')
        this.user = null

      } catch (_) { /* empty */ }

      router.push('/login')
    }
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuth, import.meta.hot))
}
