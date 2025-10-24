<template>
  <div class="flex items-center justify-between gap-3">
    <div class="flex items-center gap-3">
      <div>แสดง</div>
      <Select :options="[10, 20, 30, 50, 100]" v-model="perPage" />
      <div>รายการ</div>
    </div>
    <div>ทั้งหมด {{ totalRecords }} รายการ</div>
  </div>
  <table class="table table-bordered mt-2">
    <thead>
      <tr class="bg-sky-500 text-white">
        <th>ดูบิล</th>
        <th>ลำดับ</th>
        <th>เวลาแทง</th>
        <th>เลขที่บิล</th>
        <th>ตลาด</th>
        <th>งวด</th>
        <th>อัตราจ่าย</th>
        <th>ชื่อผู้ใช้</th>
        <th>อ้างอิง</th>
        <th>รายการ</th>
        <th>ยอดแทง (บาท)</th>
        <th>ส่วนลด</th>
        <th>ยอดสุทธิ</th>
        <th>สถานะ</th>
      </tr>
    </thead>
    <tbody>
      <BillTableRow
        v-for="(item, i) in data"
        :key="item.id"
        :item="item"
        :row-number="i + firstRow"
      />
    </tbody>
  </table>

  <Paginator v-model:first="firstRow" v-model:rows="perPage" :totalRecords />
</template>

<script setup lang="ts">
const props = defineProps<{
  data: any[]
  firstRow: number
  perPage: number
  totalRecords: number
}>()

const emit = defineEmits<{
  (e: 'update:firstRow' | 'update:perPage', value: number): void
}>()

const firstRow = useVModel(props, 'firstRow', emit)
const perPage = useVModel(props, 'perPage', emit)
</script>
