<template>
  <InputGroup>
    <Password v-model="password" :disabled="loading" />
    <Button icon="fa fa-save" :disabled="loading" @click="savePassword" />
  </InputGroup>
</template>

<script setup lang="ts">
const props = defineProps<{ user: IAssistant }>()

const { t } = useI18n()
const toast = useToast()

const loading = ref(false)
const password = ref('')

function savePassword() {
  loading.value = true

  nextTick(() => {
    axios
      .post(`/api/assistant/${props.user.id}/password`, {
        password: password.value,
      })
      .then(() => {
        password.value = ''
        toast.add({
          severity: 'success',
          summary: t('player.change-status.success'),
          life: 3000,
        })
      })
      .catch(() => {
        toast.add({
          severity: 'error',
          summary: t('player.change-status.failed'),
          life: 3000,
        })
      })
      .finally(() => {
        loading.value = false
      })
  })
}
</script>
