<template>
  <div class="card">
    <img
      v-for="(_, i) in 35"
      :key="i"
      :src="`/assets/media/manual/manual-${i}.png`"
    />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const title = computed(() => t('menu.agent_manual'))

useHead({
  title,
})

definePageMeta({
  toolbar: 'menu.agent_manual',
})
</script>
