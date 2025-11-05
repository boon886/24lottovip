export default defineNuxtRouteMiddleware((to, from) => {
  const userStore = useUserStore()
  
  // Always initialize auth state on client side first
  if (process.client) {
    userStore.initializeAuth()
    
    // If user is already logged in, redirect to dashboard
    if (userStore.isLoggedIn) {
      console.log('User is logged in, redirecting to main')
      return navigateTo('/main')
    }
  }
})
