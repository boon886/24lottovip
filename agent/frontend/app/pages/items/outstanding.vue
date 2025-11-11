<template>
  <div class="flex flex-col gap-4">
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
                      <span class="w-[60px] font-bold">ยอดรวม:</span>
                      <span class="flex-grow text-end text-info">
                        {{ financialNumber(period.betTotal) }}
                      </span>
                    </div>
                    <div class="flex">
                      <span class="w-[60px] font-bold">ยอดรับ:</span>
                      <span class="flex-grow text-end text-success">
                        {{ financialNumber(period.betKeep) }}
                      </span>
                    </div>
                    <div class="flex">
                      <span class="w-[60px] font-bold">ยอดส่ง:</span>
                      <span class="flex-grow text-end text-danger">
                        {{ financialNumber(period.betTotal - period.betKeep) }}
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
  toolbar: 'menu.1_2',
})

const { t } = useI18n()
const lottoStore = useLottoStore()

const title = computed(() => t('menu.1_2'))

useHead({
  title,
})

const selectedDate = ref(new Date())
const periods = ref<ILottoPeriodWithBetAmount[]>([])
const loading = ref(true)
const { public: publicConfig } = useRuntimeConfig()
const apiBase = publicConfig.API_BASE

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
    console.log('url--->', `${apiBase}/items/detail`)
    const { data } = await axios.get(`${apiBase}/items/detail`)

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
  openNewPage(`/#/items/by-type/${period.lottoId}/${period.id}`)
}

function reportByNumber(period: ILottoPeriod) {
  openNewPage(`/#/items/by-number/${period.lottoId}/${period.id}`)
}

function reportByMember(period: ILottoPeriod) {
  openNewPage(`/#/items/by-member/${period.lottoId}/${period.id}`)
}

function reportByWinning(period: ILottoPeriod) {
  openNewPage(`/#/items/outstanding-item/${period.lottoId}/${period.id}`)
}

fetchAvailable()
</script>
