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
    includeOpen: true, // เพิ่ม parameter เพื่อดึงข้อมูล OPEN period ด้วย
  })

  data.value = newData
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

fetchFilters()
</script>
