<template>
  <IconField>
    <Select
      :model-value="props.user.status"
      :disabled="isLoading"
      :options="userStatus"
      option-label="title"
      option-value="value"
      size="small"
      fluid
      @update:model-value="updateStatus"
    />
    <InputIcon v-if="isLoading" class="pi pi-spin pi-spinner" />
  </IconField>
</template>

<script setup lang="ts">
const props = defineProps<{
  user: IAssistant
}>()

const { t } = useI18n()
const toast = useToast()
const assistantStore = useAssistantStore()

const isLoading = ref(false)

const userStatus = computed(() => [
  { title: t(`agent.status.${UserStatus.NORMAL}`), value: UserStatus.NORMAL },
  {
    title: t(`agent.status.${UserStatus.SUSPEND_LOGIN}`),
    value: UserStatus.SUSPEND_LOGIN,
  },
])

function updateStatus(value: UserStatus) {
  isLoading.value = true

  nextTick(() => {
    axios
      .post(`/api/assistant/${props.user.id}/status`, {
        status: value,
      })
      .then(({ data }) => {
        toast.add({
          severity: 'success',
          summary: t('player.change-status.success'),
          life: 3000,
        })

        assistantStore.updateAssistant(data.data)
      })
      .catch(() => {
        toast.add({
          severity: 'error',
          summary: t('player.change-status.failed'),
          life: 3000,
        })
      })
      .finally(() => {
        isLoading.value = false
      })
  })
}
</script>
