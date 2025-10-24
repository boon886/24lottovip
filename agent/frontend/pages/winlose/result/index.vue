<template>
  <div class="card flex flex-col gap-3">
    <div class="flex gap-3 items-center">
      <Button
        :disabled="loading"
        severity="info"
        icon="fa-solid fa-arrow-left"
        @click="goYesterday"
      />
      <IconField>
        <DatePicker v-model="selectedDate" :disabled="loading" />
        <InputIcon class="mdi mdi-calendar" />
      </IconField>
      <Button
        :disabled="loading"
        severity="info"
        icon="fa-solid fa-arrow-right"
        @click="goTomorrow"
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
          <template v-for="category in showLottoPeriod" :key="category.id">
            <tr class="bg-gray-200">
              <td colspan="99">
                {{ getName(category.name) }}
              </td>
            </tr>
            <tr v-for="period in category.items" :key="period.id">
              <td>
                <NuxtLink
                  :to="`/winlose/result/${period.lottoId}`"
                  class="text-sky-500 hover:text-sky-600"
                >
                  {{ getName(period.name) }}
                </NuxtLink>
              </td>
              <td class="text-center">
                {{ stringDate(selectedDate, true) }}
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
          </template>
        </tbody>
      </table>
    </BlockUI>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import { addDays } from 'date-fns/addDays'
import { subDays } from 'date-fns/subDays'

type LottoPeriodCategory = Omit<ILottoCategory, 'items'> & {
  items: ILottoPeriod[]
}

definePageMeta({
  toolbar: 'menu.3_3',
})

const { t } = useI18n()
const lottoStore = useLottoStore()

const title = computed(() => t('menu.3_3'))

useHead({
  title,
})

const selectedDate = ref(new Date())
const periods = ref<ILottoPeriod[]>([])
const loading = ref(true)

const showLottoPeriod = computed<LottoPeriodCategory[]>(() => {
  const categories: LottoPeriodCategory[] = []
  for (const category of lottoStore.categories) {
    const items: ILottoPeriod[] = []

    for (const lotto of category.items) {
      const _periods = periods.value.filter(
        (period) => period.lottoId === lotto.id,
      )

      items.push(..._periods)
    }

    categories.push({
      ...category,
      items: items,
    })
  }

  return categories.filter((category) => category.items.length > 0)
})

const resultHeaders = computed(() => {
  const headers: string[] = []

  for (const category of showLottoPeriod.value) {
    for (const lotto of category.items) {
      if (!lotto.result) continue

      const keys = Object.keys(lotto.result)
      for (const key of keys) {
        if (!headers.includes(key)) headers.push(key)
      }
    }
  }

  return headers
})

watch(selectedDate, () => {
  fetchAvailable()
})

function fetchAvailable() {
  loading.value = true

  // TODO: Real fetch data
  nextTick(async () => {
    const { data } = await axios.get('/api/report/detail', {
      params: {
        t: format(selectedDate.value, 'yyyy-MM-dd'),
      },
    })

    if (data.success && Array.isArray(data.periods)) {
      periods.value = data.periods
    }

    loading.value = false
  })
}

function goYesterday() {
  selectedDate.value = subDays(selectedDate.value, 1)
}

function goTomorrow() {
  selectedDate.value = addDays(selectedDate.value, 1)
}

fetchAvailable()
</script>
