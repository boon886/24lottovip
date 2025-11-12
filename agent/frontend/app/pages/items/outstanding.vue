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
                        {{ financialNumber(period.betTotal ?? 0) }}
                      </span>
                    </div>
                    <div class="flex">
                      <span class="w-[60px] font-bold">ยอดรับ:</span>
                      <span class="flex-grow text-end text-success">
                        {{ financialNumber(period.me?.betKeep ?? 0) }}
                      </span>
                    </div>
                    <div class="flex">
                      <span class="w-[60px] font-bold">ยอดส่ง:</span>
                      <span class="flex-grow text-end text-danger">
                        {{ financialNumber(period.upline?.betKeep ?? 0) }}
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

const showLottoPeriod = computed<LottoPeriodCategory[]>(() => {
  const categories: LottoPeriodCategory[] = []
  
  console.log('🔄 [Outstanding] คำนวณ showLottoPeriod:', {
    categoriesCount: lottoStore.categories.length,
    periodsCount: periods.value.length
  })
  
  for (const category of lottoStore.categories) {
    const items: ILottoPeriodWithBetAmount[] = []

    for (const lotto of category.items) {
      const _periods = periods.value.filter(
        (period) => period.lottoId === lotto.id,
      )

      if (_periods.length > 0) {
        console.log(`📁 [Outstanding] Category: ${category.name}, Lotto: ${lotto.name}, Periods: ${_periods.length}`)
      }

      items.push(..._periods)
    }

    if (items.length > 0) {
      categories.push({
        ...category,
        items: items,
      })
    }
  }

  const result = categories.filter((category) => category.items.length > 0)
  console.log('✅ [Outstanding] showLottoPeriod ผลลัพธ์:', {
    categoriesWithData: result.length,
    totalItems: result.reduce((sum, cat) => sum + cat.items.length, 0)
  })
  
  return result
})

watch(selectedDate, () => {
  fetchAvailable()
})

function fetchAvailable() {
  loading.value = true

  // TODO: Real fetch data
  nextTick(async () => {
    try {
      console.log('🔍 [Outstanding] เริ่มดึงข้อมูล...')
      const { data } = await axios.get('/api/items/detail')
      
      console.log('📦 [Outstanding] Response จาก API:', {
        success: data.success,
        periodsCount: data.periods?.length || 0,
        fullResponse: data
      })
      
      if (data.success && Array.isArray(data.periods)) {
        periods.value = data.periods
        
        console.log(`✅ [Outstanding] โหลดข้อมูลสำเร็จ: ${periods.value.length} งวด`)
        
        periods.value.forEach((period, index) => {
          console.log(`📋 [Outstanding] Period #${index + 1}:`, {
            id: period.id,
            name: period.name,
            lottoId: period.lottoId,
            round: period.round,
            openAt: period.openAt,
            closeAt: period.closeAt,
            status: period.status,
            betTotal: period.betTotal,
            betKeep: period.betKeep,
            betDiscount: period.betDiscount,
            betRefund: period.betRefund,
            betSend: period.betTotal - period.betKeep,
            fullData: period
          })
        })
        
        console.log('📊 [Outstanding] สรุปข้อมูล:', {
          totalPeriods: periods.value.length,
          totalBetTotal: periods.value.reduce((sum, p) => sum + (p.betTotal || 0), 0),
          totalBetKeep: periods.value.reduce((sum, p) => sum + (p.betKeep || 0), 0),
          periodsByLotto: periods.value.reduce((acc, p) => {
            acc[p.lottoId] = (acc[p.lottoId] || 0) + 1
            return acc
          }, {} as Record<string, number>)
        })
      } else {
        console.warn('⚠️ [Outstanding] Response ไม่ถูกต้อง:', data)
      }
    } catch (error) {
      console.error('❌ [Outstanding] เกิดข้อผิดพลาด:', {
        error,
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      })
    } finally {
      loading.value = false
    }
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
