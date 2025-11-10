<template>
  <div>
    <table class="table table-bordered">
      <thead>
        <tr class="bg-blue">
          <td class="text-center">#</td>
          <td class="text-center">ชื่อผู้ใช้</td>
          <td class="text-center">ชื่อลูกค้า</td>
          <td class="text-center">ระดับ</td>
          <td class="text-center"></td>
          <td v-for="rateName in RateName" :key="rateName" class="text-center">
            {{ $t(`lotto.name.${rateName}`) }}
          </td>
        </tr>
        <tr>
          <td colspan="4">
            <div class="flex gap-3">
              <Button severity="help" label="บันทึก" @click="save" />
              <Button
                severity="secondary"
                label="กลับค่าเดิม"
                @click="resetToDefault"
              />
            </div>
          </td>
          <td class="text-center">
            <Checkbox
              :model-value="isCheckAll"
              :indeterminate="!isCheckAll && isCheckSome"
              :disabled="disabled"
              binary
              @update:model-value="toggleCheckAll"
            />
          </td>
          <td v-for="rateName in RateName" :key="rateName" class="text-center">
            <InputGroup fluid>
              <InputNumber
                :model-value="overridePayRateValue[rateName]"
                :disabled="disabled"
                input-class="text-center"
                placeholder="อัตราจ่าย"
                @update:model-value="(v) => overridePayRate(rateName, v)"
              />
              <InputNumber
                :model-value="overrideCommissionValue[rateName]"
                :disabled="disabled"
                input-class="text-center"
                placeholder="คอมมิชชั่น"
                @update:model-value="(v) => overrideCommission(rateName, v)"
              />
            </InputGroup>
          </td>
        </tr>
      </thead>
      <tbody>
        <template v-for="(user, index) in users" :key="user.id">
          <tr>
            <td>{{ index + 1 }}</td>
            <td>{{ user.username }}</td>
            <td>{{ user.name }}</td>
            <td>{{ user.role ? getName(user.role.name) : '-' }}</td>
            <td class="text-center">
              <Checkbox
                v-model="selectedUser"
                :disabled="disabled"
                :value="user.id"
              />
            </td>
            <td v-for="rateName in RateName" :key="rateName">
              <InputGroup fluid>
                <InputNumber
                  v-model="user.rate.rate[rateName]"
                  :disabled="disabled"
                  :input-class="[
                    'text-center',
                    { '!bg-amber-400': differentPayRate(user, rateName) },
                  ]"
                  placeholder="อัตราจ่าย"
                />
                <InputNumber
                  v-model="user.rate.commission[rateName]"
                  :disabled="disabled"
                  :input-class="[
                    'text-center',
                    { '!bg-amber-400': differentCommission(user, rateName) },
                  ]"
                  placeholder="คอมมิชชั่น"
                />
              </InputGroup>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import {
  enableRateNames as RateName,
  RateNameObject,
  type IRateName,
  type IUserPayRate,
  type IUserPayRateLotto,
} from '~/stores/lotto'
import { cloneDeep } from 'lodash-es'

type PayRate = IUserPayRateLotto & { rateId: string }
type UserRate = Pick<IUser, 'id' | 'username' | 'name' | 'role'> & {
  rate: PayRate
}

const props = withDefaults(
  defineProps<{
    lottoId: string
    rateId: string
    selectedUser?: string[]
  }>(),
  {
    selectedUser: () => [],
  },
)
const emit = defineEmits<{
  (e: 'update:selectedUser', selectedUser: string[]): void
}>()

const agentStore = useAgentStore()
const memberStore = useMemberStore()

const { agents } = storeToRefs(agentStore)
const { members } = storeToRefs(memberStore)

const saving = ref(false)
const loading = ref(true)
const selectedUser = useVModel(props, 'selectedUser', emit)
const users = ref<UserRate[]>([])
const overridePayRateValue = ref(RateNameObject<null | number>(null))
const overrideCommissionValue = ref(RateNameObject<null | number>(null))

// Logging for debugging
console.log('🔍 [PayRateTable] Component initialized')
console.log('📊 [PayRateTable] Props - lottoId:', props.lottoId, 'rateId:', props.rateId)
console.log('📊 [PayRateTable] Agents count:', agents.value.length)
console.log('📊 [PayRateTable] Members count:', members.value.length)
console.log('📊 [PayRateTable] Loading state:', loading.value)

const disabled = computed(() => saving.value || loading.value)
const defaultUsers = computed<UserRate[]>(() => {
  console.log('🔄 [PayRateTable] Computing defaultUsers...')
  console.log('📊 [PayRateTable] Agents:', agents.value.length, 'Members:', members.value.length)
  
  const agentUsers = agents.value.map((agent) => {
    const rate = agent.payRates.find((rate) => rate.rateId === props.rateId)
    console.log(`📊 [PayRateTable] Agent ${agent.username} - Found rate:`, !!rate)
    return {
      id: agent.id,
      username: agent.username,
      name: agent.name,
      role: agent.role,
      rate: getRateOrDefault(rate, props.lottoId),
    }
  })
  
  const memberUsers = members.value.map((member) => {
    const rate = member.payRates.find((rate) => rate.rateId === props.rateId)
    console.log(`📊 [PayRateTable] Member ${member.username} - Found rate:`, !!rate)
    return {
      id: member.id,
      username: member.username,
      name: member.name,
      role: member.role,
      rate: getRateOrDefault(rate, props.lottoId),
    }
  })
  
  const allUsers = [...agentUsers, ...memberUsers]
  console.log('✅ [PayRateTable] DefaultUsers computed:', allUsers.length, 'users')
  return allUsers
})
const isCheckAll = computed(() =>
  defaultUsers.value.every((user) => selectedUser.value.includes(user.id)),
)
const isCheckSome = computed(() =>
  defaultUsers.value.some((user) => selectedUser.value.includes(user.id)),
)

watch(defaultUsers, (newUsers, oldUsers) => {
  console.log('🔄 [PayRateTable] defaultUsers changed')
  console.log('📊 [PayRateTable] Old users count:', oldUsers?.length || 0)
  console.log('📊 [PayRateTable] New users count:', newUsers.length)
  console.log('📊 [PayRateTable] New users --->:', newUsers)
  
  users.value = cloneDeep(newUsers)
  selectedUser.value = newUsers.map((user) => user.id)
  
  console.log('✅ [PayRateTable] Users updated:', users.value.length, 'users')
  console.log('✅ [PayRateTable] Selected users:', selectedUser.value.length, 'users')
}, { immediate: true })

function overridePayRate(rateName: IRateName, value: number | null) {
  const isChange = overridePayRateValue.value[rateName] !== value
  if (!isChange) return

  overridePayRateValue.value[rateName] = value
  users.value.forEach((user) => {
    user.rate.rate[rateName] = value ?? 0
  })
}

function overrideCommission(rateName: IRateName, value: number | null) {
  const isChange = overrideCommissionValue.value[rateName] !== value
  if (!isChange) return

  overrideCommissionValue.value[rateName] = value
  users.value.forEach((user) => {
    user.rate.commission[rateName] = value ?? 0
  })
}

function differentPayRate(user: UserRate, rateName: IRateName) {
  const defaultUser = defaultUsers.value.find((u) => u.id === user.id)
  if (!defaultUser) return false
  return defaultUser.rate.rate[rateName] !== user.rate.rate[rateName]
}

function differentCommission(user: UserRate, rateName: IRateName) {
  const defaultUser = defaultUsers.value.find((u) => u.id === user.id)
  if (!defaultUser) return false
  return (
    defaultUser.rate.commission[rateName] !== user.rate.commission[rateName]
  )
}

function getRateOrDefault(
  rateObject: IUserPayRate | undefined,
  lottoId: string,
): PayRate {
  if (!rateObject) {
    return {
      rateId: props.rateId,
      enabled: true,
      lottoId,
      rate: RateNameObject(0),
      commission: RateNameObject(0),
    }
  }

  const rate = rateObject.lottos.find((rate) => rate.lottoId === lottoId)
  if (rate) return { ...rate, rateId: rateObject.id }

  return {
    rateId: props.rateId,
    enabled: true,
    lottoId,
    rate: RateNameObject(0),
    commission: RateNameObject(0),
  }
}

function resetToDefault() {
  overridePayRateValue.value = RateNameObject<null | number>(null)
  overrideCommissionValue.value = RateNameObject<null | number>(null)
  users.value = cloneDeep(defaultUsers.value)
}

function toggleCheckAll(value: boolean) {
  if (value) {
    selectedUser.value = users.value.map((user) => user.id)
  } else {
    selectedUser.value = []
  }
}

function save() {
  saving.value = true

  nextTick(async () => {
    const body = users.value
      .filter((user) => selectedUser.value.includes(user.id))
      .map((user) => ({
        userId: user.id,
        rateId: props.rateId,
        lottoId: props.lottoId,
        rate: cloneDeep(user.rate.rate),
        commission: cloneDeep(user.rate.commission),
      }))

    const { data } = await axios.post<IUser[]>('/api/payrate/multiple', body)

    if (data && data.length > 0) {
      agentStore.updateAgents(data)
      memberStore.updateMembers(data)
    }

    saving.value = false
    resetToDefault()
  })
}

Promise.all([agentStore.fetchAgents(), memberStore.fetchMembers()])
  .then(() => {
    console.log('✅ [PayRateTable] Agents and members loaded')
    console.log('📊 [PayRateTable] Agents count:', agents.value.length)
    console.log('📊 [PayRateTable] Members count:', members.value.length)
    console.log('📊 [PayRateTable] DefaultUsers after load:', defaultUsers.value.length)
    loading.value = false
    console.log('✅ [PayRateTable] Loading set to false')
  })
  .catch((error) => {
    console.error('❌ [PayRateTable] Error loading agents/members:', error)
    loading.value = false
  })
</script>
