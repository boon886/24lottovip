<template>
  <InputGroup>
    <InputText v-model="name" :disabled="loading" />
    <Button icon="fa fa-save" :disabled="loading" @click="updateName" />
  </InputGroup>
</template>

<script setup lang="ts">
const props = defineProps<{ user: IAssistant }>()

const assistantStore = useAssistantStore()

const loading = ref(false)
const name = ref(props.user.name)

watch(
  () => props.user,
  () => {
    name.value = props.user.name
  },
)

function updateName() {
  loading.value = true

  nextTick(() => {
    assistantStore.updateName(props.user.id, name.value)

    loading.value = false
  })
}
</script>
