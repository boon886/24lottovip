<template>
  <div class="card">
    <img
      v-for="(_, i) in 13"
      :key="i"
      :src="`/assets/media/manual/EverydayLotto-${i.toString().padStart(2, '0')}.png`"
    />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const title = computed(() => t('menu.member_manual'))

useHead({
  title,
})

definePageMeta({
  toolbar: 'menu.member_manual',
})
</script>
