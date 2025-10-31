<template>
  <template v-if="passwordEditMode">
    <div class="flex items-center gap-2 mb-1">
      <span>ใส่รหัสผ่านใหม่:</span>

      <IconField>
        <Password
          v-model="password"
          :disabled="isLoading"
          :feedback="false"
          size="small"
          toggle-mask
          autocomplete="off"
          autocorrect="off"
          autocapitalize="off"
        />
        <InputIcon v-if="isLoading" class="pi pi-spin pi-spinner" />
      </IconField>
    </div>
    <Button
      :disabled="isLoading"
      size="small"
      icon="pi pi-save"
      label="บันทึกรหัสผ่าน"
      @click="savePassword"
    />
    <Button
      :disabled="isLoading"
      class="ms-1"
      size="small"
      severity="danger"
      label="ยกเลิก"
      @click="closeEditPassword"
    />
  </template>

  <template v-else>
    <Button
      size="small"
      icon="pi pi-pencil"
      label="แก้ไขรหัสผ่าน"
      @click="editPassword"
    />
    <Button
      as="router-link"
      class="ms-1"
      size="small"
      icon="pi pi-pen-to-square"
      label="แก้ไข"
      :to="`/member/player/${props.user.id}`"
    />
    <Button
      as="router-link"
      class="ms-1"
      size="small"
      icon="pi pi-copy"
      label="คัดลอก"
      :to="`/member/player/create?copy=${props.user.id}`"
    />
  </template>
</template>

<script setup lang="ts">
const props = defineProps<{
  user: IUser
}>()

const { t } = useI18n()
const toast = useToast()

const isLoading = ref(false)
const passwordEditMode = ref(false)
const password = ref('')

function editPassword() {
  passwordEditMode.value = true
  password.value = ''
}

function closeEditPassword() {
  passwordEditMode.value = false
  password.value = ''
}

async function savePassword() {
  isLoading.value = true

  try {
    await axios.post(`/api/player/${props.user.id}/save-password`, {
      password: password.value,
    })

    toast.add({
      severity: 'success',
      summary: t('player.save-password.success'),
      life: 3000,
    })

    closeEditPassword()
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (e) {
    toast.add({
      severity: 'error',
      summary: t('player.save-password.failed'),
      life: 3000,
    })
  } finally {
    isLoading.value = false
  }
}
</script>
