<template>
  <div class="card">
    <h3>ค้นหาบิล</h3>
    <hr />

    <div class="flex flex-col gap-3 mb-4">
      <div class="flex items-start gap-3">
        <FilterDateRange
          v-model:start-date="startDate"
          v-model:end-date="endDate"
          align="start"
          :same-line="false"
        />

        <div class="flex items-center gap-3">
          <div>ตลาดหวย :</div>
          <SelectLotto v-model="selectedLotto" all />
        </div>

        <div class="flex items-center gap-3">
          <div>ชื่อผู้ใช้ :</div>
          <InputText v-model="username" />
        </div>

        <div class="flex items-center gap-3">
          <div>เลขที่บิล :</div>
          <InputText v-model="billNo" />
        </div>
      </div>

      <div>
        <Button :label="$t('search')" icon="pi pi-search" @click="fetchData" />
      </div>
    </div>

    <h2 class="text-xl mb-3">รายการที่ถูกยกเลิก</h2>

    <BlockUI :blocked="loading">
      <BillTable
        v-model:first-row="firstRow"
        v-model:per-page="perPage"
        :data="data"
        :total-records="totalRecords"
      />
    </BlockUI>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
const loading = ref(false)

const selectedLotto = ref<string>('all')
const username = ref<string>()
const billNo = ref<string>()
const startDate = ref(new Date())
const endDate = ref(new Date())

const perPage = ref(10)
const firstRow = ref(0)
const totalRecords = ref(0)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const data = ref<any[]>([])

watch([perPage, firstRow], () => {
  fetchData()
})

async function fetchData() {
  loading.value = true
  const start = format(startDate.value, 'yyyy-MM-dd')
  const end = format(endDate.value, 'yyyy-MM-dd')

  const { data: newData } = await axios.post('/api/bill/cancel/total', {
    startDate: start,
    endDate: end,
    lotto: selectedLotto.value === 'all' ? undefined : selectedLotto.value,
    username: username.value,
    billNo: billNo.value,
    perPage: perPage.value,
    firstRow: firstRow.value,
  })

  data.value = newData.data
  totalRecords.value = newData.total
  loading.value = false
}

fetchData()
</script>
