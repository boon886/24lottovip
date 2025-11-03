/**
 * Shared Login Composable for Frontend Member
 * ใช้ร่วมกันทั้ง 3 frontend: admin, agent, member
 */

export const useLogin = (options = {}) => {
  const {
    userType = 'member',
    redirectTo = '/main',
    successMessage = 'เข้าสู่ระบบสำเร็จ'
  } = options

  // Reactive states
  const loginForm = reactive({
    username: '',
    password: '',
    remember: false
  })

  const loading = ref(false)
  const error = ref('')

  // Auth service
  const authService = useAuthService()

  /**
   * Handle login submission
   */
  const handleLogin = async () => {
    loading.value = true
    error.value = ''

    try {
      // Validate form
      if (!loginForm.username || !loginForm.password) {
        throw new Error('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน')
      }

      console.log(`🔐 ${userType} login attempt:`, { username: loginForm.username })

      // Call login service
      const response = await authService.login({
        username: loginForm.username,
        password: loginForm.password
      }, userType)

      // Check response
      if (response.success) {
        // รองรับทั้ง response.data และ response โดยตรง
        const responseData = response.data || response
        const user = responseData.user || response.user || responseData
        const token = responseData.token || response.token

        // ⚠️ สำคัญ: Login API ส่ง remainCredit แต่ไม่ส่ง balance
        // ต้อง map remainCredit เป็น balance
        const mappedUser = {
          ...user,
          balance: user.balance ?? user.remainCredit ?? 0,
          id: user.id || user._id
        }

        console.log('✅ Login successful:', {
          user: mappedUser?.username,
          userType,
          balanceFromLogin: mappedUser?.balance,
          remainCreditFromLogin: user?.remainCredit,
          userId: mappedUser?.id || mappedUser?._id,
          originalUser: user
        })

        // Store authentication data in cookies
        authService.storeAuth(mappedUser, token)

        // Also update userStore for immediate state sync
        const userStore = useUserStore()
        userStore.user = mappedUser
        userStore.token = token

        // Store in localStorage as well (ใช้ mappedUser)
        if (process.client) {
          localStorage.setItem('token', token)
          localStorage.setItem('user', JSON.stringify(mappedUser))
          console.log('💾 [useLogin] Stored user to localStorage:', {
            balance: mappedUser.balance,
            remainCredit: user.remainCredit
          })
        }

        // ⚠️ ปัญหาสำคัญ: Login API อาจส่ง balance เก่า (12250)
        // ต้อง refresh balance จาก API หลังจาก login สำเร็จ
        console.log('🔄 [useLogin] Refreshing balance from API after login...')
        try {
          await userStore.refreshBalance()
          console.log('✅ [useLogin] Balance refreshed after login')
        } catch (error) {
          console.error('❌ [useLogin] Error refreshing balance after login:', error)
          // ไม่ throw error เพื่อไม่ให้ login fail
        }

        // Success feedback (optional)
        if (successMessage) {
          console.log('✅', successMessage)
        }

        console.log('🔄 Redirecting to:', redirectTo)

        // Redirect with a small delay to ensure state is updated
        await nextTick()
        await navigateTo(redirectTo)

      } else {
        throw new Error(response.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ')
      }

    } catch (err) {
      console.error('❌ Login error:', err)
      error.value = err.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด'
    } finally {
      loading.value = false
    }
  }

  /**
   * Check if already logged in and redirect
   */
  const checkExistingAuth = () => {
    if (authService.isAuthenticated()) {
      console.log('🔐 User already authenticated, redirecting...')
      navigateTo(redirectTo)
    }
  }

  /**
   * Clear form
   */
  const clearForm = () => {
    loginForm.username = ''
    loginForm.password = ''
    loginForm.remember = false
    error.value = ''
  }

  /**
   * Reset error
   */
  const clearError = () => {
    error.value = ''
  }

  return {
    // States
    loginForm,
    loading,
    error,

    // Methods
    handleLogin,
    checkExistingAuth,
    clearForm,
    clearError,

    // Auth service access
    authService
  }
}
