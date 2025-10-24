<template>
  <Dialog
    v-model:visible="show"
    modal
    :header="editMode ? `แก้ไขหมวดหมู่` : `สร้างหมวดหมู่`"
    :style="{ width: '25rem' }"
    :closeOnEscape="!loading"
    :closeButtonProps="{
      disabled: loading,
      severity: 'secondary',
      text: true,
      rounded: true,
    }"
  >
    <div class="flex flex-col gap-3">
      <div class="flex flex-col gap-2">
        <label for="username">ชื่อไทย</label>
        <InputText
          v-model="form.name.th"
          placeholder="ชื่อไทย"
          :disabled="loading"
        />
      </div>
      <div class="flex flex-col gap-2">
        <label for="username">ชื่อ Eng</label>
        <InputText
          v-model="form.name.en"
          placeholder="ชื่อ Eng"
          :disabled="loading"
        />
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <Button
          label="ยกเลิก"
          severity="secondary"
          :disabled="loading"
          @click="close"
        />
        <Button
          label="บันทึก"
          :icon="loading ? 'pi pi-spin pi-spinner' : 'pi pi-check'"
          severity="success"
          :disabled="loading"
          @click="submit"
        />
      </div>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
defineOptions({
  name: 'DialogSettingLottoCategoryForm',
})

const toast = useToast()
const lottoStore = useLottoStore()

const show = ref(false)

const loading = ref(false)
const item = ref<ILottoCategory>()
const form = reactive({
  name: {
    th: '',
    en: '',
  },
  sortOrder: 0,
  enabled: true,
})

const editMode = computed(() => !!item.value)

function open(category?: ILottoCategory) {
  show.value = true
  item.value = category
  reset()
}

function close() {
  show.value = false
}

function reset() {
  if (item.value) {
    form.name.th = item.value.name.th
    form.name.en = item.value.name.en
    form.sortOrder = item.value.sortOrder
    form.enabled = item.value.enabled
  } else {
    form.name.th = ''
    form.name.en = ''
    form.sortOrder = 0
    form.enabled = true
  }
}

function submit() {
  loading.value = true

  if (editMode.value) {
    // update
    axios
      .put(`/api/lotto/category/${item.value?.id}`, form)
      .then(({ data }) => {
        lottoStore.replaceCategories(data)
        toast.add({
          severity: 'success',
          summary: 'บันทึกข้อมูลสำเร็จ!',
          life: 3000,
        })
        loading.value = false
        reset()
        close()
      })
      .catch(() => {
        loading.value = false
        toast.add({
          severity: 'error',
          summary: 'บันทึกข้อมูลไม่สำเร็จ!',
          life: 3000,
        })
      })
  } else {
    // create
    axios
      .post('/api/lotto/category', form)
      .then(({ data }) => {
        lottoStore.replaceCategories(data)
        toast.add({
          severity: 'success',
          summary: 'สร้างหมวดหมู่สำเร็จ!',
          life: 3000,
        })
        loading.value = false
        reset()
        close()
      })
      .catch(() => {
        loading.value = false
        toast.add({
          severity: 'error',
          summary: 'บันทึกข้อมูลไม่สำเร็จ!',
          life: 3000,
        })
      })
  }
}

defineExpose({
  open,
  close,
})
</script>
