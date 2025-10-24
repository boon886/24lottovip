<template>
  <Card class="flex-1">
    <template #title>% ถือสู้</template>
    <template #content>
      <table class="table table-bordered">
        <thead>
          <tr>
            <th class="bg-sky-500 text-gray-100">รายชื่อหวย</th>
            <th class="bg-sky-500 text-gray-100">% ถือสู้</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="rate in displayRates" :key="rate.id">
            <td>{{ getName(rate.name) }}</td>
            <td>{{ decimalNumber(rate.rate) }}%</td>
          </tr>
        </tbody>
      </table>
    </template>
  </Card>
</template>

<script setup lang="ts">
defineOptions({
  name: 'HomeShareRate',
})

const auth = useAuth()
const lottoStore = useLottoStore()

const displayRates = computed(() => {
  const rates = []

  for (const lotto of lottoStore.lottos) {
    const rate = auth.user?.shareRates.find((rate) => rate.lottoId === lotto.id)

    rates.push({
      id: lotto.id,
      name: lotto.name,
      rate: rate?.receive_rate ?? 100,
    })
  }

  return rates
})
</script>
