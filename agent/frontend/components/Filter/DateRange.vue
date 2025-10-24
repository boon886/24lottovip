<template>
  <div :class="[`flex items-${align} gap-2`, { 'flex-col': !sameLine }]">
    <div class="flex gap-2">
      <div class="flex flex-col">
        <label>ตั้งแต่วันที่ :</label>
        <DatePicker v-model="startDate" date-format="dd/mm/yy" />
      </div>
      <div class="flex flex-col">
        <label>ถึงวันที่ :</label>
        <DatePicker v-model="endDate" date-format="dd/mm/yy" />
      </div>
    </div>
    <div class="flex flex-col gap-2">
      <ButtonGroup>
        <Button label="วันนี้" @click="today" />
        <Button label="เมื่อวาน" @click="yesterday" />
        <Button label="7 วันย้อนหลัง" @click="last7Days" />
        <Button label="สัปดาห์นี้" @click="thisWeek" />
        <Button label="สัปดาห์ที่แล้ว" @click="lastWeek" />
        <Button label="เดือนนี้" @click="thisMonth" />
        <Button label="เดือนที่แล้ว" @click="lastMonth" />
      </ButtonGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  subDays,
  subWeeks,
  subMonths,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
} from 'date-fns'

const props = withDefaults(
  defineProps<{
    startDate: Date
    endDate: Date
    sameLine?: boolean
    align?: 'start' | 'center' | 'end'
  }>(),
  {
    align: 'end',
    sameLine: true,
  },
)
const emit = defineEmits<{
  (e: 'update:startDate' | 'update:endDate'): void
}>()

const startDate = useVModel(props, 'startDate', emit)
const endDate = useVModel(props, 'endDate', emit)

function today() {
  const today = new Date()
  today.setHours(0, 0, 0)

  startDate.value = today
  endDate.value = today
}

function yesterday() {
  const yesterday = new Date()
  yesterday.setHours(0, 0, 0)
  yesterday.setDate(yesterday.getDate() - 1)

  startDate.value = yesterday
  endDate.value = yesterday
}

function last7Days() {
  const today = new Date()
  const start = subDays(new Date(), 6)

  startDate.value = start
  endDate.value = today
}

function thisWeek() {
  const date = new Date()
  const start = startOfWeek(date, { weekStartsOn: 1 })
  const end = endOfWeek(date, { weekStartsOn: 1 })

  startDate.value = start
  endDate.value = end
}

function lastWeek() {
  const date = subWeeks(new Date(), 1)
  const start = startOfWeek(date, { weekStartsOn: 1 })
  const end = endOfWeek(date, { weekStartsOn: 1 })

  startDate.value = start
  endDate.value = end
}

function thisMonth() {
  const date = new Date()
  const start = startOfMonth(date)
  const end = endOfMonth(date)

  startDate.value = start
  endDate.value = end
}

function lastMonth() {
  const date = subMonths(new Date(), 1)
  const start = startOfMonth(date)
  const end = endOfMonth(date)

  startDate.value = start
  endDate.value = end
}
</script>
