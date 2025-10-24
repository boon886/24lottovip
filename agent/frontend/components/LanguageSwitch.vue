<template>
  <div class="flex items-center gap-1">
    <i class="pi pi-globe" />
    <template v-for="(l, i) in locales" :key="l.code">
      <a
        href="#"
        :class="[{ 'text-primary': locale === l.code }]"
        @click.prevent.stop="setLocale(l.code)"
      >
        {{ l.name }}
      </a>
      <div v-if="i < localesLastIndex">|</div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { en } from 'primelocale/en.json'
import { th } from 'primelocale/th.json'

const { locale, locales, setLocale } = useI18n()
const localesLastIndex = computed(() => locales.value.length - 1)

const primevue = usePrimeVue()

const primevueLocaleMap = {
  th,
  en,
}

watch(locale, (newLocale) => {
  if (newLocale in primevueLocaleMap) {
    primevue.config.locale = primevueLocaleMap[newLocale]
  } else {
    primevue.config.locale = en
  }
})

if (locale.value in primevueLocaleMap) {
  primevue.config.locale = primevueLocaleMap[locale.value]
} else {
  primevue.config.locale = en
}
</script>
