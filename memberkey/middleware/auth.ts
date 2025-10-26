export default defineNuxtRouteMiddleware((to, from) => {
  const userStore = useUserStore()
  
  // Always initialize auth state on client side first
  if (process.client) {
    userStore.initializeAuth()
    
    // For development/testing: Create mock user if no user exists
    // DISABLED - Use real authentication instead
    /*
    if (!userStore.isLoggedIn) {
      // Mock login for testing
      const mockUser = {
        id: 'test-user-1',
        username: 'testuser',
        email: 'test@example.com',
        phone: '0812345678',
        balance: 12250,
        role: 'member',
        createdAt: new Date().toISOString()
      }
      
      userStore.user = mockUser
      userStore.token = 'mock-token-for-testing'
      
      // Save to localStorage
      localStorage.setItem('token', 'mock-token-for-testing')
      localStorage.setItem('user', JSON.stringify(mockUser))
      
      console.log('Mock login created for testing')
    }
    */
    
    // Check authentication after initialization
    if (!userStore.isLoggedIn) {
      return navigateTo('/')
    }
  }
})
