<template>
  <div class="flex items-center justify-between mb-3">
    <div class="flex gap-1">
      <Button
        icon="fa-solid fa-circle-plus"
        :label="$t('finance.topup.deposit_all')"
      />
      <Button
        icon="fa-solid fa-circle-minus"
        :label="$t('finance.topup.withdraw_all')"
      />
      <Button
        icon="fa-solid fa-arrow-right-arrow-left"
        :label="$t('finance.topup.adjust_all_credit_limit')"
      />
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
    :value="memberStore.members"
    :rows="10"
    data-key="id"
    paginator
    show-gridlines
  >
    <Column selection-mode="multiple" header-style="width: 3rem"></Column>
    <Column field="username" :header="$t('userform.username')" />
    <Column :field="`role.name.${locale}`" :header="$t('player.list.level')">
      <template #body>
        {{ $t('userType.member') }}
      </template>
    </Column>
    <Column field="name" :header="$t('player.list.name')" />
    <Column field="balance" :header="$t('finance.topup.member_credit_limit')" />
    <Column
      field="balance"
      :header="$t('finance.topup.edit_member_credit_limit')"
    />
    <Column field="credit" :header="$t('finance.topup.available_credit')" />
    <Column field="limit" :header="$t('finance.topup.outstanding_credit')" />
    <Column field="a" :header="$t('finance.topup.deposit_withdraw')">
      <template #body="">
        <Button icon="fa-solid fa-circle-plus" size="large" text rounded />
        <Button
          icon="fa-solid fa-circle-minus"
          size="large"
          severity="danger"
          text
          rounded
        />
      </template>
    </Column>
    <Column field="b" :header="$t('finance.topup.adjust_credit_limit')" />
    <Column field="report" :header="$t('finance.topup.report')">
      <template #body="{ data }">
        <Button
          size="small"
          icon="pi pi-list"
          :label="$t('finance.topup.report')"
          @click="userReportDialog?.show(data.id)"
        />
      </template>
    </Column>

    <template #empty>
      <div class="text-center">{{ $t('member.empty') }}</div>
    </template>
  </DataTable>
</template>

<script setup lang="ts">
import type { FinanceDialogUserReport } from '#build/components'
import { FilterMatchMode } from '@primevue/core/api'

defineOptions({
  name: 'FinanceTopupMemberTable',
})

const { locale } = useI18n()
const memberStore = useMemberStore()

const userReportDialog =
  inject<InstanceType<typeof FinanceDialogUserReport>>('user-report-dialog')

const selection = ref()
const filters = ref({
  username: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

onMounted(() => {
  Promise.all([memberStore.fetchMembers()])
})
</script>
