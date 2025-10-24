<template>
  <div class="card">
    <h3>ค้นหาบิล</h3>
    <hr />

    <div class="flex flex-col gap-3 mb-4">
      <div class="flex items-center gap-3">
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
const loading = ref(false)
const selectedLotto = ref<string>('all')
const username = ref<string>()
const billNo = ref<string>()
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

  const { data: newData } = await axios.post('/api/bill/open/total', {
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
