<template>
  <div class="card">
    <div class="flex items-center justify-between">
      <div></div>

      <div class="flex items-center gap-4">
        <div>ค้นหา:</div>
        <InputText v-model="search" />
      </div>
    </div>
    <DataTable
      :value="filteredHistory"
      paginator
      :rows="10"
      :rows-per-page-options="[10, 15, 20, 40]"
      table-style="min-width: 50rem"
    >
      <Column field="timestamp" header="วันที่ทำรายการ" style="width: 25%">
        <template #body="{ data }">
          {{ stringToDateTime(data.timestamp) }}
        </template>
      </Column>
      <Column
        field="targetRole.level"
        header="ระดับ"
        body-class="!text-center"
        :pt="{
          columnHeaderContent: {
            class: 'justify-center',
          },
        }"
      >
        <template #body="{ data }">
          {{ data.targetRole ? getName(data.targetRole.name) : '-' }}
        </template>
      </Column>
      <Column
        field="targetUsername"
        header="ชื่อผู้ใช้"
        body-class="!text-center"
        :pt="{
          columnHeaderContent: {
            class: 'justify-center',
          },
        }"
      />
      <Column
        field="targetName"
        header="ชื่อลูกค้า"
        body-class="!text-center"
        :pt="{
          columnHeaderContent: {
            class: 'justify-center',
          },
        }"
      />
      <Column
        field="change_credit"
        header="โอนยอด"
        style="width: 25%"
        body-class="!text-right"
        :pt="{
          columnHeaderContent: {
            class: 'justify-center',
          },
        }"
      >
        <template #body="{ data }">
          <span
            :class="data.change_credit >= 0 ? 'text-success' : 'text-danger'"
          >
            {{ financialNumber(data.change_credit) }}
          </span>
        </template>
      </Column>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
type TransferHistory = {
  target: string
  targetUsername: string
  targetName: string
  targetRole?: IRole
  old_credit: number
  new_credit: number
  change_credit: number
  note: string
  timestamp: string
}

const { t, locale } = useI18n()

const title = computed(() => t('menu.4_2'))

useHead({
  title,
})

definePageMeta({
  toolbar: 'menu.4_2',
})

const search = ref('')
const history = ref<TransferHistory[]>([])

const filteredHistory = computed(() => {
  return history.value.filter((h) => {
    if (search.value === '') return true
    return (
      h.targetName.includes(search.value) ||
      h.targetUsername.includes(search.value)
    )
  })
})

async function fetchHistory() {
  const { data } = await axios.get<TransferHistory[]>(
    '/api/finance/transfer-history',
  )

  if (Array.isArray(data)) {
    history.value = data
  }
}

onMounted(() => {
  fetchHistory()
})
</script>
