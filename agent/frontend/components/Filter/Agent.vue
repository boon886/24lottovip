<template>
  <div>
    <div>เลือกเอเย่นต์</div>

    <div class="flex gap-2 mb-2">
      <Button severity="info" label="เลือกทั้งหมด" @click="onSelectAll" />
      <Button
        severity="secondary"
        label="ไม่เลือกทั้งหมด"
        @click="onUnselectAll"
      />
    </div>

    <BlockUI :blocked="loading">
      <div class="border border-gray-100 p-1 flex flex-wrap gap-1">
        <div
          v-for="agent in choices"
          :key="agent.id"
          class="border rounded bg-gray-100 px-4 py-2 flex items-center gap-2"
        >
          <Checkbox v-model="selectedAgents" :value="agent.id" />
          <label for="ingredient1">{{ agent.username }}</label>
        </div>
      </div>
    </BlockUI>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: string[]
  data?: IUser[]
  selectAll?: boolean
  excludes?: string[]
  disabled?: boolean
  loading?: boolean
}>()
const emit = defineEmits<{
  (e: 'update:modelValue'): void
}>()

const agentStore = useAgentStore()

const selectedAgents = useVModel(props, 'modelValue', emit)

const choices = computed(() => {
  if (props.data) return props.data
  return agentStore.agents
})

const loading = computed(() => props.loading ?? false)

function onSelectAll() {
  selectedAgents.value = choices.value.map((agent) => agent.id)
}

function onUnselectAll() {
  selectedAgents.value = []
}

watch(
  () => props.data,
  () => {
    if (props.selectAll) onSelectAll()
  },
)

onMounted(() => {
  agentStore.fetchAgents().then(() => {
    if (props.selectAll) onSelectAll()
  })
})
</script>
