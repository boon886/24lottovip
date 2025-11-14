<template>
  <table class="table table-bordered">
    <thead class="bg-blue">
      <tr>
        <td rowspan="2" class="text-center">บัญชี</td>
        <td rowspan="2" class="text-center">ชื่อ</td>
        <td rowspan="2" class="text-center">ยอดพนัน</td>
        <td rowspan="2" class="text-center">ยอดสุทธิ</td>
        <td colspan="4" class="text-center">สมาชิก</td>
        <td colspan="4" class="text-center">
          {{ props.user.username }}
          <span>
            ({{
              authStore.user?.id === props.user.id ? 'คุณ' : props.user.name
            }})
          </span>
        </td>
        <td colspan="4" class="text-center">บริษัท</td>
      </tr>
      <tr>
        <td class="text-center">ยอดส่งออก</td>
        <td class="text-center">ส่วนลด</td>
        <td class="text-center">ถูกรางวัล</td>
        <td class="text-center">รวม</td>
        <td class="text-center">ยอดถือสู้</td>
        <td class="text-center">ส่วนลด</td>
        <td class="text-center">ถูกรางวัล</td>
        <td class="text-center">รวม</td>
        <td class="text-center">ยอดถือสู้</td>
        <td class="text-center">ส่วนลด</td>
        <td class="text-center">ถูกรางวัล</td>
        <td class="text-center">รวม</td>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in sortedData" :key="row.user.id">
        <td>
          <a
            class="text-sky-500 hover:text-sky-700 transition-colors"
            href="#"
            @click.prevent.stop="onClickUser(row.user)"
          >
            {{ row.user.username }}
          </a>
        </td>
        <td>{{ row.user.name }}</td>

        <WinlossFinancialColumn :amount="row.total.collect" />
        <WinlossFinancialColumn :amount="row.total.net" />

        <WinlossFinancialColumn :amount="row.child.sent" />
        <WinlossFinancialColumn :amount="row.child.discount" />
        <WinlossFinancialColumn :amount="row.child.refund" />
        <WinlossFinancialColumn :amount="row.child.total" />

        <WinlossFinancialColumn class="bg-amber-100" :amount="row.me.sent" />
        <WinlossFinancialColumn
          class="bg-amber-100"
          :amount="row.me.discount"
        />
        <WinlossFinancialColumn class="bg-amber-100" :amount="row.me.refund" />
        <WinlossFinancialColumn class="bg-amber-100" :amount="row.me.total" />

        <WinlossFinancialColumn :amount="row.parent.sent" />
        <WinlossFinancialColumn :amount="row.parent.discount" />
        <WinlossFinancialColumn :amount="row.parent.refund" />
        <WinlossFinancialColumn :amount="row.parent.total" />
      </tr>

      <tr class="font-bold">
        <td colspan="2">รวม</td>

        <WinlossFinancialColumn :amount="props.total.total.collect" />
        <WinlossFinancialColumn :amount="props.total.total.net" />

        <WinlossFinancialColumn :amount="props.total.child.sent" />
        <WinlossFinancialColumn :amount="props.total.child.discount" />
        <WinlossFinancialColumn :amount="props.total.child.refund" />
        <WinlossFinancialColumn :amount="props.total.child.total" />

        <WinlossFinancialColumn
          class="bg-amber-100"
          :amount="props.total.me.sent"
        />
        <WinlossFinancialColumn
          class="bg-amber-100"
          :amount="props.total.me.discount"
        />
        <WinlossFinancialColumn
          class="bg-amber-100"
          :amount="props.total.me.refund"
        />
        <WinlossFinancialColumn
          class="bg-amber-100"
          :amount="props.total.me.total"
        />

        <WinlossFinancialColumn :amount="props.total.parent.sent" />
        <WinlossFinancialColumn :amount="props.total.parent.discount" />
        <WinlossFinancialColumn :amount="props.total.parent.refund" />
        <WinlossFinancialColumn :amount="props.total.parent.total" />
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import type { BillSummary } from '~/types/bill'

type UserBillSummary = BillSummary & { user: IUser }

const props = defineProps<{
  data: UserBillSummary[]
  total: BillSummary
  user: IUser
}>()

const emit = defineEmits<{
  (e: 'click', user: IUser): void
}>()

const authStore = useAuth()

const sortedData = computed(() => {
  return props.data.toSorted((a, b) => {
    if (a.user.username < b.user.username) return -1
    if (a.user.username > b.user.username) return 1
    return 0
  })
})

function onClickUser(user: IUser) {
  emit('click', user)
}
</script>
