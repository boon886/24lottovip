// @ts-expect-error - Pinia types are injected at runtime by Nuxt
import { defineStore } from 'pinia'

interface User {
  id: string
  username: string
  email: string
  phone?: string
  balance: number
  remainCredit?: number  // เพิ่ม remainCredit จาก API
  totalCredit?: number
  usedCredit?: number
  role?: string
  createdAt?: string
  name?: string
}

interface LoginForm {
  username: string
  password: string
}

interface ApiResponse {
  success: boolean
  message?: string
  data?: {
    user?: User
    token?: string
  }
  user?: User  // รองรับกรณีที่ user อยู่ใน response โดยตรง
  token?: string  // รองรับกรณีที่ token อยู่ใน response โดยตรง
}

interface UserState {
  user: User | null
  token: string | null
  isLoading: boolean
  isInitialized: boolean
}

// Store type definition for better TypeScript support
type StoreInstance = {
  user: User | null
  token: string | null
  isLoading: boolean
  isInitialized: boolean
  isLoggedIn: boolean
  userBalance: number
  isTokenExpired: boolean
  isTokenValid: boolean
  initializeAuth(): void
  login(credentials: LoginForm): Promise<{ success: boolean; message?: string }>
  logout(): Promise<void>
  fetchProfile(): Promise<void>
  updateBalance(newBalance: number): Promise<void>
  refreshBalance(): Promise<void>
  checkTokenBeforeApi(): boolean
  handleUnauthorized(): void
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    user: null,
    token: null,
    isLoading: false,
    isInitialized: false
  }),

  getters: {
    isLoggedIn: (state: UserState): boolean => !!state.token && !!state.user,
    userBalance: (state: UserState): number => state.user?.balance || 0,
    
    /**
     * ตรวจสอบว่า token หมดอายุหรือไม่
     * @returns true ถ้า token หมดอายุหรือไม่มี token
     */
    isTokenExpired(this: { token: string | null }): boolean {
      const token = this.token
      if (!token) return true
      
      try {
        // Decode JWT token (without verification)
        const parts = token.split('.')
        if (parts.length !== 3) return true
        
        const payload = JSON.parse(atob(parts[1]))
        if (!payload.exp) return false // ถ้าไม่มี exp ให้ถือว่ายังไม่หมดอายุ
        
        // ตรวจสอบว่าหมดอายุหรือไม่ (เพิ่ม buffer 5 นาที)
        const currentTime = Math.floor(Date.now() / 1000)
        const expirationTime = payload.exp
        const bufferTime = 5 * 60 // 5 นาที
        
        return currentTime >= (expirationTime - bufferTime)
      } catch (error) {
        console.error('Error checking token expiration:', error)
        return true // ถ้า decode ไม่ได้ให้ถือว่าหมดอายุ
      }
    },
    
    /**
     * ตรวจสอบว่า token ยังใช้งานได้หรือไม่
     * @returns true ถ้า token ยังใช้งานได้
     */
    isTokenValid(this: { token: string | null; isTokenExpired: boolean }): boolean {
      return !!this.token && !this.isTokenExpired
    }
  },

  actions: {
    // Initialize user state from localStorage
    initializeAuth(this: StoreInstance) {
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

    async login(this: StoreInstance, credentials: LoginForm) {
      this.isLoading = true
      try {
        // Call real API for authentication
        const config = useRuntimeConfig()
        const response = await $fetch<ApiResponse>('/api/auth/login', {
          baseURL: config.public.apiBase,
          method: 'POST',
          body: credentials
        })
        
        if (response.success) {
          // รองรับทั้ง response.data และ response โดยตรง
          const responseData = response.data || response
          const userData = (responseData.user || response.user || responseData) as any
          const token = (responseData.token || response.token) as string | undefined
          
          if (!userData) {
            return { 
              success: false, 
              message: 'ไม่พบข้อมูลผู้ใช้' 
            }
          }
          
          // ⚠️ สำคัญ: Login API ส่ง remainCredit แต่ไม่ส่ง balance
          // ต้อง map remainCredit เป็น balance
          const mappedUser: User = {
            id: userData.id || userData._id || '',
            username: userData.username || '',
            email: userData.email || '',
            phone: userData.phone,
            balance: userData.balance ?? userData.remainCredit ?? 0,
            remainCredit: userData.remainCredit,
            totalCredit: userData.totalCredit,
            usedCredit: userData.usedCredit,
            role: userData.role,
            createdAt: userData.createdAt,
            name: userData.name
          }
          
          this.token = token || null
          this.user = mappedUser
          
          console.log('💾 [userStore.login] Mapped user data:', {
            original: userData,
            mapped: mappedUser,
            balance: mappedUser.balance,
            remainCredit: userData.remainCredit,
            tokenLength: token?.length
          })
          
          // Save to localStorage
          if (process.client && token) {
            localStorage.setItem('token', token)
            localStorage.setItem('user', JSON.stringify(mappedUser))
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

    async logout(this: StoreInstance) {
      this.user = null
      this.token = null
      this.isInitialized = false
      
      // Clear localStorage
      if (process.client) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    },

    async fetchProfile(this: StoreInstance) {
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
        
        if (response.success) {
          const responseData = response.data || response
          const userData = (responseData.user || response.user) as any
          
          if (userData) {
            // Map remainCredit เป็น balance ถ้าไม่มี balance
            const mappedUser: User = {
              id: userData.id || userData._id || '',
              username: userData.username || '',
              email: userData.email || '',
              phone: userData.phone,
              balance: userData.balance ?? userData.remainCredit ?? 0,
              remainCredit: userData.remainCredit,
              totalCredit: userData.totalCredit,
              usedCredit: userData.usedCredit,
              role: userData.role,
              createdAt: userData.createdAt,
              name: userData.name
            }
            
            this.user = mappedUser
            
            if (process.client) {
              localStorage.setItem('user', JSON.stringify(mappedUser))
            }
          }
        }
      } catch (error) {
        console.error('Profile fetch error:', error)
        // If token is invalid, logout
        this.logout()
      }
    },

    async updateBalance(this: StoreInstance, newBalance: number) {
      if (this.user) {
        this.user.balance = newBalance
        if (process.client) {
          localStorage.setItem('user', JSON.stringify(this.user))
        }
      }
    },

    /**
     * Refresh balance จาก API
     * ดึงยอดเงินล่าสุดจาก backend
     */
    async refreshBalance(this: StoreInstance) {
      try {
        // ใช้ user.id หรือ user._id (ถ้ามี)
        const userId = this.user?.id || (this.user as any)?._id || null
        if (!userId) {
          console.warn('⚠️ [refreshBalance] Cannot refresh balance: No user ID')
          console.log('📋 [refreshBalance] User object:', this.user)
          return
        }

        console.log('🔄 [refreshBalance] Fetching balance for userId:', userId)

        const { betService } = await import('~/services/bet')
        const response = await betService.getBalance(userId)

        console.log('📊 [refreshBalance] Full API Response:', JSON.stringify(response, null, 2))

        // API response structure: { success: true, data: { balance: number, remainCredit: number, ... } }
        let newBalance: number | undefined

        if (response?.success && response?.data) {
          // ใช้ remainCredit เป็นหลัก (ตาม API spec)
          if (response.data.remainCredit !== undefined) {
            newBalance = response.data.remainCredit
          } else if (response.data.balance !== undefined) {
            newBalance = response.data.balance
          }
        } else if (response?.data?.balance !== undefined) {
          newBalance = response.data.balance
        } else if (response?.data?.remainCredit !== undefined) {
          newBalance = response.data.remainCredit
        } else if (response?.balance !== undefined) {
          newBalance = response.balance
        } else if (response?.remainCredit !== undefined) {
          newBalance = response.remainCredit
        }

        if (newBalance !== undefined) {
          console.log(`💰 [refreshBalance] Current balance: ${this.user?.balance}, New balance: ${newBalance}`)
          await this.updateBalance(newBalance)
          console.log('✅ [refreshBalance] Balance updated successfully to:', newBalance)
        } else {
          console.warn('⚠️ [refreshBalance] No balance found in response structure:', response)
        }
      } catch (error) {
        console.error('❌ [refreshBalance] Error refreshing balance:', error)
      }
    },

    /**
     * ตรวจสอบ token และ session ก่อนเรียก API
     * @returns true ถ้า token ยังใช้งานได้, false ถ้าหมดอายุหรือไม่มี
     */
    checkTokenBeforeApi(this: StoreInstance): boolean {
      // ตรวจสอบ token จาก state
      if (!this.token && process.client) {
        // ลองดึงจาก localStorage
        const token = localStorage.getItem('token')
        if (token) {
          this.token = token
        }
      }

      if (!this.token) {
        console.warn('⚠️ No token found')
        return false
      }

      // ตรวจสอบว่าหมดอายุหรือไม่
      if (this.isTokenExpired) {
        console.warn('⚠️ Token has expired, logging out...')
        this.logout()
        return false
      }

      return true
    },

    /**
     * จัดการเมื่อเกิด 401 Unauthorized
     * ล้าง session และ token แล้ว logout
     */
    handleUnauthorized(this: StoreInstance) {
      console.warn('🚪 Unauthorized (401) - Session expired, logging out...')
      this.logout()
      
      // ถ้าอยู่ใน client side ให้ redirect ไปหน้า login
      if (process.client) {
        // ใช้ navigateTo จาก Nuxt
        navigateTo('/login')
      }
    }
  }
})
