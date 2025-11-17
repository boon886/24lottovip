<template>
  <table class="table table-bordered risk-limit-table">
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
          class="text-center header-rate-cell"
        >
          <div class="mb-1 font-medium">{{ rateName }}</div>
          <InputNumber
            :model-value="getHeaderValue(rateName)"
            :min="0"
            size="small"
            placeholder="ป้อนจำนวน"
            class="header-input"
            @update:model-value="(value) => updateAllRiskLimits(rateName, value)"
          />
        </td>
        <td colspan="2"></td>
        <td></td>
      </tr>
    </thead>
    <tbody>
      <tr v-for="lotto in lottoRiskLimitItems" :key="lotto.id">
        <td class="align-middle lotto-name-cell">
          <span v-if="typeof lotto.name === 'object'">{{ lotto.name?.th || lotto.name?.en || '-' }}</span>
          <span v-else>{{ lotto.name || '-' }}</span>
        </td>
        <td class="text-center align-middle">
          <Button 
            severity="help" 
            label="ตั้งค่ารายเลข"
            class="btn-compact"
          />
        </td>
        <td v-for="rateName in enableRateNames" :key="rateName" class="rate-cell">
          <div class="flex justify-between text-xs mb-1">
            <div class="text-gray-600">(ค่าเดิม)</div>
            <div class="font-medium">{{ lotto.rates[rateName] }}</div>
          </div>
          <InputNumber
            :model-value="lotto.values[rateName]"
            :min="0"
            :disabled="isDisable(lotto.id)"
            size="small"
            :input-class="[
              'text-right input-compact',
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
        <td class="text-center align-middle">
          <Button
            :disabled="isDisable(lotto.id)"
            severity="info"
            label="บันทึก"
            size="small"
            class="btn-compact"
            @click="save(lotto.id)"
          />
        </td>
        <td class="text-center align-middle">
          <Checkbox
            v-model="checked"
            :value="lotto.id"
            :disabled="isDisable(lotto.id)"
          />
        </td>
        <td class="text-center align-middle">
          <Button
            :disabled="isDisable(lotto.id)"
            severity="help"
            label="ประวัติ"
            size="small"
            class="btn-compact"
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
            size="small"
            class="btn-compact"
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

function updateAllRiskLimits(rateName: IRateName, amount: number | null) {
  const value = amount ?? 0
  
  // อัพเดทค่าใน riskLimits สำหรับ lotto ทั้งหมดใน category นี้
  riskLimits.value.forEach((limit) => {
    limit.rates[rateName] = value
  })
}

function getHeaderValue(rateName: IRateName): number {
  // ตรวจสอบว่าค่าทั้งหมดใน column นี้เหมือนกันหรือไม่
  const values = riskLimits.value
    .map((limit) => limit.rates[rateName] ?? 0)
    .filter((v) => v !== 0)
  
  if (values.length === 0) return 0
  
  // ถ้าค่าทั้งหมดเหมือนกัน ให้แสดงค่านั้น ถ้าไม่เหมือนกันให้แสดง 0 หรือค่าแรก
  const firstValue = values[0]
  const allSame = values.every((v) => v === firstValue)
  
  return allSame ? firstValue : 0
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

<style scoped>
.risk-limit-table {
  font-size: 0.875rem;
  table-layout: fixed;
  width: 100%;
  border-collapse: collapse;
}

.risk-limit-table td {
  padding: 0.5rem;
  vertical-align: middle;
  overflow: hidden;
  text-overflow: ellipsis;
  word-wrap: break-word;
  box-sizing: border-box;
  position: relative;
}

.lotto-name-cell {
  min-width: 120px;
  max-width: 150px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rate-cell {
  width: 110px !important;
  min-width: 0 !important;
  max-width: 110px !important;
  padding: 0.5rem 0.375rem !important;
  overflow: hidden;
  box-sizing: border-box;
}

.input-compact {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  padding: 0.25rem 0.5rem !important;
  font-size: 0.875rem !important;
  height: 2rem !important;
  box-sizing: border-box !important;
}

.rate-cell :deep(.p-inputnumber) {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  margin: 0 !important;
  padding: 0 !important;
}

.rate-cell :deep(.p-inputnumber-inputwrapper) {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  margin: 0 !important;
  padding: 0 !important;
}

.rate-cell :deep(.p-inputnumber .p-inputtext) {
  padding: 0.25rem 0.5rem !important;
  font-size: 0.875rem !important;
  height: 2rem !important;
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  margin: 0 !important;
}

.btn-compact {
  white-space: nowrap !important;
  font-size: 0.8125rem;
  padding: 0.375rem 0.75rem;
  line-height: 1.2;
}

.btn-compact :deep(.p-button-label) {
  white-space: nowrap !important;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.align-middle {
  vertical-align: middle;
}

.header-rate-cell {
  padding: 0.375rem 0.25rem !important;
  width: 110px !important;
  min-width: 0 !important;
  max-width: 110px !important;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}

.header-rate-cell > div:first-child {
  font-size: 0.75rem;
  margin-bottom: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.header-input {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  display: block !important;
  box-sizing: border-box !important;
}

.header-input :deep(*) {
  box-sizing: border-box !important;
}

.header-input :deep(.p-inputnumber) {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  display: block !important;
  box-sizing: border-box !important;
  margin: 0 !important;
  padding: 0 !important;
}

.header-input :deep(.p-inputnumber-inputwrapper) {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  margin: 0 !important;
  padding: 0 !important;
}

.header-input :deep(.p-inputnumber .p-inputtext) {
  padding: 0.25rem 0.375rem !important;
  font-size: 0.8125rem !important;
  height: 1.75rem !important;
  text-align: center !important;
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  border: 1px solid #ced4da !important;
  margin: 0 !important;
}

.header-input :deep(.p-inputnumber-button-group) {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
}

.header-input :deep(.p-inputnumber-button) {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
}
</style>
