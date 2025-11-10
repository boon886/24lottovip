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
  console.log('🔄 [SelectPayRate] Computing availablePayRates...')
  console.log('📊 [SelectPayRate] authStore.user:', !!authStore.user)
  console.log('📊 [SelectPayRate] user.payRates.length:', authStore.user?.payRates?.length || 0)
  console.log('📊 [SelectPayRate] payRateDefault.length:', lottoStore.payRateDefault?.length || 0)
  
  if (!authStore.user || authStore.user.payRates.length === 0) {
    console.log('✅ [SelectPayRate] Using payRateDefault')
    return lottoStore.payRateDefault || []
  }
  console.log('✅ [SelectPayRate] Using user.payRates')
  return authStore.user.payRates
})

// Function to set default rate
function setDefaultRate() {
  if (props.selectDefault && (!selectedRateId.value || selectedRateId.value === null) && availablePayRates.value.length > 0) {
    selectedRateId.value = availablePayRates.value[0].id
    console.log('✅ [SelectPayRate] Set default rate:', selectedRateId.value)
    console.log('📊 [SelectPayRate] Available pay rates:', availablePayRates.value.length)
  }
}

// Try to set default immediately if data is available
setDefaultRate()

// Watch for availablePayRates changes and modelValue changes
watch([availablePayRates, () => props.modelValue], () => {
  setDefaultRate()
}, { immediate: true, deep: true })

// Also watch for when payRateDefault gets populated
watch(() => lottoStore.payRateDefault, (newRates) => {
  if (newRates && newRates.length > 0) {
    console.log('🔄 [SelectPayRate] PayRateDefault updated, setting default...')
    setDefaultRate()
  }
}, { immediate: true, deep: true })

// Watch for authStore.user.payRates changes
watch(() => authStore.user?.payRates, (newRates) => {
  if (newRates && newRates.length > 0) {
    console.log('🔄 [SelectPayRate] User payRates updated, setting default...')
    setDefaultRate()
  }
}, { immediate: true, deep: true })
</script>
