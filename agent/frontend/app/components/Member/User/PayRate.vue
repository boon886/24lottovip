<template>
  <Card>
    <template #title>
      <div class="cursor-pointer select-none" @click="show = !show">
        <i :class="`fa-solid fa-angles-${show ? 'up' : 'down'}`" />
        {{ $t('payRate.title') }}
      </div>
    </template>
    <template #content>
      <div v-show="show">
        <div>
          <Select
            v-model="selectedLotto"
            :disabled="saving"
            :options="lottoStore.lottos"
            :option-label="`name.${locale}`"
            option-value="id"
          />

          <Button :label="`คัดลอกไปหวยอื่น`" @click="openCopyDialog" />
        </div>
        <div>
          <DataTable
            :value="displayPayRate"
            row-group-mode="rowspan"
            group-rows-by="name"
            show-gridlines
            table-style="min-width: 50rem"
          >
            <ColumnGroup type="header">
              <Row>
                <Column
                  :colspan="2"
                  :header="$t('payRate.package')"
                  :pt="{ columnHeaderContent: { class: 'justify-center' } }"
                />

                <Column
                  v-for="rateName in RateName"
                  :key="rateName"
                  :header="$t(`lotto.name.${rateName}`)"
                  :pt="{ columnHeaderContent: { class: 'justify-center' } }"
                />
              </Row>
            </ColumnGroup>

            <Column field="name">
              <template #body="{ data }">
                <div>{{ data.name }}</div>
                <div>
                  <ToggleSwitch
                    :disabled="saving"
                    :model-value="data.enabled"
                    @update:model-value="(value) => updateEnabled(data, value)"
                  />
                </div>
              </template>
            </Column>
            <Column field="type">
              <template #body="{ data }">
                <div class="text-center">{{ $t(`payRate.${data.type}`) }}</div>
              </template>
            </Column>
            <Column
              v-for="rateName in RateName"
              :key="rateName"
              :field="rateName"
            >
              <template #body="{ data }">
                <InputGroup fluid>
                  <InputNumber
                    input-class="text-right"
                    :disabled="!data.enabled || saving"
                    :model-value="data.changed[rateName]"
                    @update:model-value="
                      (value) => updateRate(data, rateName, value)
                    "
                  />
                  <InputGroupAddon class="w-5/12 !justify-start">
                    /{{ formatNumber(data.original[rateName]) }}
                  </InputGroupAddon>
                </InputGroup>
              </template>
            </Column>
          </DataTable>
        </div>
        <div>
          <Button
            :disabled="saving"
            icon="pi pi-save"
            label="บันทึก อัตราจ่าย/คอมมิชชั่น"
            @click="savePayRate"
          />
        </div>
      </div>
    </template>
  </Card>

  <CopySettingLottoDialog
    ref="copy-dialog"
    :source="selectedLotto"
    @submit="copySetting"
  />
</template>

<script setup lang="ts">
// Note: @vueuse/core is auto-imported by Nuxt via @vueuse/nuxt module
// invoke and until are available globally
import { type IRateName, enableRateNames as RateName } from '~/stores/lotto'

type Rates = Partial<Record<IRateName, number>>

interface RateTableData {
  id: string
  rateId: string
  lottoId: string
  name: string
  enabled: boolean
  type: 'payout' | 'commission'
  changed: Rates
  original: Rates
}

type ChangedUserPayRate = Pick<IUserPayRate, 'id' | 'enabled' | 'lottos'>

const { locale } = useI18n()
const lottoStore = useLottoStore()
const memberStore = useMemberStore()

const memberId = inject('memberId') as ComputedRef<string>
const member = inject('member') as ComputedRef<IMember>

const copyDialog = useTemplateRef('copy-dialog')
const show = ref(true)
const saving = ref(false)
const selectedLotto = ref<string | undefined>(lottoStore.lottos[0]?.id)

// Logging for debugging
console.log('🔍 [PayRate Component] Component initialized')
console.log('📊 [PayRate Component] Member ID:', memberId?.value)
console.log('📊 [PayRate Component] Member data:', member?.value)
console.log('📊 [PayRate Component] Member payRates:', member?.value?.payRates)
console.log('📊 [PayRate Component] Member payRates count:', member?.value?.payRates?.length || 0)
console.log('📊 [PayRate Component] LottoStore lottos count:', lottoStore.lottos.length)
console.log('📊 [PayRate Component] Selected lotto:', selectedLotto.value)

const changedRates = reactive(new Map<string, ChangedUserPayRate>())

const displayPayRate = computed(() => {
  console.log('🔄 [PayRate Component] Computing displayPayRate...')
  console.log('📊 [PayRate Component] Member value:', member.value ? 'exists' : 'null/undefined')
  console.log('📊 [PayRate Component] Selected lotto:', selectedLotto.value)
  
  if (!member.value) {
    console.warn('⚠️ [PayRate Component] Member value is null/undefined')
    return []
  }

  if (!selectedLotto.value) {
    console.warn('⚠️ [PayRate Component] Selected lotto is not set')
    return []
  }

  if (!member.value.payRates || member.value.payRates.length === 0) {
    console.warn('⚠️ [PayRate Component] Member payRates is empty')
    return []
  }

  const data: RateTableData[] = []
  const nLocale = locale.value as keyof IUserPayRate['name']

  console.log('📊 [PayRate Component] Processing payRates:', member.value.payRates.length, 'rates')

  for (const rate of member.value.payRates) {
    const lotto = rate.lottos.find((l) => l.lottoId === selectedLotto.value)
    if (!lotto) {
      console.log(`⚠️ [PayRate Component] No lotto found for rate ${rate.id} with lottoId ${selectedLotto.value}`)
      continue
    }

    const [, changedLotto] = getLottoPayRate(rate.id, lotto.lottoId)

    const enabled = rate.enabled && (changedLotto?.enabled ?? lotto.enabled)
    const payRate = changedLotto?.rate ?? lotto.rate
    const commission = changedLotto?.commission ?? lotto.commission

    data.push({
      id: rate.id,
      rateId: rate.id,
      lottoId: selectedLotto.value,
      name: rate.name[nLocale],
      enabled,
      type: 'payout',
      changed: payRate,
      original: lotto.rate,
    })

    data.push({
      id: rate.id,
      rateId: rate.id,
      lottoId: selectedLotto.value,
      name: rate.name[nLocale],
      enabled,
      type: 'commission',
      changed: commission,
      original: lotto.commission,
    })
  }

  console.log('✅ [PayRate Component] Display data generated:', data.length, 'items')
  return data
})

watch(selectedLotto, () => {
  console.log('🔄 [PayRate Component] Selected lotto changed to:', selectedLotto.value)
  changedRates.clear()
})

// Watch for member data changes
watch(() => member.value, (newMember, oldMember) => {
  console.log('🔄 [PayRate Component] Member data changed')
  console.log('📊 [PayRate Component] Old member:', oldMember ? 'exists' : 'null')
  console.log('📊 [PayRate Component] New member:', newMember ? 'exists' : 'null')
  if (newMember) {
    console.log('📊 [PayRate Component] New member payRates count:', newMember.payRates?.length || 0)
    console.log('📊 [PayRate Component] New member payRates:', newMember.payRates)
  }
}, { deep: true, immediate: true })

// Watch for payRates changes
watch(() => member.value?.payRates, (newPayRates, oldPayRates) => {
  console.log('🔄 [PayRate Component] PayRates changed')
  console.log('📊 [PayRate Component] Old payRates count:', oldPayRates?.length || 0)
  console.log('📊 [PayRate Component] New payRates count:', newPayRates?.length || 0)
  if (newPayRates) {
    console.log('📊 [PayRate Component] New payRates data:', newPayRates)
  }
}, { deep: true })

invoke(async () => {
  console.log('🔄 [PayRate Component] Waiting for lottos to load...')
  console.log('📊 [PayRate Component] Current lottos count:', lottoStore.lottos.length)
  
  try {
    // Wait for lottos to be loaded
    await until(() => lottoStore.lottos.length).toMatch((v) => v > 0)
    
    if (lottoStore.lottos.length > 0 && lottoStore.lottos[0]?.id) {
      selectedLotto.value = lottoStore.lottos[0].id
      console.log('✅ [PayRate Component] Lottos loaded, selected:', selectedLotto.value)
    } else {
      console.warn('⚠️ [PayRate Component] Lottos loaded but no valid lotto found')
    }
  } catch (error) {
    console.error('❌ [PayRate Component] Error waiting for lottos:', error)
    // Set a fallback if available
    if (lottoStore.lottos.length > 0 && lottoStore.lottos[0]?.id) {
      selectedLotto.value = lottoStore.lottos[0].id
      console.log('✅ [PayRate Component] Using fallback lotto:', selectedLotto.value)
    }
  }
})

function updateEnabled(data: RateTableData, value: boolean) {
  const lotto = getLottoPayRateWithDefaultValue(data)
  if (!lotto) return

  lotto.enabled = value
}

function updateRate(data: RateTableData, name: IRateName, value: number) {
  const lotto = getLottoPayRateWithDefaultValue(data)
  if (!lotto) return

  if (data.type === 'payout') {
    lotto.rate[name] = value
  } else {
    lotto.commission[name] = value
  }
}

function savePayRate() {
  console.log('💾 [PayRate Component] Saving payRate...')
  console.log('📊 [PayRate Component] Changed rates count:', changedRates.size)
  console.log('📊 [PayRate Component] Changed rates data:', Array.from(changedRates.values()))
  
  saving.value = true
  const rates = Array.from(changedRates.values())

  nextTick(() => {
    console.log('📤 [PayRate Component] Sending POST request to:', `/api/member/${memberId.value}/payrate`)
    console.log('📤 [PayRate Component] Request body:', rates)
    
    axios
      .post(`/api/member/${memberId.value}/payrate`, rates)
      .then(({ data }) => {
        console.log('✅ [PayRate Component] Save successful:', data)
        if (data.success) {
          changedRates.clear()
          memberStore.updateMember(data.data)
          console.log('✅ [PayRate Component] Member updated in store')
        } else {
          console.warn('⚠️ [PayRate Component] Save response success=false:', data)
        }
      })
      .catch((error) => {
        console.error('❌ [PayRate Component] Save failed:', error)
        console.error('❌ [PayRate Component] Error details:', error.response?.data || error.message)
      })
      .finally(() => {
        saving.value = false
        console.log('🏁 [PayRate Component] Save operation completed')
      })
  })
}

type ReturnGetLottoPayRate =
  | [ChangedUserPayRate, IUserPayRateLotto | undefined]
  | []
function getLottoPayRate(id: string, lottoId: string): ReturnGetLottoPayRate {
  const rate = changedRates.get(id)
  if (!rate) return []

  const lotto = rate.lottos.find((l) => l.lottoId === lottoId)
  return [rate, lotto]
}

function getPayRateWithDefaultValue(data: RateTableData) {
  let rate = changedRates.get(data.id)
  const originalRate = member.value.payRates?.find(
    (rate) => rate.id === data.rateId,
  )

  if (!rate) {
    if (!originalRate) return []

    rate = {
      id: originalRate.id,
      enabled: originalRate.enabled,
      lottos: [],
    }
    changedRates.set(data.id, rate)
  }

  return [rate, originalRate]
}

function getLottoPayRateWithDefaultValue(data: RateTableData) {
  const [rate, originalRate] = getPayRateWithDefaultValue(data)
  if (!rate) return

  let lotto = rate.lottos.find((l) => l.lottoId === data.lottoId)

  if (!lotto) {
    const originalLotto = originalRate?.lottos.find(
      (l) => l.lottoId === data.lottoId,
    )
    if (!originalLotto) return

    lotto = {
      rateId: originalLotto.rateId,
      lottoId: originalLotto.lottoId,
      enabled: originalLotto.enabled,
      rate: Object.assign({}, originalLotto.rate),
      commission: Object.assign({}, originalLotto.commission),
    }

    rate.lottos.push(lotto)
  }

  return lotto
}

function openCopyDialog() {
  copyDialog.value?.show()
}

async function copySetting(targets: string[]) {
  console.log('📋 [PayRate Component] Copy setting called')
  console.log('📊 [PayRate Component] Source lotto:', selectedLotto.value)
  console.log('📊 [PayRate Component] Target lottos:', targets)
  
  copyDialog.value?.showLoading()

  try {
    const { data } = await axios.post(
      `/api/member/${memberId.value}/copy-payrate`,
      {
        source: selectedLotto.value,
        targets,
      },
    )

    console.log('✅ [PayRate Component] Copy setting response:', data)
    
    if (data.success) {
      memberStore.updateMember(data.data)
      copyDialog.value?.hide()
      copyDialog.value?.hideLoading()
      console.log('✅ [PayRate Component] Copy setting successful')
    } else {
      console.warn('⚠️ [PayRate Component] Copy setting response success=false:', data)
      copyDialog.value?.hideLoading()
    }
  } catch (error) {
    console.error('❌ [PayRate Component] Copy setting failed:', error)
    console.error('❌ [PayRate Component] Error details:', error instanceof Error ? error.message : error)
    copyDialog.value?.hideLoading()
  }
}
</script>
