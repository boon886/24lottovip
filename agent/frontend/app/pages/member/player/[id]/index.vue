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
  const id = route.params.id.toString()
  console.log('🔍 [Member Player Page] Member ID from route:', id)
  return id
})

const member = computed(() => {
  console.log('🔄 [Member Player Page] Computing member...')
  console.log('📊 [Member Player Page] MemberStore members count:', memberStore.members.length)
  console.log('📊 [Member Player Page] Looking for member ID:', memberId.value)
  
  const foundMember = memberStore.members.find((member) => member.id === memberId.value)
  
  if (foundMember) {
    console.log('✅ [Member Player Page] Member found:', foundMember)
    console.log('📊 [Member Player Page] Member payRates count:', foundMember.payRates?.length || 0)
    return foundMember
  } else {
    console.warn('⚠️ [Member Player Page] Member not found in store')
    console.warn('⚠️ [Member Player Page] Available member IDs:', memberStore.members.map(m => m.id))
    
    // Try to fetch member if not found
    if (memberStore.members.length === 0) {
      console.log('🔄 [Member Player Page] No members in store, fetching...')
      memberStore.fetchMembers().then(() => {
        console.log('✅ [Member Player Page] Members fetched, count:', memberStore.members.length)
      }).catch((error) => {
        console.error('❌ [Member Player Page] Error fetching members:', error)
      })
    }
    
    return false
  }
})

provide('memberId', memberId)
provide('member', member)

// Watch for member changes
watch(() => member.value, (newMember, oldMember) => {
  console.log('🔄 [Member Player Page] Member computed value changed')
  console.log('📊 [Member Player Page] Old member:', oldMember ? 'exists' : 'false/null')
  console.log('📊 [Member Player Page] New member:', newMember ? 'exists' : 'false/null')
}, { immediate: true })
</script>
