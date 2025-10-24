<template>
  <tr class="cursor-pointer" @click="toggleDetail">
    <td class="text-center">
      <Button :icon="`pi pi-${open ? 'minus' : 'plus'}`" size="small" />
    </td>
    <td class="text-center">
      {{ rowNumber }}
    </td>
    <td class="text-center">
      {{ stringToDateTime(item.createdAt) }}
    </td>
    <td class="text-center">#{{ item.lottoBillId }}</td>
    <td class="text-center">
      {{ getName(item.periodDetail.name) }}
    </td>
    <td class="text-center">
      {{ stringDate(item.periodDetail.closeAt, true) }}
    </td>
    <td class="text-center">
      <!-- PayRate -->
    </td>
    <td class="text-center">
      {{ item.buyerDetail.username }}
    </td>
    <td class="text-center"></td>
    <td class="text-center">
      {{ item.detailCount }}
    </td>
    <td class="text-right">
      {{ item.betTotal }}
    </td>
    <td class="text-right">
      {{ item.betRefund }}
    </td>
    <td class="text-right">
      {{ item.betTotal - item.betRefund }}
    </td>
    <td class="text-center">
      <span v-if="item.status === 'open'" class="text-success">
        {{ $t('success') }}
      </span>
      <span v-else-if="item.status === 'closed'" class="text-success">
        {{ $t('success') }}
      </span>
      <span v-else-if="item.status === 'cancel'" class="text-danger">
        {{ $t('cancel') }}
      </span>
    </td>
  </tr>
  <tr v-if="open">
    <td colspan="99" class="bg-amber-100">
      <BlockUI :blocked="loading">
        <table class="table">
          <thead>
            <tr>
              <th colspan="99" class="bg-emerald-500">
                เลขที่บิล #{{ item.lottoBillId }} [
                {{ getName(item.periodDetail.name) }} | งวด
                {{ stringDate(item.periodDetail.closeAt, true) }} ]
              </th>
            </tr>
          </thead>
          <tbody>
            <tr class="bg-slate-100 text-center">
              <td>ประเภท @ หมายเลข</td>
              <td>ยอดเดิมพัน</td>
              <td>ยอดที่ได้รับ</td>
              <td>เรทจ่าย</td>
              <td>ส่วนลด</td>
            </tr>

            <template v-if="detail">
              <tr v-for="subItem in detail" class="bg-white">
                <td class="text-center">
                  <span class="text-rose-500">{{ subItem.typeofbet }}</span>
                  @
                  <span class="text-sky-500">{{ subItem.betnumber }}</span>
                </td>
                <td class="text-right">{{ financialNumber(subItem.price) }}</td>
                <td class="text-right">{{ financialNumber(subItem.price) }}</td>
                <td class="text-right">
                  {{ financialNumber(subItem.payRate) }}
                </td>
                <td class="text-right">
                  {{ financialNumber(subItem.discount) }}
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </BlockUI>
    </td>
  </tr>
</template>

<script setup lang="ts">
const props = defineProps<{
  item: any
  rowNumber: number
}>()

const loading = ref(false)
const open = ref(false)
const detail = ref<any[] | undefined>()

watch(
  () => props.item,
  () => {
    detail.value = undefined
  },
  { deep: true },
)

async function fetchDetail() {
  loading.value = true

  const { data } = await axios.post('/api/bill/detail', {
    id: props.item.lottoBillId,
  })

  detail.value = data
  loading.value = false
}

async function toggleDetail() {
  open.value = !open.value
  if (!detail.value && !loading.value) await fetchDetail()
}
</script>
