<template>
  <td :class="tdClass">{{ financialNumber(props.amount) }}</td>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ 
  amount?: number
  alwaysRed?: boolean
}>(), { 
  amount: 0,
  alwaysRed: false
})

const tdClass = computed(() => {
  const classes = ['text-right']
  if (props.alwaysRed || props.amount < 0) {
    classes.push('text-red-500')
  }
  return classes
})
</script>
