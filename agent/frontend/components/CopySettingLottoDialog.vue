<template>
  <Dialog
    v-model:visible="visible"
    modal
    header="คัดลอกการตั้งค่า"
    :style="{ width: '100rem' }"
  >
    <Divider />
    <div class="flex flex-col gap-4">
      <h1 class="text-lg">คัดลอกจาก</h1>

      <SelectLotto v-model="sourceLotto" :disabled="loading" />

      <h1 class="text-lg">คัดลอกไปยัง</h1>

      <FilterLotto
        v-model="targetLottos"
        :disabled="loading"
        :select-all="false"
        :excludes="sourceLotto ? [sourceLotto] : []"
      />

      <div class="flex gap-2">
        <Button
          :disabled="loading"
          type="button"
          severity="info"
          label="Save"
          @click="submit"
        />
        <Button
          :disabled="loading"
          type="button"
          label="Cancel"
          severity="danger"
          @click="hide"
        />
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
const props = defineProps<{ source: string | null | undefined }>()
const emit = defineEmits<{
  (e: 'submit', targets: string[]): void
}>()

const visible = ref(false)
const loading = ref(false)
const sourceLotto = ref(props.source)
const targetLottos = ref([])

function show() {
  sourceLotto.value = props.source
  visible.value = true
}

function hide() {
  visible.value = false
  hideLoading()
}

function submit() {
  emit('submit', targetLottos.value)
}

function showLoading() {
  loading.value = true
}

function hideLoading() {
  loading.value = false
}

defineExpose({
  show,
  hide,
  showLoading,
  hideLoading,
})
</script>
