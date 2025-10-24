<template>
  <div class="card flex flex-col gap-3">
    <div class="flex items-center justify-between">
      <div class="flex gap-3 items-center">
        <div>ตลาดหวย :</div>
        <SelectLotto v-model="selectedLotto" />
      </div>
      <Button
        label="ย้อนกลับ"
        severity="secondary"
        @click="$router.push('/winlose/result')"
      />
    </div>

    <BlockUI :blocked="loading" class="flex flex-col gap-4">
      <table class="table table-bordered">
        <thead class="bg-sky-500">
          <tr>
            <th class="text-center">ตลาดหวย</th>
            <th>ชื่องวด</th>
            <th v-for="header in resultHeaders" :key="header">{{ header }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="period in showLottoPeriods" :key="period.id">
            <td>
              {{ getName(period.name) }}
            </td>
            <td class="text-center">
              {{ stringDate(period.openAt, true) }}
            </td>
            <td
              v-for="header in resultHeaders"
              :key="header"
              class="text-center"
            >
              <span v-if="!period.result">-</span>
              <span v-else-if="!period.result[header]">-</span>
              <span v-else>{{ period.result[header] }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </BlockUI>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'menu.3_3',
})

const { t } = useI18n()

const selectedLotto = useRouteParams<string>('lottoCode')

const title = computed(() => t('menu.3_3'))

useHead({
  title,
})

// const selectedLotto = ref(lottoCode.value?.toString())
const periods = ref<ILottoPeriod[]>([])
const loading = ref(true)

const showLottoPeriods = computed(() => {
  return periods.value
})

const resultHeaders = computed(() => {
  const headers: string[] = []

  for (const lotto of showLottoPeriods.value) {
    if (!lotto.result) continue

    const keys = Object.keys(lotto.result)
    for (const key of keys) {
      if (!headers.includes(key)) headers.push(key)
    }
  }

  return headers
})

watch(selectedLotto, () => {
  fetchAvailable()
})

function fetchAvailable() {
  loading.value = true

  // TODO: Real fetch data
  nextTick(async () => {
    const { data } = await axios.get('/api/report/result', {
      params: {
        lotto: selectedLotto.value,
      },
    })

    if (data.success && Array.isArray(data.periods)) {
      periods.value = data.periods
    }

    loading.value = false
  })

  // setTimeout(() => {
  //   loading.value = false
  // }, 2500)
}

fetchAvailable()
</script>
