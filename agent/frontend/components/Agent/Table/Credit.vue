<template>
  <div class="flex items-center justify-between mb-3">
    <div></div>

    <div class="flex items-center gap-3">
      <span>{{ $t('search') }}:</span>
      <InputText
        v-model="filters.username.value"
        :placeholder="$t('userform.username')"
      />
    </div>
  </div>

  <DataTable
    v-model:filters="filters"
    :value="agentStore.agents"
    :rows="10"
    data-key="id"
    paginator
    show-gridlines
  >
    <Column field="username" :header="$t('userform.username')" />
    <Column :field="`role.name.${locale}`" :header="$t('agent.list.level')" />
    <Column field="name" :header="$t('agent.list.name')" />
    <Column
      field="credit"
      :header="$t('finance.topup.agent.available_credit')"
      body-style="text-align:end"
    >
      <template #body="{ data }">
        {{ financialNumber(data.remainCredit) }}
      </template>
    </Column>
    <Column
      field="limit"
      :header="$t('finance.topup.agent.limit_credit')"
      body-style="text-align:end"
    >
      <template #body="{ data }">
        {{ financialNumber(data.totalCredit) }}
      </template>
    </Column>
    <Column
      field="edit_limit"
      :header="$t('finance.topup.agent.edit_limit_credit')"
    >
      <template #body="{ data }">
        <AgentTableCreditEdit :user="data" />
      </template>
    </Column>
    <Column
      field="report"
      :header="$t('finance.topup.agent.edit_limit_credit_history')"
    >
      <template #body="{ data }">
        <Button
          fluid
          size="small"
          icon="pi pi-list"
          :label="$t('history')"
          @click="userCreditHistoryDialog?.show(data.id)"
        />
      </template>
    </Column>

    <template #empty>
      <div class="text-center">{{ $t('agent.empty') }}</div>
    </template>
  </DataTable>

  <AgentDialogCreditHistory ref="userCreditHistoryDialog" />
</template>

<script setup lang="ts">
import type { AgentDialogCreditHistory } from '#build/components'
import { FilterMatchMode } from '@primevue/core/api'

const { locale } = useI18n()
const agentStore = useAgentStore()

const userCreditHistoryDialog = useTemplateRef<
  InstanceType<typeof AgentDialogCreditHistory>
>('userCreditHistoryDialog')

const filters = ref({
  username: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

onMounted(() => {
  Promise.all([agentStore.fetchAgents()])
})
</script>
