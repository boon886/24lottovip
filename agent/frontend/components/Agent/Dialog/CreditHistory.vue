<template>
  <Dialog
    v-model:visible="showDialog"
    modal
    :header="$t('finance.credit.history_dialog', [shownUsername])"
  >
    <DataTable :value="histories">
      <Column field="timestamp" :header="$t('history_date')">
        <template #body="{ data }">
          {{ stringToDateTime(data.timestamp) }}
        </template>
      </Column>
      <Column :header="$t('history_type')">
        <template #body>
          {{ $t('finance.topup.agent.edit_limit_credit') }}
        </template>
      </Column>
      <Column field="targetUsername" :header="$t('userform.username')" />
      <Column
        field="old_credit"
        :header="$t('finance.credit.old_credit')"
        body-style="text-align:end"
      >
        <template #body="{ data }">
          <span class="text-info">
            {{ financialNumber(data.old_credit) }}
          </span>
        </template>
      </Column>
      <Column
        field="new_credit"
        :header="$t('finance.credit.new_credit')"
        body-style="text-align:end"
      >
        <template #body="{ data }">
          <span :class="[newCreditColor(data)]">
            {{ financialNumber(data.new_credit) }}
          </span>
        </template>
      </Column>
      <Column field="actorUsername" :header="$t('history_actor')" />
    </DataTable>
  </Dialog>
</template>

<script setup lang="ts">
interface UserCreditHistory {
  id: string
  actor: string
  actorUsername: string
  target: string
  targetUsername: string
  old_credit: number
  new_credit: number
  timestamp: Date
}

const agentStore = useAgentStore()

const showDialog = ref(false)
const loading = ref(true)
const userId = ref<string>('')
const histories = ref<UserCreditHistory[]>([])

const shownUsername = computed(() => {
  const user = agentStore.getAgent(userId.value)
  if (!user) return ''
  return `${user.username} (${user.name})`
})

function show(id: string) {
  showDialog.value = true
  userId.value = id

  fetchHistory()
}

function hide() {
  showDialog.value = false
}

function fetchHistory() {
  loading.value = true

  nextTick(() => {
    axios
      .get(`/api/agent/${userId.value}/credit/history`)
      .then(({ data }) => {
        histories.value = data
      })
      .finally(() => {
        loading.value = false
      })
  })
}

function newCreditColor(data: UserCreditHistory) {
  return data.new_credit - data.old_credit > 0 ? 'text-success' : 'text-danger'
}

defineExpose({ show, hide })
</script>
