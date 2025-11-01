<template>
  <NuxtPage />
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'menu.2_1',
})

const { t } = useI18n()
const agentStore = useAgentStore()

const title = computed(() => t('menu.2_1'))

useHead({
  title,
})

onMounted(() => {
  Promise.all([
    agentStore.fetchAgents(),
    agentStore.fetchAvailableAgentSubLevel(),
  ])
})
</script>
