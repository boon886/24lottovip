<template>
  <IconField>
    <Select
      :model-value="props.user.status"
      :disabled="isLoading"
      :options="userStatus"
      option-label="title"
      option-value="value"
      size="small"
      @update:model-value="updateUserStatus"
    />
    <InputIcon v-if="isLoading" class="pi pi-spin pi-spinner" />
  </IconField>
</template>

<script setup lang="ts">
const props = defineProps<{
  user: IUser
}>()

const { t } = useI18n()
const toast = useToast()
const agentStore = useAgentStore()

const isLoading = ref(false)

const userStatus = computed(() => [
  { title: t(`agent.status.${UserStatus.NORMAL}`), value: UserStatus.NORMAL },
  {
    title: t(`agent.status.${UserStatus.SUSPEND_BET}`),
    value: UserStatus.SUSPEND_BET,
  },
  {
    title: t(`agent.status.${UserStatus.SUSPEND_LOGIN}`),
    value: UserStatus.SUSPEND_LOGIN,
  },
])

async function updateUserStatus(value: UserStatus) {
  isLoading.value = true

  try {
    const { data } = await axios.post(`/api/agent/${props.user.id}/status`, {
      status: value,
    })

    toast.add({
      severity: 'success',
      summary: t('agent.change-status.success'),
      life: 3000,
    })

    agentStore.updateAgent(data)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (e) {
    toast.add({
      severity: 'error',
      summary: t('agent.change-status.failed'),
      life: 3000,
    })
  } finally {
    isLoading.value = false
  }
}
</script>
