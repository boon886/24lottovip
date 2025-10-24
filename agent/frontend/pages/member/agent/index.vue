<template>
  <div class="flex flex-col gap-3">
    <Card>
      <template #content>
        {{ auth.user?.username }}
      </template>
    </Card>

    <Card>
      <template #title>
        <div class="flex justify-between">
          <div class="flex gap-3 items-center">
            <span>{{ $t('agent.list.title') }}</span>
            <Button
              as="router-link"
              to="/member/agent/create"
              icon="pi pi-plus"
              :label="$t('agent.list.create')"
            />
          </div>

          <div class="flex gap-3 items-center">
            <span>{{ $t('search') }}:</span>
            <InputText
              v-model="filters['global'].value"
              name="search"
              placeholder="ชื่อผู้ใช้ หรือชื่อลูกค้า"
            />
          </div>
        </div>
      </template>
      <template #content>
        <DataTable
          v-model:filters="filters"
          :value="agentStore.agents"
          :global-filter-fields="['username', 'name']"
          show-gridlines
        >
          <Column field="level" :header="$t('agent.list.level')">
            <template #body="{ data }">
              {{ data.role?.name[locale] || '-' }}
            </template>
          </Column>
          <Column field="username" :header="$t('userform.username')"></Column>
          <Column field="name" :header="$t('agent.list.name')"></Column>
          <Column field="credit" :header="$t('agent.list.credit')">
            <template #body="{ data }">
              {{ financialNumber(data.usedCredit) }}/{{
                financialNumber(data.totalCredit)
              }}
            </template>
          </Column>
          <Column field="balance" :header="$t('agent.list.balance')">
            <template #body="{ data }">
              {{ financialNumber(data.remainCredit) }}
            </template>
          </Column>
          <Column field="actions" :header="$t('agent.list.actions')">
            <template #body="{ data }">
              <AgentUserTableActionColumn :user="data" />
            </template>
          </Column>
          <Column field="createdAt" :header="$t('agent.list.createdAt')">
            <template #body="{ data }">
              {{ stringToDateTime(data.createdAt) }}
            </template>
          </Column>
          <Column field="status" :header="$t('agent.list.status')">
            <template #body="{ data }">
              <Badge :value="$t(`agent.status.${data.status}`)" />
            </template>
          </Column>
          <Column
            field="change_status"
            :header="$t('agent.list.change_status')"
          >
            <template #body="{ data }">
              <AgentUserTableChangeStatusColumn :user="data" />
            </template>
          </Column>

          <template #empty>
            <div class="text-center">{{ $t('agent.list.empty') }}</div>
          </template>
        </DataTable>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { FilterMatchMode } from '@primevue/core/api'

const { locale } = useI18n()
const auth = useAuth()
const agentStore = useAgentStore()

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
})
</script>
