export default defineI18nConfig(() => ({
  fallbackLocale: {
    default: ['en', 'th'],
  },
  missingWarn: false,
  fallbackWarn: false,
  silentTranslationWarn: true,
}))
