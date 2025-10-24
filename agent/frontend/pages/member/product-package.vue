<template>
  <div class="flex flex-col gap-4">
    <Card class="header-bg-amber-400">
      <template #header>จัดการ เปิด/ปิด ตลาด</template>
      <template #content>
        <FilterLotto v-model="selectedLottos" :select-all="false" />
        <FilterPayRate v-model="selectedRates" :select-all="false" />
        <FilterAgent v-model="selectedAgents" :select-all="false" />
        <FilterMember v-model="selectedMembers" :select-all="false" />

        <div class="flex gap-3 mt-3">
          <Button
            severity="success"
            label="เปิด"
            @click="submitEnabled(true)"
          />
          <Button severity="danger" label="ปิด" @click="submitEnabled(false)" />
        </div>
      </template>
    </Card>

    <Card class="header-bg-amber-400">
      <template #header>เลือกตลาดหวยเพื่อแสดงข้อมูล</template>
      <template #content>
        <div class="flex items-center gap-3">
          <div>ตลาดหวย :</div>
          <SelectLotto v-model="selectedLotto" select-default />
        </div>
      </template>
    </Card>

    <Card class="header-bg-amber-400">
      <template #header>ข้อมูลปัจจุบัน เอเย่นต์</template>
      <template #content>
        <PayRateEnableAgentTable
          v-if="selectedLotto"
          :lotto-id="selectedLotto"
        />
      </template>
    </Card>

    <Card class="header-bg-amber-400">
      <template #header>ข้อมูลปัจจุบัน สมาชิก</template>
      <template #content>
        <PayRateEnableMemberTable
          v-if="selectedLotto"
          :lotto-id="selectedLotto"
        />
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'menu.2_7',
})

const { t } = useI18n()
const agentStore = useAgentStore()
const memberStore = useMemberStore()

const title = computed(() => t('menu.2_7'))

useHead({
  title,
})

const loading = ref(false)
const selectedLotto = ref()
const selectedLottos = ref([])
const selectedRates = ref([])
const selectedAgents = ref([])
const selectedMembers = ref([])

async function submitEnabled(enable: boolean) {
  loading.value = true
  const { data } = await axios.post('/api/payrate/enable/multiple', {
    lottos: selectedLottos.value,
    rates: selectedRates.value,
    users: [...selectedAgents.value, ...selectedMembers.value],
    enable,
  })

  if (Array.isArray(data) && data.length > 0) {
    agentStore.updateAgents(data)
    memberStore.updateMembers(data)
  }

  loading.value = false
}
</script>
