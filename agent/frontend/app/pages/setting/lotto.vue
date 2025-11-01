<template>
  <div class="flex flex-col gap-4">
    <div class="flex justify-between items-center">
      <div class="text-2xl font-semibold">จัดการข้อมูลหวย</div>

      <Button icon="pi pi-plus" label="เพิ่มหมวดหมู่" @click="createCategory" />
    </div>

    <table class="table table-bordered">
      <thead>
        <tr>
          <th rowspan="2" class="bg-sky-500 text-white">รูป</th>
          <th colspan="2" class="bg-sky-500 text-white">ชื่อ</th>
          <th rowspan="2" class="bg-sky-500 text-white">วันที่เปิด</th>
          <th rowspan="2" class="bg-sky-500 text-white">วันที่ปิด</th>
          <th rowspan="2" class="bg-sky-500 text-white">ตัวเลือก</th>
        </tr>
        <tr>
          <th class="bg-sky-500 text-white">ชื่อไทย</th>
          <th class="bg-sky-500 text-white">ชื่อ Eng</th>
        </tr>
      </thead>
      <tbody>
        <template v-if="lottoStore.categories.length === 0">
          <tr>
            <td colspan="99" class="text-center font-semibold">ไม่มีข้อมูล</td>
          </tr>
        </template>
        <template v-else>
          <TableSettingLottoRow
            v-for="category in lottoStore.categories"
            :key="category.id"
            :category="category"
          />
        </template>
      </tbody>
    </table>

    <DialogSettingLottoForm ref="dialog-lotto" />
    <DialogSettingLottoCategoryForm ref="dialog-category" />
    <ConfirmDialog></ConfirmDialog>
    <Toast />
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'menu.5_1',
})

const { t } = useI18n()
const lottoStore = useLottoStore()

const title = computed(() => t('menu.5_1'))

useHead({
  title,
})

const dialogLotto = useTemplateRef('dialog-lotto')
const dialogCategory = useTemplateRef('dialog-category')
provide('dialog-lotto', dialogLotto)
provide('dialog-category', dialogCategory)

function createCategory() {
  dialogCategory.value?.open()
}
</script>
