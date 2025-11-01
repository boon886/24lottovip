<template>
  <div class="flex items-center justify-between mb-3">
    <div class="flex gap-1">
      <Button
        icon="fa-solid fa-circle-plus"
        severity="primary"
        :label="$t('finance.topup.deposit_all')"
        @click="openBulkDeposit"
      />
      <Button
        icon="fa-solid fa-circle-minus"
        severity="danger"
        :label="$t('finance.topup.withdraw_all')"
        @click="openBulkWithdraw"
      />
      <Button
        icon="fa-solid fa-arrow-right-arrow-left"
        severity="help"
        :label="$t('finance.topup.adjust_all_credit_limit')"
        @click="bulkAdjustCreditToLimit"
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

  <div v-if="transferSectionMode" class="w-full p-4 border border-slash flex flex-col gap-2 mb-4">
    <template v-if="transferSectionMode === 'deposit'">
      <div>เครดิตเงินฝาก: {{ financialNumber(authStore.user?.remainCredit || 0) }}</div>

      <div class="flex gap-1 items-center">
        <span class="text-success">จำนวนเงินฝาก :</span>
        <InputNumber v-model="depositAmount" />
        <Button
          icon="pi pi-save"
          @click="bulkDeposit"
        />
        <Button
          icon="pi pi-times"
          severity="secondary"
          outlined
          @click="closeTransferMode"
        />
      </div>

      <div class="text-danger">* ทำการฝากเงินให้กับสมาชิกที่ถูกเลือกเป็นจำนวนเงินเท่ากันทุกคน</div>
    </template>

    <template v-else-if="transferSectionMode === 'withdraw'">
      <div class="flex gap-1 items-center">
        <span class="text-danger">จำนวนเงินถอน :</span>
        <InputNumber v-model="withdrawAmount" />
        <Button
          icon="pi pi-save"
          @click="bulkWithdraw"
        />
        <Button
          icon="pi pi-times"
          severity="secondary"
          outlined
          @click="closeTransferMode"
        />
      </div>

      <div class="text-danger">* ทำการฝากเงินให้กับสมาชิกที่ถูกเลือกเป็นจำนวนเงินเท่ากันทุกคน</div>
    </template>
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
    <Column field="balance" :header="$t('finance.topup.member_credit_limit')">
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
    <Column field="credit" :header="$t('finance.topup.available_credit')">
      <template #body="{ data }">
        {{ financialNumber(data.remainCredit) }}
      </template>
    </Column>
    <Column field="limit" :header="$t('finance.topup.outstanding_credit')">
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

const { locale, t } = useI18n()
const toast = useToast()
const confirm = useConfirm()
const authStore = useAuth()
const memberStore = useMemberStore()

const userReportDialog =
  inject<InstanceType<typeof FinanceDialogUserReport>>('user-report-dialog')

const selection = ref<IMember[]>([])
const filters = ref({
  username: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

const transferSectionMode = ref<null | 'deposit' | 'withdraw'>(null)
const depositAmount = ref<number>(0)
const withdrawAmount = ref<number>(0)

function openBulkDeposit() {
  if (transferSectionMode.value === 'deposit') return closeTransferMode()
  if (selection.value.length < 1) {
    toast.add({
      severity: 'warn',
      summary: 'Warning',
      detail: t('finance.select_one_member'),
      life: 3000,
    })
    return
  }
  depositAmount.value = 0
  transferSectionMode.value = 'deposit'
}

function openBulkWithdraw() {
  if (transferSectionMode.value === 'withdraw') return closeTransferMode()
  if (selection.value.length < 1) {
    toast.add({
      severity: 'warn',
      summary: 'Warning',
      detail: t('finance.select_one_member'),
      life: 3000,
    })
    return
  }
  withdrawAmount.value = 0
  transferSectionMode.value = 'withdraw'
}

function closeTransferMode() {
  transferSectionMode.value = null
}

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
    },
  })
}

function bulkDeposit() {
  if (selection.value.length < 1) {
    toast.add({
      severity: 'warn',
      summary: 'Warning',
      detail: t('finance.select_one_member'),
      life: 3000,
    })
    return
  }

  const memberIds = selection.value.map((member) => member.id)

  if ((authStore.user?.remainCredit || 0) < depositAmount.value * memberIds.length) {
    toast.add({
      severity: 'warn',
      summary: 'Warning',
      detail: 'เครดิตเงินฝากของคุณไม่เพียงพอสำหรับการทำรายการ',
      life: 3000,
    })
    return
  }

  axios.post('/api/finance/member/deposit', {
    memberIds,
    amount: depositAmount.value,
  }).then(({ data }) => {

    if (data.success && data.data) {
      memberStore.updateMembers(data.data)
      authStore.fetch()
    }

    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: `ถอนยอด ${financialNumber(withdrawAmount.value)} บาท สำเร็จ ${memberIds.length} ราย!`,
      life: 3000,
    })

    selection.value = []
    closeTransferMode()
  })
}

function bulkWithdraw() {
  if (selection.value.length < 1) {
    toast.add({
      severity: 'warn',
      summary: 'Warning',
      detail: t('finance.select_one_member'),
      life: 3000,
    })
    return
  }

  const memberIds = selection.value.map((member) => member.id)

  axios.post('/api/finance/member/withdraw', {
    memberIds,
    amount: withdrawAmount.value,
  }).then(({ data }) => {

    if (data.success && data.data) {
      memberStore.updateMembers(data.data)
      authStore.fetch()
    }

    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: `ถอนยอด ${financialNumber(withdrawAmount.value)} บาท สำเร็จ ${memberIds.length} ราย!`,
      life: 3000,
    })

    selection.value = []
    closeTransferMode()
  })
}

async function bulkAdjustCreditToLimit() {
  if (selection.value.length < 1) {
    toast.add({
      severity: 'warn',
      summary: 'Warning',
      detail: t('finance.select_one_member'),
      life: 3000,
    })
    return
  }

  const memberIds = selection.value.map((member) => member.id)

  axios.post('/api/finance/member/adjust-full-credit', {
    memberIds,
  }).then(({ data }) => {
    selection.value = []

    if (data.success && data.data) {
      memberStore.updateMembers(data.data)
      authStore.fetch()
    }

    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: `ปรับยอดตามวงเงินสมาชิกสำเร็จ ${memberIds.length} ราย!`,
      life: 3000,
    })
  })
}

onMounted(() => {
  Promise.all([memberStore.fetchMembers()])
})
</script>
