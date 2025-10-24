<template>
  <Card class="flex-1">
    <template #title>อัตราจ่าย / ส่วนลด / แทงต่ำสุด / แทงสูงสุด</template>
    <template #content>
      <div class="">
        <div>
          <SelectLotto v-model="selectedLotto" select-default />
        </div>

        <BlockUI :blocked="loading">
          <table>
            <thead>
              <tr>
                <td>ชื่ออัตราจ่าย</td>
                <td v-for="rateName in enableRateNames" :key="rateName">
                  {{ rateName }}
                </td>
              </tr>
            </thead>
          </table>
        </BlockUI>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
defineOptions({
  name: 'HomeReceiveRate',
})

type PayRateConfig = {
  rateId: string
  pay: number
  discount: number
  min: number
  max: number
}

const selectedLotto = ref()
const loading = ref(true)
const rates = ref<PayRateConfig[]>([])

watch(selectedLotto, fetchRates, { immediate: true })

async function fetchRates() {
  loading.value = true

  try {
    const { data } = await axios.post('/api/user/rates', {
      lottoId: selectedLotto.value?.id,
    })

    rates.value = data
  } catch (e) {}

  loading.value = false
}

fetchRates()
</script>
