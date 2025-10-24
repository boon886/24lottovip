<template>
  <td :class="tdClass">{{ financialNumber(props.amount) }}</td>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ amount?: number }>(), { amount: 0 })

const tdClass = computed(() => {
  return [props.amount < 0 ? 'text-red-500' : '', 'text-right']
})
</script>
