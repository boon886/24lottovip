// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: true },
  
  // SPA mode configuration
  ssr: false,
  
  // App configuration
  app: {
    head: {
      title: 'ThaiSiam - Member Portal',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'ThaiSiam Member Portal - Single Page Application' }
      ],
      link: [
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com'
        },
        {
          rel: 'preconnect', 
          href: 'https://fonts.gstatic.com',
          crossorigin: ''
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&display=swap'
        }
      ]
    }
  },

  // CSS Framework
  css: ['~/assets/css/main.css'],

  // Modules
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt'
  ],

  // Runtime config
  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:3004',
      appName: 'ThaiSiam Member',
      appVersion: '1.0.0'
    }
  },

  // Development server
  devServer: {
    port: 3001,
    host: '0.0.0.0'
  },

  // TypeScript configuration
  typescript: {
    strict: false,
    typeCheck: false
  }
})