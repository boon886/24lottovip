<template>
  <div class="flex items-center justify-between mb-3">
    <div>
      <Button :label="$t('finance.topup.transfer_full')" @click="transferFull()" />
    </div>

    <div class="flex items-center gap-3">
      <span>{{ $t('search') }}:</span>
      <InputText
        v-model="filters.username.value"
        :placeholder="$t('userform.username')"
      />
    </div>
  </div>

  <DataTable
    v-model:selection="selection"
    v-model:filters="filters"
    :value="agentStore.agents"
    :rows="10"
    data-key="id"
    paginator
    show-gridlines
  >
    <Column
      selection-mode="multiple"
      header-style="width: 3rem"
      headerClass="!bg-sky-500"
      :pt="{ columnHeaderContent: { class: 'justify-center' } }"
    ></Column>
    <Column
      field="username"
      :header="$t('userform.username')"
      headerClass="!bg-sky-500 !text-white"
      bodyClass="!text-center"
      :pt="{ columnHeaderContent: { class: 'justify-center' } }"
    />
    <Column
      :field="`role.name.${locale}`"
      :header="$t('agent.list.level')"
      headerClass="!bg-sky-500 !text-white"
      bodyClass="!text-center"
      :pt="{ columnHeaderContent: { class: 'justify-center' } }"
    >
      <template #body="{ data }">
        {{ data.role ? getName(data.role.name) : '-' }}
      </template>
    </Column>
    <Column
      field="name"
      :header="$t('agent.list.name')"
      headerClass="!bg-sky-500 !text-white"
      bodyClass="!text-center"
      :pt="{ columnHeaderContent: { class: 'justify-center' } }"
    />
    <Column
      field="remainCredit"
      :header="`งบดุล`"
      headerClass="!bg-sky-500 !text-white"
      bodyClass="!text-right"
      :pt="{ columnHeaderContent: { class: 'justify-center' } }"
    >
      <template #body="{ data }">
        <div class="flex items-center gap-4 justify-end">
          <FinancialNumberWithFeedback
            :amount="data.remainCredit"
            positive-color="info"
          />
          <Button
            size="small"
            severity="success"
            icon="pi pi-arrow-right-arrow-left"
            outlined
            :label="`โอนยอด`"
            @click="transferFull(data.id)"
          />
        </div>
      </template>
    </Column>
    <Column
      field="usedCredit"
      :header="`เครดิตที่เหลืออยู่`"
      headerClass="!bg-sky-500 !text-white"
      bodyClass="!text-right"
      :pt="{ columnHeaderContent: { class: 'justify-center' } }"
    >
      <template #body="{ data }">
        {{ financialNumber(data.totalCredit - data.usedCredit) }}
      </template>
    </Column>
    <Column
      field="totalCredit"
      :header="`เครดิตจำกัด`"
      headerClass="!bg-sky-500 !text-white"
      bodyClass="!text-right"
      :pt="{ columnHeaderContent: { class: 'justify-center' } }"
    >
      <template #body="{ data }">
        {{ financialNumber(data.totalCredit) }}
      </template>
    </Column>
    <Column
      field="report"
      :header="$t('finance.topup.report')"
      headerClass="!bg-sky-500 !text-white"
      bodyClass="!text-center"
      :pt="{ columnHeaderContent: { class: 'justify-center' } }"
    >
      <template #body="{ data }">
        <Button
          size="small"
          severity="info"
          icon="pi pi-list"
          outlined
          :label="$t('finance.topup.report')"
          @click="userReportDialog?.show(data.id)"
        />
      </template>
    </Column>

    <template #empty>
      <div class="text-center">{{ $t('agent.empty') }}</div>
    </template>
  </DataTable>
</template>

<script setup lang="ts">
import type { FinanceDialogUserReport } from '#build/components'
import { FilterMatchMode } from '@primevue/core/api'
import FinancialNumberWithFeedback from '~/components/FinancialNumberWithFeedback.vue'

defineOptions({
  name: 'FinanceTopupAgentTable',
})

const { locale, t } = useI18n()
const toast = useToast()
const confirm = useConfirm()
const authStore = useAuth()
const agentStore = useAgentStore()

const userReportDialog =
  inject<InstanceType<typeof FinanceDialogUserReport>>('user-report-dialog')

const selection = ref<IAgent[]>([])
const filters = ref({
  username: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

function transferFull(id?: string) {
  if (!id && selection.value.length === 0) {
    toast.add({
      severity: 'warn',
      summary: 'Warning',
      detail: t('finance.select_one_agent'),
      life: 3000,
    })
    return
  }

  const agentIds = id ? [id] : selection.value.map((agent) => agent.id)
  console.log('Transferring full credit to agents:', agentIds)

  confirm.require({
    message: `Are you sure you want to transfer full credit to the selected agent(s)?`,
    header: 'Confirm Transfer Full Credit',
    icon: 'pi pi-exclamation-triangle',
    accept: () => {

      axios.post('/api/finance/agent/adjust-full-credit', { agentIds }).then(({ data }) => {
        selection.value = []

        if (data.success && data.data) {
          agentStore.updateAgents(data.data)
          authStore.fetch()
        }

        toast.add({
          severity: 'success',
          summary: 'Success',
          detail: `โอนยอดให้เอเย่นสำเร็จ ${agentIds.length} ราย!`,
          life: 3000,
        })
      })
      .catch((error) => {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: `โอนยอดไม่สำเร็จ! (${error.message})`,
          life: 3000,
        })
      })
    },
  })
}

onMounted(() => {
  Promise.all([agentStore.fetchAgents()])
})
</script>
