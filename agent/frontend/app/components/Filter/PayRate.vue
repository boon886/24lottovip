<template>
  <div>
    <div>เลือกอัตราจ่าย</div>

    <div class="flex gap-2 mb-2">
      <Button
        :disabled="props.disabled"
        severity="info"
        label="เลือกทั้งหมด"
        @click="onSelectAll"
      />
      <Button
        :disabled="props.disabled"
        severity="secondary"
        label="ไม่เลือกทั้งหมด"
        @click="onUnselectAll"
      />
    </div>

    <BlockUI :blocked="loading">
      <div class="border border-gray-100 p-1 flex flex-wrap gap-1">
        <div
          v-for="rate in availableRates"
          :key="rate.id"
          class="border rounded bg-gray-100 px-4 py-2 flex items-center gap-2"
        >
          <Checkbox v-model="selectedRates" :value="rate.id" />
          <label for="ingredient1">{{ getName(rate.name) }}</label>
        </div>
      </div>
    </BlockUI>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'FilterLotto',
})

const props = withDefaults(
  defineProps<{
    modelValue?: string[]
    selectAll?: boolean
    excludes?: string[]
    disabled?: boolean
    loading?: boolean
  }>(),
  {
    modelValue: () => [],
    selectAll: true,
    excludes: () => [],
    disabled: false,
    loading: false,
  },
)
const emit = defineEmits<{
  (e: 'update:modelValue'): void
}>()

const lottoStore = useLottoStore()

const selectedRates = useVModel(props, 'modelValue', emit)

const loading = computed(() => props.loading ?? false)
const availableRates = computed(() => lottoStore.payRateDefault)

function onSelectAll() {
  selectedRates.value = availableRates.value.map((rate) => rate.id)
}

function onUnselectAll() {
  selectedRates.value = []
}

onMounted(() => {
  lottoStore.fetchPayRates().then(() => {
    if (props.selectAll) onSelectAll()
  })
})
</script>
