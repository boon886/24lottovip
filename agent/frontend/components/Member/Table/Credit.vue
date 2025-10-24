<template>
  <div class="flex items-center justify-between mb-3">
    <div class="flex gap-1">
      <!-- <Button
        icon="fa-solid fa-circle-plus"
        :label="$t('finance.topup.deposit_all')"
      />
      <Button
        severity="danger"
        icon="fa-solid fa-circle-minus"
        :label="$t('finance.topup.withdraw_all')"
      />
      <Button
        severity="help"
        icon="fa-solid fa-arrow-right-arrow-left"
        :label="$t('finance.topup.adjust_all_credit_limit')"
      /> -->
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
    <Column
      field="balance"
      :header="$t('finance.topup.member_credit_limit')"
      body-style="textAlign:right"
    >
      <template #body="{ data }">
        {{ financialNumber(data.totalCredit) }}
      </template>
    </Column>
    <Column
      field="balance"
      :header="$t('finance.topup.edit_member_credit_limit')"
    >
      <template #body="{ data }">
        <MemberTableCreditEdit :user="data" />
      </template>
    </Column>
    <Column
      field="credit"
      :header="$t('finance.topup.available_credit')"
      body-style="textAlign:right"
    >
      <template #body="{ data }">
        {{ financialNumber(data.remainCredit) }}
      </template>
    </Column>
    <Column
      field="limit"
      :header="$t('finance.topup.outstanding_credit')"
      body-style="textAlign:right"
    >
      <template #body="{ data }">
        {{ financialNumber(data.usedCredit) }}
      </template>
    </Column>
    <Column field="a" :header="$t('finance.topup.deposit_withdraw')">
      <template #body="{ data }">
        <MemberTableCreditWithdrawDeposit :user="data" />
      </template>
    </Column>
    <Column field="b" :header="$t('finance.topup.adjust_credit_limit')">
      <template #body="{ data }">
        <Button
          fluid
          size="small"
          severity="help"
          icon="fa-solid fa-arrow-right-arrow-left"
          :label="$t('finance.topup.adjust_credit_limit')"
          @click="onClickAdjustment(data)"
        />
      </template>
    </Column>
    <Column field="report" :header="$t('finance.topup.report')">
      <template #body="{ data }">
        <Button
          fluid
          size="small"
          icon="pi pi-list"
          :label="$t('finance.topup.report')"
          @click="userCreditHistoryDialog?.show(data.id)"
        />
      </template>
    </Column>

    <template #empty>
      <div class="text-center">{{ $t('member.empty') }}</div>
    </template>
  </DataTable>

  <MemberDialogCreditHistory ref="userCreditHistoryDialog" />
  <ConfirmDialog />
</template>

<script setup lang="ts">
import type { MemberDialogCreditHistory } from '#build/components'
import { FilterMatchMode } from '@primevue/core/api'
import { useConfirm } from 'primevue/useconfirm'

const { locale } = useI18n()
const authStore = useAuth()
const memberStore = useMemberStore()
const confirm = useConfirm()

const userCreditHistoryDialog = useTemplateRef<
  InstanceType<typeof MemberDialogCreditHistory>
>('userCreditHistoryDialog')

const selection = ref()
const filters = ref({
  username: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

function onClickAdjustment(user: IMember) {
  confirm.require({
    header: 'คุณแน่ใจหรือไม่?',
    message: 'ต้องการที่จะปรับยอดเงินที่แทงได้ไปเท่ากับยอดตามวงเงินสมาชิก?',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: {
      label: 'ยกเลิก',
      severity: 'secondary',
      outlined: true,
    },
    acceptProps: {
      label: 'แน่ใจ',
    },
    accept: () => {
      axios.post(`/api/member/${user.id}/adjustment`).then(({ data }) => {
        if (data.success && data.data) {
          if (data.data.target) memberStore.updateMember(data.data.target)
          if (data.data.source) authStore.update(data.data.source)
        }
      })
      // toast.add({
      //   severity: 'info',
      //   summary: 'Confirmed',
      //   detail: 'You have accepted',
      //   life: 3000,
      // })
    },
  })
}

onMounted(() => {
  Promise.all([memberStore.fetchMembers()])
})
</script>
