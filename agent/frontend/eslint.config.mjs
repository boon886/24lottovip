// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'
import eslintConfigPrettier from 'eslint-config-prettier'

export default withNuxt(
  // Your custom configs here
  eslintConfigPrettier,
).append({
  rules: {
    'vue/html-self-closing': ['off'],
    '@typescript-eslint/no-unused-vars': ['error', {
      caughtErrors: 'none',
    }]
  }
})
