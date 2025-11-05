export default defineNuxtPlugin(() => {
  const userStore = useUserStore()
  const router = useRouter()
  
  // Initialize auth state when the app starts
  userStore.initializeAuth()
  
  // Set up navigation guard to handle initial routing
  router.beforeEach((to, from, next) => {    // If going to root and logged in, redirect to main
    if (to.path === '/' && userStore.isLoggedIn) {
      next('/main')
      return
    }

    // If going to dashboard and not logged in, redirect to home (login)
    if (to.path === '/dashboard' && !userStore.isLoggedIn) {
      next('/')
      return
    }
    
    next()
  })
})
