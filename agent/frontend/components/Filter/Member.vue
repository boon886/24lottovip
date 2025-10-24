<template>
  <div>
    <div>เลือกสมาชิก</div>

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
          v-for="member in choices"
          :key="member.id"
          class="border rounded bg-gray-100 px-4 py-2 flex items-center gap-2"
        >
          <Checkbox v-model="selectedMembers" :value="member.id" />
          <label for="ingredient1">{{ member.username }}</label>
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

const memberStore = useMemberStore()

const selectedMembers = useVModel(props, 'modelValue', emit)

const choices = computed(() => {
  if (props.data) return props.data
  return memberStore.members
})

const loading = computed(() => props.loading ?? false)

function onSelectAll() {
  selectedMembers.value = choices.value.map((member) => member.id)
}

function onUnselectAll() {
  selectedMembers.value = []
}

watch(
  () => props.data,
  () => {
    if (props.selectAll) onSelectAll()
  },
)

onMounted(() => {
  memberStore.fetchMembers().then(() => {
    if (props.selectAll) onSelectAll()
  })
})
</script>
