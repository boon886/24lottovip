<template>
  <Dialog
    v-model:visible="showDialog"
    modal
    :header="$t('finance.credit.history_dialog', [shownUsername])"
  >
    <div class="flex flex-col justify-center gap-5">
      <table class="table table-bordered min-w-[700px]">
        <thead>
          <tr>
            <th class="bg-sky-500 text-gray-100 py-2">
              {{ $t('history_date') }}
            </th>
            <th class="bg-sky-500 text-gray-100 py-2">ตลาด</th>
            <th class="bg-sky-500 text-gray-100 py-2">งวด</th>
            <th class="bg-sky-500 text-gray-100 py-2">ได้/เสีย</th>
            <th class="bg-sky-500 text-gray-100 py-2">ฝาก/ถอน</th>
            <th class="bg-sky-500 text-gray-100 py-2">งบดุล</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="data in histories" :key="data.id">
            <td class="text-center">
              {{ stringToDateTime(data.timestamp) }}
            </td>
            <td
              v-if="
                data.note === UserCreditHistoryNote.DEPOSIT ||
                (data.note === UserCreditHistoryNote.ADJUSTMENT &&
                  data.change_credit > 0)
              "
              colspan="3"
              class="text-center bg-green-50"
            >
              -- ฝาก --
            </td>
            <td
              v-else-if="
                data.note === UserCreditHistoryNote.WITHDRAW ||
                (data.note === UserCreditHistoryNote.ADJUSTMENT &&
                  data.change_credit < 0)
              "
              colspan="3"
              class="text-center bg-red-50"
            >
              -- ถอน --
            </td>
            <template v-else>
              <td class="text-center"></td>
              <td class="text-center"></td>
              <td class="text-center"></td>
            </template>
            <td class="text-center">
              <span :class="[newCreditColor(data)]">
                {{ financialNumber(data.change_credit) }}
              </span>
            </td>
            <td class="text-right text-success">
              {{ financialNumber(data.new_credit) }}
            </td>
          </tr>
        </tbody>
      </table>

      <table class="table table-bordered min-w-[500px]">
        <thead>
          <tr>
            <th colspan="2" class="text-center bg-amber-400 py-2">
              สรุปบัญชีการเงิน
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="text-center" width="250">เครดิตคงเหลือ</td>
            <td class="text-right">
              {{ financialNumber(remainCredit) }}
            </td>
          </tr>
          <tr>
            <td class="text-center" width="250">ยอดพนันคงค้าง</td>
            <td class="text-right">
              {{ financialNumber(usedCredit) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
enum UserCreditHistoryNote {
  TOTAL_CREDIT_CHANGE = 'total_credit_change',
  DEPOSIT = 'deposit',
  WITHDRAW = 'withdraw',
  ADJUSTMENT = 'adjustment',
}

interface UserCreditHistory {
  id: string
  actor: string
  actorUsername: string
  target: string
  targetUsername: string
  old_credit: number
  new_credit: number
  change_credit: number
  note: string
  timestamp: Date
}

const memberStore = useMemberStore()

const showDialog = ref(false)
const loading = ref(true)
const userId = ref<string>('')
const histories = ref<UserCreditHistory[]>([])

const memberData = computed(() => {
  const user = memberStore.getMember(userId.value)
  if (!user) return false
  return user
})

const shownUsername = computed(() => {
  if (!memberData.value) return ''
  return `${memberData.value.username} (${memberData.value.name})`
})

const remainCredit = computed(() => {
  if (!memberData.value) return 0
  return memberData.value.remainCredit
})

const usedCredit = computed(() => {
  if (!memberData.value) return 0
  return memberData.value.usedCredit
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
      .get(`/api/member/${userId.value}/credit/history`)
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
