<template>
  <Dialog
    v-model:visible="show"
    modal
    :header="
      editMode
        ? `แก้ไขข้อมูลหวย`
        : `สร้างหวยใหม่ ภายใต้ ${category ? getName(category.name) : '-'}`
    "
    :style="{ width: '45rem' }"
    :closeOnEscape="!loading"
    :closeButtonProps="{
      disabled: loading,
      severity: 'secondary',
      text: true,
      rounded: true,
    }"
  >
    <div class="grid grid-cols-2 gap-4">
      <div class="col-span-2 flex flex-col gap-2">
        <label for="username">Code</label>
        <InputText v-model="form.code" placeholder="Code" :disabled="loading" />
      </div>

      <div class="flex flex-col gap-2">
        <label for="username">ชื่อไทย*</label>
        <InputText
          v-model="form.name.th"
          placeholder="ชื่อไทย"
          :disabled="loading"
        />
      </div>

      <div class="flex flex-col gap-2">
        <label for="username">ชื่อ Eng*</label>
        <InputText
          v-model="form.name.en"
          placeholder="ชื่อ Eng"
          :disabled="loading"
        />
      </div>

      <div class="flex flex-col gap-2">
        <label for="username">วันที่เปิด*</label>
        <InputText
          v-model="form.openInterval"
          placeholder=""
          :disabled="loading"
        />
      </div>

      <div class="flex flex-col gap-2">
        <label for="username">วันที่ปิด*</label>
        <InputText
          v-model="form.closeInterval"
          placeholder=""
          :disabled="loading"
        />
      </div>

      <div class="flex flex-col gap-2">
        <label for="username">เวลาเปิด*</label>
        <DatePicker
          id="datepicker-timeonly"
          v-model="form.openTime"
          timeOnly
          fluid
          showIcon
          iconDisplay="input"
        >
          <template #inputicon="slotProps">
            <i class="pi pi-clock" @click="slotProps.clickCallback" />
          </template>
        </DatePicker>
      </div>

      <div class="flex flex-col gap-2">
        <label for="username">เวลาปิด*</label>
        <DatePicker
          id="datepicker-timeonly"
          v-model="form.closeTime"
          timeOnly
          fluid
          showIcon
          iconDisplay="input"
        >
          <template #inputicon="slotProps">
            <i class="pi pi-clock" @click="slotProps.clickCallback" />
          </template>
        </DatePicker>
      </div>

      <div class="flex gap-2">
        <ToggleSwitch v-model="form.enabled" />
        <label for="username">เปิด/ปิด*</label>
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
  name: 'DialogSettingLottoForm',
})

const toast = useToast()
const lottoStore = useLottoStore()

const show = ref(false)

const loading = ref(false)
const category = ref<ILottoCategory>()
const item = ref<ILotto>()
const form = reactive<{
  code: string
  name: {
    th: string
    en: string
  }
  openTime: Date | null
  openInterval: string
  closeTime: Date | null
  closeInterval: string
  sortOrder: number
  enabled: boolean
}>({
  code: '',
  name: {
    th: '',
    en: '',
  },
  openTime: null,
  openInterval: '',
  closeTime: null,
  closeInterval: '',
  sortOrder: 0,
  enabled: true,
})

const editMode = computed(() => !!item.value)

function open(_category: ILottoCategory, lotto?: ILotto) {
  show.value = true
  item.value = lotto
  category.value = _category
  reset()
}

function close() {
  show.value = false
}

function reset() {
  if (item.value) {
    const openTime = new Date()
    const [openHours, openMinutes] = item.value.openTime.split(':')
    openTime.setHours(Number(openHours), Number(openMinutes))

    const closeTime = new Date()
    const [closeHours, closeMinutes] = item.value.closeTime.split(':')
    closeTime.setHours(Number(closeHours), Number(closeMinutes))

    form.code = item.value.code
    form.name.th = item.value.name.th
    form.name.en = item.value.name.en
    form.openTime = openTime
    form.openInterval = item.value.openInterval
    form.closeTime = closeTime
    form.closeInterval = item.value.closeInterval
    form.sortOrder = item.value.sortOrder
    form.enabled = item.value.enabled
  } else {
    form.code = ''
    form.name.th = ''
    form.name.en = ''
    form.openTime = null
    form.openInterval = ''
    form.closeTime = null
    form.closeInterval = ''
    form.sortOrder = 0
    form.enabled = true
  }
}

function submit() {
  loading.value = true

  if (editMode.value) {
    // update
    axios
      .put(`/api/lotto/${item.value?.id}`, {
        ...form,
        openTime: `${form.openTime?.getHours()}:${form.openTime?.getMinutes()}`,
        closeTime: `${form.closeTime?.getHours()}:${form.closeTime?.getMinutes()}`,
      })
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
      .post('/api/lotto', {
        ...form,
        openTime: `${form.openTime?.getHours()}:${form.openTime?.getMinutes()}`,
        closeTime: `${form.closeTime?.getHours()}:${form.closeTime?.getMinutes()}`,
        category: category.value?.id,
      })
      .then(({ data }) => {
        lottoStore.replaceCategories(data)
        toast.add({
          severity: 'success',
          summary: 'สร้างหวยสำเร็จ!',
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
