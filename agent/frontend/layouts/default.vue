<template>
  <div class="page-container">
    <AppSidebar />

    <div class="wrapper">
      <AppToolbar />

      <div class="container">
        <slot />
      </div>

      <AppFooter />
    </div>
  </div>
</template>

<script setup lang="ts"></script>

<style lang="scss">
.page-container {
  @apply flex h-full;

  > .wrapper {
    @apply flex-auto relative flex flex-col;

    > .container {
      @apply p-8 flex-1 overflow-auto max-w-none;

      margin-top: var(--app-toolbar-height);
      background-color: #f5f8fa;
    }
  }
}
</style>
