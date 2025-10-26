export default defineNuxtPlugin(() => {
  const userStore = useUserStore()
  
  // Initialize authentication state from localStorage
  userStore.initializeAuth()
})
