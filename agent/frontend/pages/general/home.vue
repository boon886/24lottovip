<template>
  <div class="flex flex-col gap-4">
    <div class="flex gap-4">
      <Card class="flex-1">
        <template #title>ประกาศบริษัท</template>
      </Card>
      <HomeShareRate />
    </div>
    <HomeReceiveRate />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const title = computed(() => t('menu.dashboard'))

useHead({
  title,
})

definePageMeta({
  alias: ['/'],
  toolbar: 'menu.dashboard',
})
</script>
