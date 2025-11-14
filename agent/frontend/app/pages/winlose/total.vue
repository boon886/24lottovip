<template>
  <div class="card">
    <h3>ค้นหาบิล</h3>
    <hr />

    <div class="flex flex-col gap-3 mb-4">
      <FilterDateRange
        v-model:start-date="startDate"
        v-model:end-date="endDate"
      />

      <div>
        <Button :label="$t('search')" icon="pi pi-search" @click="onSearch" />
      </div>

      <FilterLotto v-model="lottos" select-all />

      <FilterAgent
        v-model="agents"
        :data="filters.agents"
        :loading="loadingFilter"
        select-all
      />

      <FilterMember
        v-model="members"
        :data="filters.members"
        :loading="loadingFilter"
        select-all
      />

      <div>
        <Button :label="$t('search')" icon="pi pi-search" @click="onSearch" />
      </div>
    </div>

    <template v-if="data">
      <BlockUI :blocked="loading">
        <Card>
          <template #content>
            <Breadcrumb class="!p-0" :model="breadcrumbItems" />
          </template>
        </Card>
      </BlockUI>

      <BlockUI :blocked="loading">
        <WinlossUserTable
          class="mt-4"
          :data="data.user_summary"
          :total="data.total_user_summary"
          :user="data.user"
          @click="onClickUser"
        />
      </BlockUI>

      <BlockUI :blocked="loading">
        <WinlossProductTable
          class="mt-4"
          :data="data.product_summary"
          :total="data.total_product_summary"
          :user="data.user"
          @click="onClickProduct"
        />
      </BlockUI>
    </template>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import type { MenuItem } from 'primevue/menuitem'

definePageMeta({
  toolbar: 'menu.3_1',
})

const { t } = useI18n()
const { user } = useAuth()
const lottoStore = useLottoStore()

const title = computed(() => t('menu.3_1'))

useHead({
  title,
})

const loadingFilter = ref(true)
const loading = ref(false)
const startDate = ref(new Date())
const endDate = ref(new Date())
const lottos = ref<string[]>([])
const agents = ref<string[]>([])
const members = ref<string[]>([])
const userId = ref(user?.id)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const data = ref<any>(null)
const filters = ref<{ agents: IUser[]; members: IUser[] }>({
  agents: [],
  members: [],
})
const userStack = reactive<IUser[]>([user as IUser])

const breadcrumbItems = computed<MenuItem[]>(() =>
  userStack.map((user, index) => ({
    label: user.username,
    disabled: index === userStack.length - 1,
    async command(e) {
      e.originalEvent.preventDefault()
      userStack.splice(index + 1, userStack.length - index)
      userId.value = user.id

      loadingFilter.value = true
      loading.value = true

      await fetchFilters()
      await onSearch()
    },
  })),
)

// const activeUser = computed(() => userStack[userStack.length - 1])

async function fetchFilters() {
  loadingFilter.value = true

  const { data: newData } = await axios.post('/api/bill/filter', {
    userId: userId.value,
  })

  filters.value = newData
  loadingFilter.value = false
}

// ฟังก์ชันตรวจสอบว่ามีข้อมูลหรือไม่
function hasData(item: any): boolean {
  // ตรวจสอบว่า item มีโครงสร้างที่ถูกต้องหรือไม่
  if (!item || typeof item !== 'object') {
    return false
  }
  
  // ตรวจสอบว่า child, me, หรือ parent มีค่าอย่างน้อยหนึ่งค่าที่ไม่เป็น 0
  const downline = item.downline || {}
  const me = item.me || {}
  const upline = item.upline || {}
  
  const hasChildData = 
    (downline.bet_receive !== undefined && downline.bet_receive !== 0) ||
    (downline.bet_discount !== undefined && downline.bet_discount !== 0) ||
    (downline.bet_refund !== undefined && downline.bet_refund !== 0) ||
    (downline.bet_total !== undefined && downline.bet_total !== 0)
  
  const hasMeData = 
    (me.bet_keep !== undefined && me.bet_keep !== 0) ||
    (me.bet_discount !== undefined && me.bet_discount !== 0) ||
    (me.bet_refund !== undefined && me.bet_refund !== 0) ||
    (me.bet_total !== undefined && me.bet_total !== 0)
  
  const hasParentData = 
    (upline.bet_keep !== undefined && upline.bet_keep !== 0) ||
    (upline.bet_discount !== undefined && upline.bet_discount !== 0) ||
    (upline.bet_refund !== undefined && upline.bet_refund !== 0) ||
    (upline.bet_total !== undefined && upline.bet_total !== 0)
  
  const result = hasChildData || hasMeData || hasParentData
  console.log('🔍 [hasData] item:', item, 'result:', result, { hasChildData, hasMeData, hasParentData })
  
  return result
}

// ฟังก์ชันแปลงข้อมูลจาก API ใหม่ให้เป็นรูปแบบที่ component ต้องการ
function transformApiData(apiData: any) {
  const { byChilds, byLottos } = apiData

  // กรองเฉพาะ byChilds ที่มีข้อมูล
  const filteredByChilds = byChilds.filter((item: any) => hasData(item))

  // แปลง byChilds เป็น user_summary (เฉพาะที่มีข้อมูล)
  const userSummary = filteredByChilds.map((item: any) => {
    return {
      user: filters.value.agents
        .concat(filters.value.members)
        .find((u) => u.id === item.childId) || { id: item.childId },
      child: {
        sent: item.downline.bet_receive, // bet_receive เป็นค่าติดลบอยู่แล้ว
        discount: item.downline.bet_discount,
        refund: item.downline.bet_refund,
        total: item.downline.bet_total,
      },
      me: {
        sent: item.me.bet_keep,
        discount: item.me.bet_discount,
        refund: item.me.bet_refund,
        total: item.me.bet_total,
      },
      parent: {
        sent: item.upline.bet_keep,
        discount: item.upline.bet_discount,
        refund: item.upline.bet_refund,
        total: item.upline.bet_total,
      },
      total: {
        // collect = ยอดพนันทั้งหมด = bet_keep (me) + bet_receive (downline, เป็นค่าติดลบ) + bet_keep (upline)
        collect: item.me.bet_keep + Math.abs(item.downline.bet_receive) + item.upline.bet_keep,
        net: item.me.bet_total + item.downline.bet_total + item.upline.bet_total,
      },
    }
  })

  // คำนวณ total_user_summary
  const totalUserSummary = userSummary.reduce(
    (acc: any, item: any) => {
      acc.child.sent += item.child.sent
      acc.child.discount += item.child.discount
      acc.child.refund += item.child.refund
      acc.child.total += item.child.total
      acc.me.sent += item.me.sent
      acc.me.discount += item.me.discount
      acc.me.refund += item.me.refund
      acc.me.total += item.me.total
      acc.parent.sent += item.parent.sent
      acc.parent.discount += item.parent.discount
      acc.parent.refund += item.parent.refund
      acc.parent.total += item.parent.total
      acc.total.collect += item.total.collect
      acc.total.net += item.total.net
      return acc
    },
    {
      child: { sent: 0, discount: 0, refund: 0, total: 0 },
      me: { sent: 0, discount: 0, refund: 0, total: 0 },
      parent: { sent: 0, discount: 0, refund: 0, total: 0 },
      total: { collect: 0, net: 0 },
    }
  )

  // Debug: ตรวจสอบข้อมูลจาก API
  console.log('🔍 [transformApiData] byLottos from API:', byLottos)
  console.log('🔍 [transformApiData] byLottos type:', typeof byLottos, Array.isArray(byLottos))
  console.log('🔍 [transformApiData] byLottos length:', byLottos?.length || 0)
  
  // ตรวจสอบว่า byLottos เป็น array หรือไม่
  if (!Array.isArray(byLottos)) {
    console.error('❌ [transformApiData] byLottos is not an array!', byLottos)
    return {
      user_summary: [],
      total_user_summary: {
        child: { sent: 0, discount: 0, refund: 0, total: 0 },
        me: { sent: 0, discount: 0, refund: 0, total: 0 },
        parent: { sent: 0, discount: 0, refund: 0, total: 0 },
        total: { collect: 0, net: 0 },
      },
      product_summary: [],
      total_product_summary: {
        child: { sent: 0, discount: 0, refund: 0, total: 0 },
        me: { sent: 0, discount: 0, refund: 0, total: 0 },
        parent: { sent: 0, discount: 0, refund: 0, total: 0 },
        total: { collect: 0, net: 0 },
      },
      user: userStack[userStack.length - 1] as IUser,
    }
  }
  
  // กรองเฉพาะ byLottos ที่มีข้อมูล
  const filteredByLottos = byLottos.filter((item: any) => {
    if (!item || typeof item !== 'object') {
      console.warn('⚠️ [transformApiData] Invalid item:', item)
      return false
    }
    const hasDataResult = hasData(item)
    console.log('🔍 [transformApiData] Checking lottoId:', item.lottoId, 'hasData:', hasDataResult, 'item:', item)
    return hasDataResult
  })
  
  console.log('🔍 [transformApiData] filteredByLottos length:', filteredByLottos.length)
  console.log('🔍 [transformApiData] filteredByLottos:', filteredByLottos)

  // แปลง byLottos เป็น product_summary (เฉพาะที่มีข้อมูล)
  const productSummary = filteredByLottos.map((item: any) => {
    // หาข้อมูล lotto จาก lottoStore
    const lotto = lottoStore.lottos.find((l) => l.id === item.lottoId) || {
      id: item.lottoId,
      name: { th: 'ไม่พบข้อมูล', en: 'Not found' },
    } as ILotto

    return {
      product: lotto,
      child: {
        sent: item.downline.bet_receive,
        discount: item.downline.bet_discount,
        refund: item.downline.bet_refund,
        total: item.downline.bet_total,
      },
      me: {
        sent: item.me.bet_keep,
        discount: item.me.bet_discount,
        refund: item.me.bet_refund,
        total: item.me.bet_total,
      },
      parent: {
        sent: item.upline.bet_keep,
        discount: item.upline.bet_discount,
        refund: item.upline.bet_refund,
        total: item.upline.bet_total,
      },
      total: {
        // collect = ยอดพนันทั้งหมด = bet_keep (me) + bet_receive (downline, เป็นค่าติดลบ) + bet_keep (upline)
        collect: item.me.bet_keep + Math.abs(item.downline.bet_receive) + item.upline.bet_keep,
        net: item.me.bet_total + item.downline.bet_total + item.upline.bet_total,
      },
    }
  })
  
  console.log('🔍 [transformApiData] productSummary length:', productSummary.length)
  console.log('🔍 [transformApiData] productSummary:', productSummary)

  // คำนวณ total_product_summary
  const totalProductSummary = productSummary.reduce(
    (acc: any, item: any) => {
      acc.child.sent += item.child.sent
      acc.child.discount += item.child.discount
      acc.child.refund += item.child.refund
      acc.child.total += item.child.total
      acc.me.sent += item.me.sent
      acc.me.discount += item.me.discount
      acc.me.refund += item.me.refund
      acc.me.total += item.me.total
      acc.parent.sent += item.parent.sent
      acc.parent.discount += item.parent.discount
      acc.parent.refund += item.parent.refund
      acc.parent.total += item.parent.total
      acc.total.collect += item.total.collect
      acc.total.net += item.total.net
      return acc
    },
    {
      child: { sent: 0, discount: 0, refund: 0, total: 0 },
      me: { sent: 0, discount: 0, refund: 0, total: 0 },
      parent: { sent: 0, discount: 0, refund: 0, total: 0 },
      total: { collect: 0, net: 0 },
    }
  )

  return {
    user_summary: userSummary,
    total_user_summary: totalUserSummary,
    product_summary: productSummary,
    total_product_summary: totalProductSummary,
    user: userStack[userStack.length - 1] as IUser,
  }
}

async function onSearch() {
  loading.value = true
  const start = format(startDate.value, 'yyyy-MM-dd')
  const end = format(endDate.value, 'yyyy-MM-dd')

  const { data: newData } = await axios.post('/api/bill/winlose/totalnew', {
    startDate: start,
    endDate: end,
    lottos: lottos.value,
    childs: [...agents.value, ...members.value],
    userId: userId.value,
  })

  // แปลงข้อมูลจาก API ใหม่ให้เป็นรูปแบบที่ component ต้องการ
  const transformedData = transformApiData(newData)
  
  // Debug: ตรวจสอบข้อมูลที่ส่งไปยัง component
  console.log('🔍 [onSearch] byLottos from API:', newData.byLottos)
  console.log('🔍 [onSearch] product_summary length:', transformedData.product_summary.length)
  console.log('🔍 [onSearch] product_summary:', transformedData.product_summary)
  
  data.value = transformedData
  loading.value = false
}

async function onClickUser(user: IUser) {
  userStack.push(user)
  userId.value = user.id

  loadingFilter.value = true
  loading.value = true

  await fetchFilters()
  await onSearch()
}

async function onClickProduct(product: ILotto) {
  lottos.value = [product.id]

  loading.value = true

  await onSearch()
}

// ตรวจสอบว่า lottoStore มีข้อมูลหรือไม่ ถ้าไม่มีให้ fetch
if (lottoStore.lottos.length === 0) {
  lottoStore.fetchCategories()
}

fetchFilters()
</script>
