declare module '#app' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface NuxtApp {
  }
}

declare module 'nuxt/schema' {
  // interface RuntimeConfig {
  //   apiSecret: string
  // }
  interface PublicRuntimeConfig {
    API_BASE: string
  }
}

declare module 'vue' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface ComponentCustomProperties {
  }
}

// Global type declarations for Nuxt auto-imports
declare global {
  // Vue composables (auto-imported by Nuxt)
  const ref: typeof import('vue')['ref']
  const computed: typeof import('vue')['computed']
  const reactive: typeof import('vue')['reactive']
  const watch: typeof import('vue')['watch']
  const inject: typeof import('vue')['inject']
  const provide: typeof import('vue')['provide']
  const nextTick: typeof import('vue')['nextTick']
  const onMounted: typeof import('vue')['onMounted']
  const onUnmounted: typeof import('vue')['onUnmounted']
  
  // Nuxt composables (auto-imported)
  const useRoute: typeof import('#app')['useRoute']
  const useRouter: typeof import('#app')['useRouter']
  const useI18n: typeof import('#app')['useI18n']
  const useHead: typeof import('#app')['useHead']
  const useTemplateRef: typeof import('#app')['useTemplateRef']
  
  // Pinia stores (auto-imported)
  const useLottoStore: typeof import('~/stores/lotto')['useLottoStore']
  const useMemberStore: typeof import('~/stores/member')['useMemberStore']
  const useAgentStore: typeof import('~/stores/agent')['useAgentStore']
  const useAuth: typeof import('~/stores/auth')['useAuth']
  
  // Axios (auto-imported)
  const axios: typeof import('axios')['default']
  
  // VueUse (auto-imported)
  const until: typeof import('@vueuse/core')['until']
  const invoke: typeof import('@vueuse/core')['invoke']
  
  // Vue Language Server internal types
  const __VLS_placeholder: any
  
  // Types
  type ComputedRef<T> = import('vue').ComputedRef<T>
  type Ref<T> = import('vue').Ref<T>
  
  // Import types from stores
  type IUserPayRate = import('~/stores/lotto').IUserPayRate
  type IUserPayRateLotto = import('~/stores/lotto').IUserPayRateLotto
  type IPayRate = import('~/stores/lotto').IPayRate
  type IPayRateLotto = import('~/stores/lotto').IPayRateLotto
  type IRateName = import('~/stores/lotto').IRateName
  type IMember = import('~/stores/member').IMember
  type IAgent = import('~/stores/agent').IAgent
  type IUser = import('~/stores/auth').IUser
  type ILotto = import('~/stores/lotto').ILotto
  type ILottoCategory = import('~/stores/lotto').ILottoCategory
}

type Flatten<Type> = Type extends Array<infer Item> ? Item : Type;

export { }
