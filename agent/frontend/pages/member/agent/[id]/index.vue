<template>
  <div class="flex flex-col gap-3">
    <AgentUserForm :data="agent" />
    <AgentUserShareRate />
    <AgentUserPayRate />
    <AgentUserMinMaxRate />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const agentStore = useAgentStore()

const agentId = computed(() => {
  return route.params.id.toString()
})

const agent = computed(() => {
  return agentStore.agents.find((a) => a.id === agentId.value) || false
})

provide('agentId', agentId)
provide('agent', agent)
</script>
