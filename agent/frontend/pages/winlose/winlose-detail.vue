<template>
  <div class="flex flex-col gap-4">
    <div class="card !mb-0 !px-4 !py-2 flex gap-3 items-center">
      <h3>วันที่:</h3>
      <IconField>
        <DatePicker v-model="selectedDate" :disabled="loading" />
        <InputIcon class="mdi mdi-calendar" />
      </IconField>
    </div>

    <BlockUI :blocked="loading" class="flex flex-col gap-4">
      <Card
        v-for="category in showLottoPeriod"
        :key="category.id"
        class="header-bg-amber-400"
      >
        <template #header>{{ getName(category.name) }}</template>
        <template #content>
          <div class="grid grid-cols-4 gap-4">
            <Card v-for="period in category.items" :key="period.id">
              <template #content>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <div class="mt-3 text-xl">{{ getName(period.name) }}</div>
                    <div class="mt-3">
                      {{ stringDate(period.closeAt, true) }}
                    </div>
                  </div>
                  <div>
                    <div class="flex">
                      <span class="w-[50px] font-bold">ถือสู้:</span>
                      <span class="flex-grow text-end text-info">
                        {{ financialNumber(period.betKeep) }}
                      </span>
                    </div>
                    <div class="flex">
                      <span class="w-[50px] font-bold">ส่วนลด:</span>
                      <span class="flex-grow text-end text-danger">
                        {{ financialNumber(period.betDiscount) }}
                      </span>
                    </div>
                    <div class="flex">
                      <span class="w-[50px] font-bold">รางวัล:</span>
                      <span class="flex-grow text-end text-danger">
                        {{ financialNumber(period.betRefund) }}
                      </span>
                    </div>
                    <div class="flex">
                      <span class="w-[50px] font-bold">รวม:</span>
                      <span class="flex-grow text-end text-success">
                        {{ financialNumber(period.betTotal) }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2 mt-4">
                  <Button severity="help" @click="reportByType(period)">
                    ยอดตามประเภท
                  </Button>
                  <Button severity="success" @click="reportByNumber(period)">
                    ยอดตามเลข
                  </Button>
                  <Button severity="danger" @click="reportByMember(period)">
                    ยอดตามสมาชิก
                  </Button>
                  <Button severity="warn" @click="reportByWinning(period)">
                    ยอดตามรายการ
                  </Button>
                </div>
              </template>
            </Card>
          </div>
        </template>
      </Card>
    </BlockUI>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'

type LottoPeriodCategory = Omit<ILottoCategory, 'items'> & {
  items: ILottoPeriodWithBetAmount[]
}

definePageMeta({
  toolbar: 'menu.3_2',
})

const { t } = useI18n()
const lottoStore = useLottoStore()

const title = computed(() => t('menu.3_2'))

useHead({
  title,
})

const selectedDate = ref(new Date())
const periods = ref<ILottoPeriodWithBetAmount[]>([])
const loading = ref(true)

const showLottoPeriod = computed<LottoPeriodCategory[]>(() => {
  const categories: LottoPeriodCategory[] = []
  for (const category of lottoStore.categories) {
    const items: ILottoPeriodWithBetAmount[] = []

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

function openNewPage(url: string) {
  window.open(url, '_blank')
}

function reportByType(period: ILottoPeriod) {
  openNewPage(`/#/winlose/by-type/${period.lottoId}/${period.id}`)
}

function reportByNumber(period: ILottoPeriod) {
  openNewPage(`/#/winlose/by-number/${period.lottoId}/${period.id}`)
}

function reportByMember(period: ILottoPeriod) {
  openNewPage(`/#/winlose/by-member/${period.lottoId}/${period.id}`)
}

function reportByWinning(period: ILottoPeriod) {
  openNewPage(`/#/winlose/winning/all/${period.lottoId}/${period.id}`)
}

fetchAvailable()
</script>
