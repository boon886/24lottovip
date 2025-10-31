/**
 * Shared Auth Service for Frontend Member
 * ใช้สำหรับทั้ง 3 frontend: admin, agent, member
 */

export const useAuthService = () => {
  const config = useRuntimeConfig()
  
  // Get backend URL based on environment
  const getBackendUrl = () => {
    // In development, use localhost
    if (process.dev) {
      return 'http://localhost:4001'
    }
    // In production, use environment variable or default
    return config.public.apiBase || 'http://localhost:4001'
  }

  /**
   * Universal login function
   * @param {Object} credentials - { username, password }
   * @param {string} userType - 'admin' | 'agent' | 'member' 
   * @returns {Promise} Login response
   */
  const login = async (credentials, userType = 'member') => {
    try {
      console.log(`🔐 Attempting ${userType} login:`, { username: credentials.username })
      
      const response = await $fetch('/api/auth/login', {
        method: 'POST',
        baseURL: getBackendUrl(),
        body: {
          username: credentials.username,
          password: credentials.password,
          userType // Optional: help backend determine user type
        }
      })

      console.log('✅ Login response:', response)
      return response
      
    } catch (error) {
      console.error('❌ Login error:', error)
      
      // Standardize error messages
      if (error.status === 401) {
        throw new Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')
      } else if (error.status === 400) {
        throw new Error('กรุณากรอกข้อมูลให้ครบถ้วน')
      } else if (error.status === 404) {
        throw new Error('ไม่พบผู้ใช้ในระบบ')
      } else if (error.status >= 500) {
        throw new Error('เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง')
      } else if (!error.status) {
        throw new Error('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้')
      } else {
        throw new Error(error.data?.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด')
      }
    }
  }

  /**
   * Universal logout function
   */
  const logout = async () => {
    try {
      // Clear cookies
      const userCookie = useCookie('user')
      const tokenCookie = useCookie('token')
      
      userCookie.value = null
      tokenCookie.value = null
      
      // Clear localStorage
      if (process.client) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_user')
        localStorage.removeItem('agent_token')
        localStorage.removeItem('agent_user')
      }
      
      console.log('✅ Logout successful')
      
    } catch (error) {
      console.error('❌ Logout error:', error)
    }
  }

  /**
   * Check if user is authenticated
   */
  const isAuthenticated = () => {
    const tokenCookie = useCookie('token')
    const userCookie = useCookie('user')
    
    return !!(tokenCookie.value && userCookie.value)
  }

  /**
   * Get current user data
   */
  const getCurrentUser = () => {
    const userCookie = useCookie('user')
    return userCookie.value
  }

  /**
   * Get current token
   */
  const getToken = () => {
    const tokenCookie = useCookie('token')
    return tokenCookie.value
  }

  /**
   * Store authentication data
   */
  const storeAuth = (user, token) => {
    const userCookie = useCookie('user', {
      default: () => null,
      maxAge: 60 * 60 * 24, // 24 hours
    })
    const tokenCookie = useCookie('token', {
      default: () => null,
      maxAge: 60 * 60 * 24, // 24 hours
    })

    userCookie.value = user
    tokenCookie.value = token
    
    console.log('✅ Auth data stored:', { user: user?.username, tokenLength: token?.length })
  }

  return {
    login,
    logout,
    isAuthenticated,
    getCurrentUser,
    getToken,
    storeAuth
  }
}
