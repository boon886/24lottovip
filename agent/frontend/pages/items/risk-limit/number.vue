<template>
  <div class="flex flex-col gap-4">
    <div class="flex gap-4">
      <SelectLottoPeriod
        v-model:lotto="selectedLotto"
        v-model:model-value="selectedPeriod"
        select-default
      />
    </div>

    <div class="flex gap-4">
      <RiskLimitNumberItem
        v-for="rateName of enableRateNames"
        :key="rateName"
        :rate-name="rateName"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const limitStore = useLimitStore()

const selectedLotto = ref('')
const selectedPeriod = ref('')

watch([selectedLotto, selectedPeriod], () => {
  fetchNumber()
})

function fetchNumber() {
  if (selectedLotto.value === '' || selectedPeriod.value === '') return
  limitStore.fetchNumber(selectedLotto.value, selectedPeriod.value)
}

onMounted(() => {
  fetchNumber()
})

provide('selectedLotto', selectedLotto)
provide('selectedPeriod', selectedPeriod)
</script>
