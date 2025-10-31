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

type Flatten<Type> = Type extends Array<infer Item> ? Item : Type;

export { }
