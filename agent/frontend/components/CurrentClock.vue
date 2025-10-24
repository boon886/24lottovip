<template>{{ displayDate }} {{ displayTime }}</template>

<script setup lang="ts">
import { format } from 'date-fns'
import { locales } from '~/utils/date'

const { locale } = useI18n()
const now = useNow()

const displayDate = computed(() => {
  return format(now.value, 'EEEE do MMM yyyy', {
    locale: locales[locale.value as keyof typeof locales],
  })
})

const displayTime = computed(() => {
  return format(now.value, 'HH:mm:ss', {
    locale: locales[locale.value as keyof typeof locales],
  })
})
</script>
