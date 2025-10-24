<template>
  <Button
    v-if="!editMode"
    fluid
    size="small"
    severity="info"
    icon="pi pi-pen-to-square"
    :label="$t('finance.topup.agent.edit_limit_credit')"
    @click="editMode = true"
  />
  <template v-else>
    <div class="flex">
      <InputNumber v-model="amount" class="flex-1" :disabled="isSaving" />
      <Button
        text
        rounded
        size="large"
        severity="success"
        :icon="`fa-solid ${!isSaving ? 'fa-circle-check' : 'fa-spin fa-rotate-right'}`"
        :disabled="isSaving"
        @click="onSubmit"
      />
      <Button
        v-show="!isSaving"
        text
        rounded
        size="large"
        severity="danger"
        :icon="'fa-solid fa-circle-xmark'"
        @click="onCancel()"
      />
    </div>
  </template>
</template>

<script setup lang="ts">
const props = defineProps<{
  user: IMember
}>()

const memberStore = useMemberStore()
const authStore = useAuth()

const isSaving = ref(false)
const editMode = ref(false)
const amount = ref(props.user.totalCredit)

function onCancel(resetAmount?: boolean) {
  editMode.value = false
  isSaving.value = false

  if (resetAmount) amount.value = props.user.totalCredit
}

function onSubmit() {
  if (amount.value === props.user.totalCredit) return onCancel(true)

  isSaving.value = true
  axios
    .post(`/api/member/${props.user.id}/credit`, {
      amount: amount.value,
    })
    .then(({ data }) => {
      if (data.success && data.data) {
        if (data.data.target) memberStore.updateMember(data.data.target)
        if (data.data.source) authStore.update(data.data.source)
      }
    })
    .finally(() => {
      onCancel()
    })
}
</script>
