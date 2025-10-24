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
              <thead>
                <tr class="bg-sky-500">
                  <th rowspan="2">ชื่อผู้ใช้</th>
                  <th rowspan="2">ชื่อ</th>
                  <th rowspan="2">ระดับชั้น</th>
                  <th rowspan="2">ยอดทั้งหมด</th>
                  <th colspan="4">สมาชิก</th>
                  <th colspan="4">Agent</th>
                  <th colspan="4">บริษัท</th>
                </tr>
                <tr class="bg-sky-500">
                  <th>ยอดส่งออก</th>
                  <th>ค่าคอม</th>
                  <th>ถูกรางวัล</th>
                  <th>รวม</th>

                  <th>ถือหุ้น</th>
                  <th>ค่าคอม</th>
                  <th>ถูกรางวัล</th>
                  <th>รวม</th>

                  <th>ถือหุ้น</th>
                  <th>ค่าคอม</th>
                  <th>ถูกรางวัล</th>
                  <th>รวม</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="data in showData" :key="data.name">
                  <td>{{ data.user.username }}</td>
                  <td>{{ data.user.name }}</td>
                  <td>
                    {{ data.user.role ? getName(data.user.role.name) : '-' }}
                  </td>
                  <WinlossFinancialColumn :amount="data.total.total" />

                  <WinlossFinancialColumn :amount="data.child.sent" />
                  <WinlossFinancialColumn :amount="data.child.sent" />
                  <WinlossFinancialColumn :amount="data.child.sent" />
                  <WinlossFinancialColumn :amount="data.child.sent" />

                  <WinlossFinancialColumn :amount="data.me.sent" />
                  <WinlossFinancialColumn :amount="data.me.discount" />
                  <WinlossFinancialColumn :amount="data.me.refund" />
                  <WinlossFinancialColumn :amount="data.me.total" />

                  <WinlossFinancialColumn :amount="data.parent.sent" />
                  <WinlossFinancialColumn :amount="data.parent.discount" />
                  <WinlossFinancialColumn :amount="data.parent.refund" />
                  <WinlossFinancialColumn :amount="data.parent.total" />
                </tr>
              </tbody>
              <tfoot class="border-t-2 border-slate-400">
                <tr>
                  <td colspan="3">รวม</td>
                  <WinlossFinancialColumn :amount="total.total.total" />

                  <WinlossFinancialColumn :amount="total.child.sent" />
                  <WinlossFinancialColumn :amount="total.child.sent" />
                  <WinlossFinancialColumn :amount="total.child.sent" />
                  <WinlossFinancialColumn :amount="total.child.sent" />

                  <WinlossFinancialColumn :amount="total.me.sent" />
                  <WinlossFinancialColumn :amount="total.me.discount" />
                  <WinlossFinancialColumn :amount="total.me.refund" />
                  <WinlossFinancialColumn :amount="total.me.total" />

                  <WinlossFinancialColumn :amount="total.parent.sent" />
                  <WinlossFinancialColumn :amount="total.parent.discount" />
                  <WinlossFinancialColumn :amount="total.parent.refund" />
                  <WinlossFinancialColumn :amount="total.parent.total" />
                </tr>
              </tfoot>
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
const rawData = ref<any>({})

const periodName = computed(() => {
  if (!rawData.value?.period) return ''

  return getName(rawData.value.period.name, locale.value)
})

const periodCloseAt = computed(() => {
  if (!rawData.value?.period) return ''

  return stringDate(rawData.value.period.closeAt)
})

const showData = computed(() => {
  if (!rawData.value?.summary) return []

  return Object.keys(rawData.value.summary)
    .map((key) => {
      return {
        name: key,
        ...rawData.value.summary[key],
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
})

const total = computed(() => {
  if (!rawData.value?.total)
    return {
      total: {
        total: 0,
      },
      child: {
        sent: 0,
        discount: 0,
        refund: 0,
        total: 0,
      },
      me: {
        sent: 0,
        discount: 0,
        refund: 0,
        total: 0,
      },
      parent: {
        sent: 0,
        discount: 0,
        refund: 0,
        total: 0,
      },
    }

  return rawData.value.total
})

function closeWindow() {
  window?.close()
}

function fetchAvailable() {
  loading.value = true

  // TODO: Real fetch data
  nextTick(async () => {
    const { data } = await axios.post('/api/items/by-member', {
      product: lottoCode.value,
      period: periodId.value,
    })

    rawData.value = data
    loading.value = false
  })
}

fetchAvailable()
</script>
