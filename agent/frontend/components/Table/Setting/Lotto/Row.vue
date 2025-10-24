<template>
  <tr class="bg-white">
    <td class="cursor-pointer" @click="toggle"></td>
    <td class="cursor-pointer font-bold" @click="toggle">
      <i class="fas" :class="show ? 'fa-caret-down' : 'fa-caret-right'"></i>

      {{ category.name.th }} ({{ category.items.length }})
    </td>
    <td class="cursor-pointer font-bold" @click="toggle">
      <i class="fas" :class="show ? 'fa-caret-down' : 'fa-caret-right'"></i>

      {{ category.name.en }} ({{ category.items.length }})
    </td>
    <td class="cursor-pointer" @click="toggle"></td>
    <td class="cursor-pointer" @click="toggle"></td>
    <td>
      <div class="flex justify-center gap-1">
        <Button
          size="small"
          severity="success"
          icon="fa-solid fa-plus"
          @click="createLotto"
        />
        <Button
          size="small"
          severity="info"
          icon="fa-solid fa-pen"
          @click="openEditCategory"
        />
        <div>
          <Button
            size="small"
            severity="danger"
            icon="fa-solid fa-trash-can"
            :disabled="category.items.length > 0"
            @click="onDeleteCategory(category)"
          />
        </div>
      </div>
    </td>
  </tr>
  <template v-if="show">
    <tr v-for="lotto in category.items" :key="lotto.id" class="bg-gray-100">
      <td></td>
      <td :class="[{ 'line-through': !lotto.enabled }]">{{ lotto.name.th }}</td>
      <td :class="[{ 'line-through': !lotto.enabled }]">{{ lotto.name.en }}</td>
      <td></td>
      <td></td>
      <td>
        <div class="flex justify-center gap-1">
          <!-- <Button
            v-if="lotto.enabled"
            size="small"
            severity="warn"
            icon="fa-solid fa-pause"
          />
          <Button
            v-else
            size="small"
            severity="success"
            icon="fa-solid fa-play"
          /> -->
          <Button
            size="small"
            severity="info"
            icon="fa-solid fa-pen"
            @click="openEditLotto(lotto)"
          />
          <Button
            size="small"
            severity="danger"
            icon="fa-solid fa-trash-can"
            @click="onDeleteLotto(lotto)"
          />
        </div>
      </td>
    </tr>
  </template>
</template>

<script setup lang="ts">
import type {
  DialogSettingLottoForm,
  DialogSettingLottoCategoryForm,
} from '#build/components'

defineOptions({
  name: 'TableSettingLottoRow',
})

const props = defineProps<{
  category: ILottoCategory
}>()

const toast = useToast()
const confirm = useConfirm()
const lottoStore = useLottoStore()

const show = ref(true)

const dialogLotto =
  inject<Ref<InstanceType<typeof DialogSettingLottoForm>>>('dialog-lotto')
const dialogCategory =
  inject<Ref<InstanceType<typeof DialogSettingLottoCategoryForm>>>(
    'dialog-category',
  )

function toggle() {
  show.value = !show.value
}

function openEditCategory() {
  dialogCategory?.value.open(props.category)
}

function createLotto() {
  dialogLotto?.value.open(props.category)
}

function openEditLotto(lotto: ILotto) {
  dialogLotto?.value.open(props.category, lotto)
}

function onDeleteCategory(category: ILottoCategory) {
  if (category.items.length > 0) return

  confirm.require({
    header: 'ยืนยันการลบ',
    message: 'คุณต้องการลบหมวดหมู่ใช่หรือไม่?',
    icon: 'pi pi-exclamation-triangle !text-red-600',
    rejectProps: {
      label: 'ยกเลิก',
      severity: 'secondary',
      outlined: true,
    },
    acceptProps: {
      label: 'ยืนยัน',
      severity: 'danger',
    },
    accept: () => {
      axios.delete(`/api/lotto/category/${category.id}`).then(({ data }) => {
        lottoStore.replaceCategories(data)
        toast.add({
          severity: 'info',
          summary: 'ลบข้อมูลสำเร็จ!',
          life: 3000,
        })
      })
    },
  })
}

function onDeleteLotto(lotto: ILotto) {
  confirm.require({
    header: 'ยืนยันการลบ',
    message: 'คุณต้องการลบหมวดหมู่ใช่หรือไม่?',
    icon: 'pi pi-exclamation-triangle !text-red-600',
    rejectProps: {
      label: 'ยกเลิก',
      severity: 'secondary',
      outlined: true,
    },
    acceptProps: {
      label: 'ยืนยัน',
      severity: 'danger',
    },
    accept: () => {
      axios.delete(`/api/lotto/${lotto.id}`).then(({ data }) => {
        lottoStore.replaceCategories(data)
        toast.add({
          severity: 'info',
          summary: 'ลบข้อมูลสำเร็จ!',
          life: 3000,
        })
      })
    },
  })
}
</script>
