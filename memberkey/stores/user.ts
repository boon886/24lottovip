import { defineStore } from 'pinia'

interface User {
  id: string
  username: string
  email: string
  phone?: string
  balance: number
  role: string
  createdAt: string
}

interface LoginForm {
  username: string
  password: string
}



interface ApiResponse {
  success: boolean
  message?: string
  data?: {
    user: User
    token: string
  }
}

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null as User | null,
    token: null as string | null,
    isLoading: false,
    isInitialized: false
  }),

  getters: {
    isLoggedIn: (state) => !!state.token && !!state.user,
    userBalance: (state) => state.user?.balance || 0
  },

  actions: {
    // Initialize user state from localStorage
    initializeAuth() {
      if (process.client && !this.isInitialized) { // Only run on client side and once
        const token = localStorage.getItem('token')
        const user = localStorage.getItem('user')
        
        if (token && user) {
          try {
            this.token = token
            this.user = JSON.parse(user)
          } catch (error) {
            // If parsing fails, clear localStorage
            localStorage.removeItem('token')
            localStorage.removeItem('user')
          }
        }
        
        this.isInitialized = true
      }
    },

    async login(credentials: LoginForm) {
      this.isLoading = true
      try {
        // Call real API for authentication
        const config = useRuntimeConfig()
        const response = await $fetch<ApiResponse>('/api/auth/login', {
          baseURL: config.public.apiBase,
          method: 'POST',
          body: credentials
        })
        
        if (response.success && response.data) {
          this.token = response.data.token
          this.user = response.data.user
          
          // Save to localStorage
          if (process.client) {
            localStorage.setItem('token', response.data.token)
            localStorage.setItem('user', JSON.stringify(response.data.user))
          }
          
          return { success: true }
        } else {
          return { 
            success: false, 
            message: response.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' 
          }
        }
        
      } catch (error: any) {
        console.error('Login error:', error)
        let errorMessage = 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
        
        if (error?.data?.message) {
          errorMessage = error.data.message
        } else if (error?.message) {
          errorMessage = error.message
        }
        
        return { 
          success: false, 
          message: errorMessage
        }
      } finally {
        this.isLoading = false
      }
    },



    async logout() {
      this.user = null
      this.token = null
      this.isInitialized = false
      
      // Clear localStorage
      if (process.client) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    },

    async fetchProfile() {
      try {
        if (!this.token) {
          return
        }
        
        const config = useRuntimeConfig()
        const response = await $fetch<ApiResponse>('/api/auth/profile', {
          baseURL: config.public.apiBase,
          headers: {
            Authorization: `Bearer ${this.token}`
          }
        })
        
        if (response.success && response.data) {
          this.user = response.data.user
          
          if (process.client) {
            localStorage.setItem('user', JSON.stringify(response.data.user))
          }
        }
      } catch (error) {
        console.error('Profile fetch error:', error)
        // If token is invalid, logout
        this.logout()
      }
    },

    async updateBalance(newBalance: number) {
      if (this.user) {
        this.user.balance = newBalance
        if (process.client) {
          localStorage.setItem('user', JSON.stringify(this.user))
        }
      }
    }
  }
})
