<template>
  <Select
    v-model="selectedRateId"
    :options="availablePayRates"
    :disabled="props.disabled"
    option-value="id"
    class="w-full md:w-56"
    placeholder="เลืออัตราจ่าย"
  >
    <template #value="{ value, placeholder }">
      <div v-if="value && selectedRate" class="flex items-center">
        <div>{{ getName(selectedRate.name) }}</div>
      </div>
      <span v-else>
        {{ placeholder }}
      </span>
    </template>

    <template #option="{ option }">
      <div class="flex items-center">
        <img
          :alt="getName(option.name)"
          src="https://primefaces.org/cdn/primevue/images/flag/flag_placeholder.png"
          :class="`mr-2 flag flag-${option.code?.toLowerCase()}`"
          style="width: 18px"
        />
        <div>{{ getName(option.name) }}</div>
      </div>
    </template>
  </Select>
</template>

<script setup lang="ts">
defineOptions({
  name: 'SelectPayRate',
})

const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    selectDefault?: boolean
    disabled?: boolean
  }>(),
  {
    modelValue: null,
    selectDefault: false,
    disabled: false,
  },
)
const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void
}>()

const lottoStore = useLottoStore()
const authStore = useAuth()

try {
  await lottoStore.fetchPayRates()
} catch (error) {
  console.error('Error fetching pay rates:', error)
}

const selectedRateId = useVModel(props, 'modelValue', emit)
const selectedRate = computed(() =>
  availablePayRates.value.find((rate) => rate.id === selectedRateId.value),
)

const availablePayRates = computed(() => {
  if (!authStore.user || authStore.user.payRates.length === 0)
    return lottoStore.payRateDefault
  return authStore.user.payRates
})

if (props.selectDefault && !props.modelValue && availablePayRates.value.length > 0) {
  selectedRateId.value = availablePayRates.value[0].id
  console.log('✅ [SelectPayRate] Set default rate:', selectedRateId.value)
}

// Watch for payRates changes
watch(availablePayRates, (newRates) => {
  if (props.selectDefault && !props.modelValue && newRates.length > 0) {
    selectedRateId.value = newRates[0].id
    console.log('✅ [SelectPayRate] Set default rate after store update:', selectedRateId.value)
  }
}, { immediate: false })
</script>
