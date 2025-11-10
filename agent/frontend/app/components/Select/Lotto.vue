<template>
  <Select
    v-model="selectedLottoId"
    :default-value="props.all ? 'all' : undefined"
    :options="availableOptions"
    :disabled="props.disabled"
    option-value="id"
    class="w-full md:w-56"
    placeholder="เลือกสินค้า"
  >
    <template #value="{ value, placeholder }">
      <div v-if="value === 'all'">
        {{ $t('all') }}
      </div>
      <div v-else-if="value && selectedLotto" class="flex items-center">
        <img
          :alt="getName(selectedLotto.name)"
          src="https://primefaces.org/cdn/primevue/images/flag/flag_placeholder.png"
          :class="`mr-2 flag flag-${selectedLotto.code?.toLowerCase()}`"
          style="width: 18px"
        />
        <div>{{ getName(selectedLotto.name) }}</div>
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
  name: 'SelectLotto',
})

const props = withDefaults(
  defineProps<{
    modelValue: string | null
    selectDefault?: boolean
    disabled?: boolean
    all?: boolean
  }>(),
  {
    modelValue: null,
    selectDefault: false,
    disabled: false,
    all: false,
  },
)
const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void
}>()

const lottoStore = useLottoStore()

try {
  await lottoStore.fetchCategories()
} catch (error) {
  console.error('Error fetching lotto categories:', error)
}

const selectedLottoId = useVModel(props, 'modelValue', emit)
const selectedLotto = computed(() =>
  lottoStore.lottos.find((lotto) => lotto.id === selectedLottoId.value),
)

const availableOptions = computed(() => {
  if (props.all) {
    return [
      { id: 'all', name: { th: 'ทั้งหมด', en: 'All' } },
      ...lottoStore.lottos,
    ]
  }

  return lottoStore.lottos
})

if (props.selectDefault && !props.modelValue && lottoStore.lottos.length > 0) {
  selectedLottoId.value = lottoStore.lottos[0].id
  console.log('✅ [SelectLotto] Set default lotto:', selectedLottoId.value)
}

// Watch for lottoStore changes
watch(() => lottoStore.lottos.length, (newLength) => {
  if (props.selectDefault && !props.modelValue && newLength > 0) {
    selectedLottoId.value = lottoStore.lottos[0].id
    console.log('✅ [SelectLotto] Set default lotto after store update:', selectedLottoId.value)
  }
})
</script>
