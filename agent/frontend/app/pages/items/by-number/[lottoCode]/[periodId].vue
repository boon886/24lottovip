<template>
  <div class="flex flex-col gap-4">
    <div>
      <Button outlined severity="contrast" @click="closeWindow">ปิด</Button>
    </div>

    <div class="card !mb-0 !px-4 !py-2">
      <SelectLottoPeriod
        v-model="periodId"
        v-model:lotto="lottoCode"
        :closed="false"
        contained
      />
    </div>

    <BlockUI :blocked="loading">
      <Card>
        <template #content>
          <h1 class="text-xl">
            รายงานแพ้ชนะ:
            <span class="text-info">
              {{ periodName }} - {{ periodCloseAt }}
            </span>
          </h1>
          <div class="mt-4">
            <table class="table table-bordered">
              <tbody>
                <tr class="bg-sky-500">
                  <th></th>
                  <th v-for="rateName in enableRateNames" :key="rateName">
                    {{ rateName }}
                  </th>
                </tr>

                <tr>
                  <td>
                    <div class="flex justify-between">
                      <div>เดิมพัน</div>
                      <div>
                        {{ financialNumber(total.sent || 0) }}
                      </div>
                    </div>
                  </td>

                  <WinlossFinancialColumn
                    v-for="rateName in enableRateNames"
                    :key="rateName"
                    :amount="typeSummaries[rateName]?.sent || 0"
                  />
                </tr>
                <tr>
                  <td>
                    <div class="flex justify-between">
                      <div>ค่าคอม</div>
                      <div>
                        {{ financialNumber(total.discount || 0) }}
                      </div>
                    </div>
                  </td>

                  <WinlossFinancialColumn
                    v-for="rateName in enableRateNames"
                    :key="rateName"
                    :amount="typeSummaries[rateName]?.discount || 0"
                  />
                </tr>

                <tr>
                  <td>
                    <div class="flex justify-between">
                      <div>ถูกรางวัล</div>
                      <div>
                        {{ financialNumber(total.refund || 0) }}
                      </div>
                    </div>
                  </td>

                  <WinlossFinancialColumn
                    v-for="rateName in enableRateNames"
                    :key="rateName"
                    :amount="typeSummaries[rateName]?.refund || 0"
                  />
                </tr>

                <tr>
                  <td>
                    <div class="flex justify-between">
                      <div>สรุป</div>
                      <div>
                        {{ financialNumber(total.total || 0) }}
                      </div>
                    </div>
                  </td>

                  <WinlossFinancialColumn
                    v-for="rateName in enableRateNames"
                    :key="rateName"
                    :amount="typeSummaries[rateName]?.total || 0"
                  />
                </tr>

                <tr>
                  <td>จำนวนเลขที่เต็มแล้ว</td>
                  <td
                    v-for="rateName in enableRateNames"
                    :key="rateName"
                    :class="[
                      'text-center',
                      (summary[rateName]?.length ?? 0) <
                      RateSpecialConfig[rateName].maxNumbers
                        ? 'bg-green-100'
                        : 'bg-red-100',
                    ]"
                  >
                    {{ summary[rateName]?.length ?? 0 }} /
                    {{ RateSpecialConfig[rateName].maxNumbers }} /
                    {{ RateSpecialConfig[rateName].maxNumbers }}
                  </td>
                </tr>

                <tr class="bg-sky-500">
                  <td>ลำดับ</td>
                  <th v-for="rateName in enableRateNames" :key="rateName">
                    {{ rateName }}
                  </th>
                </tr>

                <tr v-for="data in showNumbers" :key="data.number">
                  <td class="text-center">{{ data.number }}</td>
                  <td
                    v-for="rateName in enableRateNames"
                    :key="rateName"
                    :class="[
                      data[rateName]
                        ? data[rateName].amount < data[rateName].limit
                          ? 'bg-green-100'
                          : 'bg-red-100'
                        : '',
                    ]"
                  >
                    <template v-if="data[rateName]">
                      <span class="text-sky-400">
                        {{ data[rateName].betnumber }}
                      </span>
                      = {{ financialNumber(data[rateName].amount) }} /
                      <span class="text-red-500">
                        {{ financialNumber(data[rateName].limit) }}
                      </span>
                    </template>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </Card>
    </BlockUI>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'winlose.title.by_type',
})

const { t, locale } = useI18n()
// const lottoStore = useLottoStore()

const lottoCode = useRouteParams<string>('lottoCode')
const periodId = useRouteParams<string>('periodId')

const title = computed(() => t('winlose.title.by_type'))

useHead({
  title,
})

const loading = ref(true)
const rawData = ref<any>(null)

const periodName = computed(() => {
  if (!rawData.value?.period) return ''

  return getName(rawData.value.period.name, locale.value)
})

const periodCloseAt = computed(() => {
  if (!rawData.value?.period) return ''

  return stringDate(rawData.value.period.closeAt)
})

const summary = computed(() => rawData.value?.summary ?? {})
const typeSummaries = computed(() => rawData.value?.typeSummaries ?? {})
const total = computed(() => rawData.value?.total ?? {})

const showNumbers = computed(() => {
  const rows: any[] = []

  const maxNumbers: number[] = []
  enableRateNames.forEach((rateName) => {
    const rateNumbers = rawData.value?.summary?.[rateName] ?? []
    maxNumbers.push(rateNumbers.length)
  })

  const maxNumber = Math.max(...maxNumbers)

  for (let i = 0; i < maxNumber; i++) {
    const row: any = {
      number: i + 1,
    }

    enableRateNames.forEach((rateName) => {
      const rateNumbers = rawData.value?.summary?.[rateName] ?? []
      const number = rateNumbers[i]

      row[rateName] = number
        ? {
            betnumber: number.betnumber,
            count: number.count,
            amount: 0,
            limit: 0,
            // amount: number.amount ?? Math.floor(Math.random() * 10),
            // limit: number.limit ?? Math.floor(Math.random() * 10),
          }
        : null
    })

    rows.push(row)
  }

  return rows
})

function closeWindow() {
  window?.close()
}

function fetchAvailable() {
  loading.value = true

  // TODO: Real fetch data
  nextTick(async () => {
    const { data } = await axios.post('/api/items/by-number', {
      product: lottoCode.value,
      period: periodId.value,
    })

    console.log(data)
    rawData.value = data
    loading.value = false
  })
}

fetchAvailable()
</script>
