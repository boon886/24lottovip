<template>
  <NuxtPage />
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'menu.2_2',
})

const { t } = useI18n()
const memberStore = useMemberStore()

const title = computed(() => t('menu.2_2'))

useHead({
  title,
})

onMounted(() => {
  Promise.all([memberStore.fetchMembers()])
})
</script>
