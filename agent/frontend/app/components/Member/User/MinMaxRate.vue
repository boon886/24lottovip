<template>
  <Card>
    <template #title>
      <div class="cursor-pointer select-none" @click="show = !show">
        <i :class="`fa-solid fa-angles-${show ? 'up' : 'down'}`" />
        {{ $t('minMaxRate.title') }}
      </div>
    </template>
    <template #content>
      <div v-show="show">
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
                <Column :header="$t('payRate.package')" :colspan="2" />

                <Column
                  v-for="rateName in RateName"
                  :key="rateName"
                  :header="$t(`lotto.name.${rateName}`)"
                />
              </Row>
            </ColumnGroup>

            <Column field="name">
              <template #body="{ data }">
                <div>{{ data.name }}</div>
              </template>
            </Column>
            <Column field="type">
              <template #body="{ data }">
                <div>{{ $t(`minMaxRate.${data.type}`) }}</div>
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
                    :disabled="!data.enabled || saving"
                    :model-value="data.rate[rateName]"
                    :min="1"
                    :max="10000"
                    @update:model-value="
                      (value) => updateRate(data, rateName, value)
                    "
                  />
                  <InputGroupAddon>
                    /{{ formatNumber(data.rate[rateName]) }}
                  </InputGroupAddon>
                </InputGroup>

                <div v-if="data.type === 'min'" class="text-center">
                  <i class="mdi mdi-greater-than-or-equal" />
                  {{ formatNumber(1) }}
                </div>
                <div v-if="data.type === 'max'" class="text-center">
                  <i class="mdi mdi-less-than-or-equal" />
                  {{ formatNumber(10000) }}
                </div>
              </template>
            </Column>
          </DataTable>
        </div>
        <div>
          <Button
            :disabled="saving"
            icon="pi pi-save"
            label="บันทึก ขั้นต่ำ/สู้สุด"
            @click="savePayRate"
          />
        </div>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { type IRateName, enableRateNames as RateName } from '~/stores/lotto'

type Rates = Partial<Record<IRateName, number>>

interface RateTableData {
  id: string
  lottoId: string
  name: string
  group: Omit<ILottoCategory, 'items'>
  enabled: boolean
  type: 'min' | 'max'
  rate: Rates
}

const { locale } = useI18n()
const lottoStore = useLottoStore()
const memberStore = useMemberStore()

const memberId = inject('memberId') as ComputedRef<string>
const member = inject('member') as ComputedRef<IMember>

const show = ref(true)
const saving = ref(false)

const displayPayRate = computed(() => {
  const data: RateTableData[] = []

  for (const lotto of lottoStore.lottos) {
    const nLocale = locale.value as keyof (typeof lottoStore.lottos)[0]['name']
    const rate = member.value.minMaxRates?.find(
      (rate) => rate.lottoId === lotto.id,
    )

    const enabled: boolean = rate?.enabled || true
    const min: Rates = rate?.min || {}
    const max: Rates = rate?.max || {}

    for (const rateName of RateName) {
      if (!min[rateName]) min[rateName] = 1
      if (!max[rateName]) max[rateName] = 1e4
    }

    data.push({
      id: rate?.id || '',
      lottoId: rate?.lottoId || lotto.id,
      name: lotto.name[nLocale],
      group: lotto.group,
      enabled,
      type: 'min',
      rate: min,
    })

    data.push({
      id: rate?.id || '',
      lottoId: rate?.lottoId || lotto.id,
      name: lotto.name[nLocale],
      group: lotto.group,
      enabled,
      type: 'max',
      rate: max,
    })
  }

  return data
})

function updateRate(data: RateTableData, name: IRateName, value: number) {
  const rateId = member.value.minMaxRates.findIndex(
    (rate) => rate.id === data.id || rate.lottoId === data.lottoId,
  )
  if (rateId === -1) {
    const rate: IMinMaxRate = {
      id: '',
      lottoId: data.lottoId,
      enabled: data.enabled,
      min: {},
      max: {},
    }

    rate[data.type][name] = value
    memberStore.updateMemberMinMaxRate(memberId.value, rate)
  } else {
    const rate = Object.assign({}, member.value.minMaxRates[rateId])
    rate[data.type][name] = value
    memberStore.updateMemberMinMaxRate(memberId.value, rate)
  }
}

async function savePayRate() {
  saving.value = true
  nextTick(() => {
    memberStore.saveMemberMinMaxRate(memberId.value).then(() => {
      saving.value = false
    })
  })
}
</script>
