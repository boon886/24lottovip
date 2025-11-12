<template>
  <td :class="tdClass">{{ displayAmount }}</td>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ 
  amount?: number
  alwaysRed?: boolean
  forceNegative?: boolean
}>(), { 
  amount: 0,
  alwaysRed: false,
  forceNegative: false
})

const tdClass = computed(() => {
  const classes = ['text-right']
  if (props.alwaysRed || props.amount < 0) {
    classes.push('text-red-500')
  }
  return classes
})

const displayAmount = computed(() => {
  const formatted = financialNumber(props.amount)
  if (props.forceNegative && props.amount !== 0) {
    // ถ้าเป็นบวกอยู่แล้ว ให้เพิ่มเครื่องหมาย - ด้านหน้า
    // ถ้าเป็นลบอยู่แล้ว (มีเครื่องหมาย - อยู่แล้ว) ไม่ต้องเพิ่ม
    return props.amount > 0 ? `-${formatted}` : formatted
  }
  return formatted
})
</script>
