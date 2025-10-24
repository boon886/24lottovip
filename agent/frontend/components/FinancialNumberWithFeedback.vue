<template>
  <span :class="className">{{ financialNumber(props.amount) }}</span>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    amount: number
    positiveColor?: 'success' | 'info'
    negativeColor?: 'danger' | 'warning'
  }>(),
  {
    positiveColor: 'success',
    negativeColor: 'danger',
  },
)

const isPositive = computed(() => props.amount > 0)
const isNegative = computed(() => props.amount < 0)
const className = computed(() => {
  if (isPositive.value) return 'text-' + props.positiveColor
  if (isNegative.value) return 'text-' + props.negativeColor
  return ''
})
</script>
