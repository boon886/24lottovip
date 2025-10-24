<template>
  <div class="footer">
    {{ years }} © <a class="cursor-pointer">EVERYDAY LOTTO</a>
  </div>
</template>

<script setup lang="ts">
const startYear = 2024
const currentYear = new Date().getFullYear()

const years =
  startYear - currentYear === 0 ? currentYear : `${startYear}-${currentYear}`
</script>

<style lang="scss">
.footer {
  @apply py-4 px-8 text-muted-color;

  background-color: #fff;
  border-top: solid 1px rgb(0 0 0 / 0.1);

  a {
    @apply transition-colors text-black hover:text-primary-500;
  }
}
</style>
