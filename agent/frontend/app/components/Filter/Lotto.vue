<template>
  <div>
    <div>เลือกตลาดหวย</div>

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

    <div
      v-for="category in availableCategories"
      :key="category.id"
      class="flex flex-col border border-gray-100"
    >
      <div class="p-2 bg-gray-100">
        <div class="flex items-center gap-2">
          <Checkbox
            binary
            :model-value="checked(category)"
            :indeterminate="indeterminate(category)"
            :disabled="props.disabled"
            @click="toggleCategory(category)"
          />
          <label for="ingredient1">{{ getName(category.name) }}</label>
        </div>
      </div>
      <div class="p-2 flex flex-wrap gap-3">
        <div
          v-for="lotto in category.items"
          :key="lotto.id"
          class="flex items-center gap-2"
        >
          <Checkbox
            v-model="selectedLottos"
            :value="lotto.id"
            :disabled="props.disabled"
          />
          <label for="ingredient1">{{ getName(lotto.name) }}</label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'FilterLotto',
})

const props = withDefaults(
  defineProps<{
    modelValue: string[]
    selectAll?: boolean
    excludes?: string[]
    disabled?: boolean
  }>(),
  {
    selectAll: true,
    excludes: () => [],
    disabled: false,
  },
)
const emit = defineEmits<{
  (e: 'update:modelValue'): void
}>()

const lottoStore = useLottoStore()

const selectedLottos = useVModel(props, 'modelValue', emit)

const availableCategories = computed(() =>
  lottoStore.categories
    .filter((category) => category.items.length > 0)
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => !props.excludes.includes(item.id)),
    })),
)
const availableLottos = computed(() =>
  availableCategories.value.reduce(
    (lottos, category) => (lottos.push(...category.items), lottos),
    [] as ILotto[],
  ),
)

function onSelectAll() {
  selectedLottos.value = availableLottos.value.map((lotto) => lotto.id)
}

function onUnselectAll() {
  selectedLottos.value = []
}

function toggleCategory(category: ILottoCategory) {
  const lottoIds = category.items.map((lotto) => lotto.id)
  const selectAll = lottoIds.every((id) => selectedLottos.value.includes(id))

  if (selectAll) {
    lottoIds.forEach((lottoId) => {
      const index = selectedLottos.value.findIndex((id) => lottoId === id)
      if (index >= 0) selectedLottos.value.splice(index, 1)
    })
  } else {
    lottoIds.forEach((lottoId) => {
      if (!selectedLottos.value.includes(lottoId)) {
        selectedLottos.value.push(lottoId)
      }
    })
  }
}

function checked(category: ILottoCategory) {
  const lottoIds = category.items.map((lotto) => lotto.id)
  const selectAll = lottoIds.every((id) => selectedLottos.value.includes(id))

  return selectAll
}

function indeterminate(category: ILottoCategory) {
  const lottoIds = category.items.map((lotto) => lotto.id)
  const selectSome = lottoIds.some((id) => selectedLottos.value.includes(id))

  return !checked(category) && selectSome
}

onMounted(() => {
  lottoStore.fetchCategories().then(() => {
    if (props.selectAll) onSelectAll()
  })
})
</script>
