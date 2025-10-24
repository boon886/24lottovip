<template>
  <div class="flex flex-col gap-4">
    <Card class="header-bg-amber-400">
      <template #header>เลือกสินค้า</template>
      <template #content>
        <div class="flex items-center gap-3">
          <div>ตลาดหวย :</div>
          <SelectLotto v-model="selectedLotto" select-default />
          <Button
            severity="info"
            label="คัดลอกไปยังหวยอื่น"
            @click="openCopyDialog"
          />
        </div>
      </template>
    </Card>

    <Card class="header-bg-amber-400">
      <template #header>ขั้นต่ำ/สูงสุด</template>
      <template #content>
        <MinMaxRateTable
          v-if="selectedLotto"
          v-model:selected-user="selectedUser"
          :lotto-id="selectedLotto"
        />
      </template>
    </Card>

    <CopySettingLottoDialog
      ref="copy-dialog"
      :source="selectedLotto"
      @submit="submitCopyDialog"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'menu.2_5',
})

const { t } = useI18n()
const agentStore = useAgentStore()
const memberStore = useMemberStore()

const copyDialog = useTemplateRef('copy-dialog')

const title = computed(() => t('menu.2_5'))

useHead({
  title,
})

const selectedLotto = ref()
const selectedUser = ref([])

function openCopyDialog() {
  copyDialog.value?.show()
}

async function submitCopyDialog(value: string[]) {
  copyDialog.value?.showLoading()

  const { data } = await axios.post('/api/minmax/multiple/copy', {
    users: selectedUser.value,
    source: selectedLotto.value,
    targets: value,
  })

  if (Array.isArray(data) && data.length > 0) {
    agentStore.updateAgents(data)
    memberStore.updateMembers(data)
  }

  copyDialog.value?.hide()
}
</script>
