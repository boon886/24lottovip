<template>
  <div class="app-toolbar">
    <div class="flex container items-center justify-between">
      <div class="page-title">
        <h1>{{ pageName }}</h1>
      </div>
      <LanguageSwitch />
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { t } = useI18n()

const pageName = computed(() => {
  if (!route.meta.toolbar) return ''
  return t(route.meta.toolbar as string)
})
</script>

<style lang="scss">
.app-toolbar {
  @apply absolute top-0 left-0 right-0 flex items-center justify-between px-8 shadow;

  height: var(--app-toolbar-height);
  z-index: 99;

  background-color: #fff;

  .page-title {
    @apply flex items-center flex-wrap font-semibold;

    font-size: 1.35rem !important;
  }
}
</style>
