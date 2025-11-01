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
                :model-value="overrideMinValue[rateName]"
                :disabled="disabled"
                input-class="text-center"
                placeholder="ต่ำสุด"
                @update:model-value="(v) => overrideMin(rateName, v)"
              />
              <InputNumber
                :model-value="overrideMaxValue[rateName]"
                :disabled="disabled"
                input-class="text-center"
                placeholder="สูงสุด"
                @update:model-value="(v) => overrideMax(rateName, v)"
              />
            </InputGroup>

            <div class="text-center font-bold">
              <i class="mdi mdi-greater-than-or-equal" />
              <span class="text-sky-400">{{
                formatNumber(minimumRates[rateName] ?? 1)
              }}</span>
              <i class="mdi mdi-less-than-or-equal" />
              <span class="text-sky-400">{{
                formatNumber(maximumRates[rateName] ?? 10000)
              }}</span>
            </div>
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
                  v-model="user.rate.min[rateName]"
                  :min="minimumRates[rateName]"
                  :max="(user.rate.max[rateName] ?? 0) - 1"
                  :disabled="disabled"
                  :input-class="[
                    'text-center',
                    { '!bg-amber-400': differentMin(user, rateName) },
                  ]"
                  placeholder="ต่ำสุด"
                />
                <InputNumber
                  v-model="user.rate.max[rateName]"
                  :min="(user.rate.min[rateName] ?? 0) + 1"
                  :max="maximumRates[rateName]"
                  :disabled="disabled"
                  :input-class="[
                    'text-center',
                    { '!bg-amber-400': differentMax(user, rateName) },
                  ]"
                  placeholder="สูงสุด"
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
} from '~/stores/lotto'
import { cloneDeep } from 'lodash-es'

type UserRate = Pick<IUser, 'id' | 'username' | 'name' | 'role'> & {
  rate: IMinMaxRate
}

const props = withDefaults(
  defineProps<{ lottoId: string; selectedUser?: string[] }>(),
  {
    selectedUser: () => [],
  },
)
const emit = defineEmits<{
  (e: 'update:selectedUser', selectedUser: string[]): void
}>()

const authStore = useAuth()
const agentStore = useAgentStore()
const memberStore = useMemberStore()

const { agents } = storeToRefs(agentStore)
const { members } = storeToRefs(memberStore)

const saving = ref(false)
const loading = ref(true)
const selectedUser = useVModel(props, 'selectedUser', emit)
const users = ref<UserRate[]>([])
const overrideMinValue = ref(RateNameObject<null | number>(null))
const overrideMaxValue = ref(RateNameObject<null | number>(null))

const disabled = computed(() => saving.value || loading.value)
const defaultUsers = computed<UserRate[]>(() => [
  ...agents.value.map((agent) => ({
    id: agent.id,
    username: agent.username,
    name: agent.name,
    role: agent.role,
    rate: getRateOrDefault(agent.minMaxRates, props.lottoId),
  })),
  ...members.value.map((member) => ({
    id: member.id,
    username: member.username,
    name: member.name,
    role: member.role,
    rate: getRateOrDefault(member.minMaxRates, props.lottoId),
  })),
])
const minimumRates = computed(
  () =>
    authStore.user?.minMaxRates.find((rate) => rate.lottoId === props.lottoId)
      ?.min ?? {},
)
const maximumRates = computed(
  () =>
    authStore.user?.minMaxRates.find((rate) => rate.lottoId === props.lottoId)
      ?.max ?? {},
)
const isCheckAll = computed(() =>
  defaultUsers.value.every((user) => selectedUser.value.includes(user.id)),
)
const isCheckSome = computed(() =>
  defaultUsers.value.some((user) => selectedUser.value.includes(user.id)),
)

watch(defaultUsers, () => {
  users.value = cloneDeep(defaultUsers.value)
  selectedUser.value = defaultUsers.value.map((user) => user.id)
})

function overrideMin(rateName: IRateName, value: number | null) {
  const isChange = overrideMinValue.value[rateName] !== value
  if (!isChange) return

  overrideMinValue.value[rateName] = value
  users.value.forEach((user) => {
    user.rate.min[rateName] = value ?? minimumRates.value[rateName] ?? 1
  })
}

function overrideMax(rateName: IRateName, value: number | null) {
  const isChange = overrideMaxValue.value[rateName] !== value
  if (!isChange) return

  overrideMaxValue.value[rateName] = value
  users.value.forEach((user) => {
    user.rate.max[rateName] = value ?? maximumRates.value[rateName] ?? 10000
  })
}

function differentMin(user: UserRate, rateName: IRateName) {
  const defaultUser = defaultUsers.value.find((u) => u.id === user.id)
  if (!defaultUser) return false
  return defaultUser.rate.min[rateName] !== user.rate.min[rateName]
}

function differentMax(user: UserRate, rateName: IRateName) {
  const defaultUser = defaultUsers.value.find((u) => u.id === user.id)
  if (!defaultUser) return false
  return defaultUser.rate.max[rateName] !== user.rate.max[rateName]
}

function getRateOrDefault(
  minMaxRates: IMinMaxRate[],
  lottoId: string,
): IMinMaxRate {
  const rate = minMaxRates.find((rate) => rate.lottoId === lottoId)
  if (rate) return rate

  return {
    id: '',
    enabled: true,
    lottoId,
    min: RateNameObject(1),
    max: RateNameObject(10000),
  }
}

function resetToDefault() {
  overrideMinValue.value = RateNameObject<null | number>(null)
  overrideMaxValue.value = RateNameObject<null | number>(null)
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
        rateId: user.rate.id,
        lottoId: user.rate.lottoId,
        min: cloneDeep(user.rate.min),
        max: cloneDeep(user.rate.max),
      }))

    const { data } = await axios.post<IUser[]>('/api/minmax/multiple', body)

    if (data && data.length > 0) {
      agentStore.updateAgents(data)
      memberStore.updateMembers(data)
    }

    saving.value = false
    resetToDefault()
  })
}

Promise.all([agentStore.fetchAgents(), memberStore.fetchMembers()]).then(() => {
  loading.value = false
})
</script>
