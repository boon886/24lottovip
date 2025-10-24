<template>
  <div class="flex flex-col gap-3">
    <MemberUserForm :data="member" />
    <MemberUserPayRate />
    <MemberUserShareRate />
    <MemberUserMinMaxRate />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const memberStore = useMemberStore()

const memberId = computed(() => {
  return route.params.id.toString()
})

const member = computed(() => {
  return (
    memberStore.members.find((member) => member.id === memberId.value) || false
  )
})

provide('memberId', memberId)
provide('member', member)
</script>
