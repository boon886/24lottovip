export default defineNuxtRouteMiddleware(async (to, _from) => {
  const auth = useAuth()

  await callOnce(async () => {
    await Promise.all([auth.fetch()])
  })

  if (to.name === 'login' && auth.isLogin) return navigateTo('/')
  if (to.name !== 'login' && !auth.isLogin) return navigateTo('/login')

  if (auth.isLogin) {
    const lottoStore = useLottoStore()

    callOnce(() => {
      Promise.all([lottoStore.fetchCategories()])
    })
  }
})
