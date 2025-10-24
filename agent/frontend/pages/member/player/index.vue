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
            <span>{{ $t('player.list.title') }}</span>
            <Button
              as="router-link"
              to="/member/player/create"
              icon="pi pi-plus"
              :label="$t('player.list.create')"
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
          :value="memberStore.members"
          :global-filter-fields="['username', 'name']"
          show-gridlines
        >
          <Column field="level" :header="$t('player.list.level')">
            <template #body>Member</template>
          </Column>
          <Column field="username" :header="$t('userform.username')"></Column>
          <Column field="name" :header="$t('player.list.name')"></Column>
          <Column field="credit" :header="$t('player.list.credit')">
            <template #body="{ data }">
              {{ financialNumber(data.usedCredit) }}/{{
                financialNumber(data.totalCredit)
              }}
            </template>
          </Column>
          <Column field="balance" :header="$t('player.list.balance')">
            <template #body="{ data }">
              {{ financialNumber(data.remainCredit) }}
            </template>
          </Column>
          <Column field="actions" :header="$t('player.list.actions')">
            <template #body="{ data }">
              <MemberUserTableActionColumn :user="data" />
            </template>
          </Column>
          <Column field="createdAt" :header="$t('player.list.createdAt')">
            <template #body="{ data }">
              {{ stringToDateTime(data.createdAt) }}
            </template>
          </Column>
          <Column field="status" :header="$t('player.list.status')">
            <template #body="{ data }">
              <Badge :value="$t(`player.status.${data.status}`)" />
            </template>
          </Column>
          <Column
            field="change_status"
            :header="$t('player.list.change_status')"
          >
            <template #body="{ data }">
              <MemberUserTableChangeStatusColumn :user="data" />
            </template>
          </Column>

          <template #empty>
            <div class="text-center">{{ $t('player.list.empty') }}</div>
          </template>
        </DataTable>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { FilterMatchMode } from '@primevue/core/api'

const auth = useAuth()
const memberStore = useMemberStore()

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
})
</script>
