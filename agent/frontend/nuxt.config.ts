import Aura from '@primevue/themes/aura';
import { definePreset } from '@primevue/themes';

const MyPreset = definePreset(Aura, {
  //Your customizations, see the following sections for examples
  semantic: {
    // amber: {
    //   50: '{amber.50}',
    //   100: '{amber.100}',
    //   200: '{amber.200}',
    //   300: '{amber.300}',
    //   400: '{amber.400}',
    //   500: '{amber.500}',
    //   600: '{amber.600}',
    //   700: '{amber.700}',
    //   800: '{amber.800}',
    //   900: '{amber.900}',
    //   950: '{amber.950}'
    // }
  }
});

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-04-03',
  devtools: { enabled: true },
  ssr: false,

  sourcemap: process.env.NODE_ENV !== 'production',

  app: {
    head: {
      viewport: 'width=1024, initial-scale=1, maximum-scale=1'
    },
  },

  runtimeConfig: {
    public: {
      API_BASE: process.env.NUXT_PUBLIC_API_BASE,
    }
  },

  css: [
    '@/assets/css/tailwind.css',
    'primeicons/primeicons.css',
    '@fortawesome/fontawesome-free/css/all.css',
    '@mdi/font/scss/materialdesignicons.scss',
    '@/assets/css/main.scss'
  ],

  nitro: {
    output: {
      // publicDir: '../public/assets'
    },
    devProxy: {
      '/api': {
        target: 'http://localhost:4000/api',
        changeOrigin: true
      }
    }
  },

  router: {
    options: {
      hashMode: true,
    },
  },

  modules: [
    '@nuxt/eslint',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    "@nuxtjs/tailwindcss",
    '@primevue/nuxt-module',
  ],

  i18n: {
    locales: [
      {
        code: 'th',
        name: 'ภาษาไทย',
        file: 'th.json'
      },
      {
        code: 'en',
        name: 'English',
        file: 'en.json'
      },
    ],
    strategy: 'no_prefix',
    langDir: 'lang',
    detectBrowserLanguage: false,
    defaultLocale: 'th',
  },

  primevue: {
    options: {
      theme: {
        preset: MyPreset,
      }
    },
  },
})
