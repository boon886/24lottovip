<template>
  <table class="table table-bordered">
    <thead class="bg-blue">
      <tr>
        <td :colspan="5 + enableRateNames.length">
          กลุ่ม{{ category.name.th }}
        </td>
      </tr>
      <tr>
        <td class="text-center">ชนิด</td>
        <td class="text-center">ตั้งค่ารายเลข</td>
        <td
          v-for="rateName in enableRateNames"
          :key="rateName"
          class="text-center"
        >
          {{ rateName }}
        </td>
        <td colspan="2"></td>
        <td></td>
      </tr>
    </thead>
    <tbody>
      <tr v-for="lotto in lottoRiskLimitItems" :key="lotto.id">
        <td>{{ lotto.name.th }}</td>
        <td class="text-center">
          <Button severity="help" label="ตั้งค่ารายเลข" />
        </td>
        <td v-for="rateName in enableRateNames" :key="rateName">
          <div class="flex justify-between">
            <div>(ค่าเดิม)</div>
            <div>{{ lotto.rates[rateName] }}</div>
          </div>
          <InputNumber
            :model-value="lotto.values[rateName]"
            :min="0"
            :disabled="isDisable(lotto.id)"
            :input-class="[
              'text-right',
              {
                '!bg-amber-400':
                  lotto.rates[rateName] != lotto.values[rateName],
              },
            ]"
            @update:model-value="
              (value) => updateRiskLimit(lotto.id, rateName, value)
            "
          />
        </td>
        <td class="text-center">
          <Button
            :disabled="isDisable(lotto.id)"
            severity="info"
            label="บันทึก"
            @click="save(lotto.id)"
          />
        </td>
        <td class="text-center">
          <Checkbox
            v-model="checked"
            :value="lotto.id"
            :disabled="isDisable(lotto.id)"
          />
        </td>
        <td class="text-center">
          <Button
            :disabled="isDisable(lotto.id)"
            severity="help"
            label="ประวัติ"
          />
        </td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td :colspan="5 + enableRateNames.length" class="text-center">
          <Button
            :disabled="isSavingAll"
            severity="info"
            label="บันทึกที่เลือกทั้งหมด"
            icon="fa-solid fa-floppy-disk"
            @click="saveAll"
          />
        </td>
      </tr>
    </tfoot>
  </table>
</template>

<script setup lang="ts">
defineOptions({
  name: 'RiskLimitItem',
})

const limitStore = useLimitStore()

const props = defineProps<{ category: ILottoCategory }>()

const riskLimits = ref<IRiskLimitLotto[]>([])
const isSavingAll = ref(false)
const loading = ref<Record<string, boolean>>({})
const checked = ref<string[]>([])

const category = computed(() => props.category)
const lottoRiskLimitItems = computed(() => {
  return category.value.items.map((lotto) => {
    const existLimit = limitStore.listLotto.find(
      (limit) => limit.lottoId === lotto.id,
    )
    const valueItem = riskLimits.value.find((rate) => rate.lottoId === lotto.id)

    return {
      id: lotto.id,
      name: lotto.name,
      rates: enableRateNames.reduce(
        (obj, rateName) => {
          obj[rateName] = existLimit?.rates[rateName] ?? 0
          return obj
        },
        {} as IRiskLimitLotto['rates'],
      ),
      values:
        valueItem?.rates ??
        enableRateNames.reduce(
          (obj, rateName) => {
            obj[rateName] = valueItem?.rates[rateName] ?? 0
            return obj
          },
          {} as IRiskLimitLotto['rates'],
        ),
    }
  })
})

watch(category, () => {
  _initialRiskLimits()
})

function _initialRiskLimits() {
  riskLimits.value = props.category.items.map((lotto) => {
    const existLimit = limitStore.listLotto.find(
      (limit) => limit.lottoId === lotto.id,
    )

    return {
      lottoId: lotto.id,
      rates: enableRateNames.reduce(
        (obj, rateName) => {
          obj[rateName] = existLimit?.rates[rateName] ?? 0
          return obj
        },
        {} as IRiskLimitLotto['rates'],
      ),
    }
  })

  checked.value = props.category.items.map((lotto) => lotto.id)
}

function updateRiskLimit(lottoId: string, rateName: IRateName, amount: number) {
  const rate = riskLimits.value.find((rate) => rate.lottoId === lottoId)

  if (rate) rate.rates[rateName] = amount
}

function isDisable(lottoId: string) {
  return !!loading.value[lottoId] || isSavingAll.value
}

async function save(lottoId: string) {
  loading.value[lottoId] = true

  const limit = riskLimits.value.find((rate) => rate.lottoId === lottoId)
  await limitStore.saveLotto([
    {
      lottoId,
      rates: limit?.rates ?? {},
    },
  ])

  loading.value[lottoId] = false
}

async function saveAll() {
  isSavingAll.value = true

  const limits = riskLimits.value.filter((rate) =>
    checked.value.includes(rate.lottoId),
  )
  await limitStore.saveLotto(limits)

  isSavingAll.value = false
}

_initialRiskLimits()
</script>
