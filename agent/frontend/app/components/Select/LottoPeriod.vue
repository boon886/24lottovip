<template>
  <div v-if="props.contained" class="flex gap-3 items-center">
    <div class="flex gap-3 items-center">
      <h3>ตลาดหวย:</h3>
      <Select
        v-model="selectedLottoId"
        :options="lottoOptions"
        :disabled="props.disabled"
        option-value="id"
      >
        <template #value="{}">
          {{ selectedLotto ? getName(selectedLotto.name) : '-' }}
        </template>

        <template #option="{ option }">
          {{ getName(option.name) }}
        </template>
      </Select>
    </div>

    <div class="flex gap-3 items-center">
      <h3>งวด:</h3>
      <Select
        v-model="selectedPeriodId"
        :options="periodOptions"
        :disabled="props.disabled"
        option-label="label"
        option-value="value"
      />
    </div>
  </div>

  <template v-else>
    <div class="flex gap-3 items-center">
      <h3>ตลาดหวย:</h3>
      <Select
        v-model="selectedLottoId"
        :options="lottoOptions"
        :disabled="props.disabled"
        option-value="id"
      >
        <template #value="{}">
          {{ selectedLotto ? getName(selectedLotto.name) : '-' }}
        </template>

        <template #option="{ option }">
          {{ getName(option.name) }}
        </template>
      </Select>
    </div>

    <div class="flex gap-3 items-center">
      <h3>งวด:</h3>
      <Select
        v-model="selectedPeriodId"
        :options="periodOptions"
        :disabled="props.disabled"
        option-label="label"
        option-value="value"
      />
    </div>
  </template>
</template>

<script setup lang="ts">
type AvailablePeriod = {
  lottoId: string
  name: NameObject
  periods: (Omit<ILottoPeriod, 'id' | 'lottoId' | 'name'> & {
    periodId: string
  })[]
}

type AvailablePeriodResponse = AvailablePeriod[]

defineOptions({
  name: 'SelectLottoPeriod',
})

const props = defineProps<{
  contained?: boolean
  closed?: boolean
  modelValue: string
  lotto: string
  selectDefault?: boolean
  disabled?: boolean
}>()
const emit = defineEmits<{
  (e: 'update:modelValue' | 'update:lotto', value: string): void
}>()

const router = useRouter()

const selectedPeriodId = useVModel(props, 'modelValue', emit)
const selectedLottoId = useVModel(props, 'lotto', emit)
const availablePeriods = ref<AvailablePeriodResponse>([])

const lottoOptions = computed(() => {
  return availablePeriods.value.map((lotto) => ({
    id: lotto.lottoId,
    name: lotto.name,
  }))
})

const periodOptions = computed(() => {
  const lotto = availablePeriods.value.find(
    (lotto) => lotto.lottoId === selectedLottoId.value,
  )
  if (!lotto) return []

  return lotto.periods.map((period) => ({
    label: stringDate(period.closeAt),
    value: period.periodId,
  }))
})

const selectedLotto = computed(() => {
  const lotto = availablePeriods.value.find(
    (lotto) => lotto.lottoId === selectedLottoId.value,
  )
  if (!lotto) return false

  return {
    id: lotto.lottoId,
    name: lotto.name,
  }
})

watch(selectedLottoId, (newId) => {
  const lotto = availablePeriods.value.find((lotto) => lotto.lottoId === newId)
  if (!lotto) return router.push('/winlose/total')
  if (lotto.periods.length === 0) return router.push('/winlose/total')

  const firstPeriod = lotto.periods[0]
  selectedPeriodId.value = firstPeriod.periodId
})

watch(availablePeriods, () => {
  if (!props.selectDefault) return
  if (availablePeriods.value.length === 0) return
  selectedLottoId.value = availablePeriods.value[0].lottoId
})

async function fetchPeriods() {
  const { data } = await axios.get<AvailablePeriodResponse>(
    '/api/period/available',
    {
      params: {
        closed: props.closed || undefined,
      },
    },
  )

  availablePeriods.value = data
}

fetchPeriods()
</script>
