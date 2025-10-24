<template>
  <div>
    <table class="table table-bordered">
      <thead>
        <tr class="bg-sky-500">
          <th class="text-center">#</th>
          <th class="text-center">ชื่อผู้ใช้</th>
          <th class="text-center">ชื่อลูกค้า</th>
          <th class="text-center">ระดับ</th>
          <th class="text-center"></th>
          <th class="text-center">ทั้งหมดที่ได้มา</th>

          <template v-if="!props.isMember">
            <th class="text-center">ถือสู้เอง</th>
            <th class="text-center">ให้เอเย่นต์</th>
            <th class="text-center">เอเย่นต์ให้ลูก</th>
          </template>
          <template v-else>
            <th class="text-center">ผลักขึ้นสายบน</th>
            <th class="text-center">ถือสู้เอง</th>
          </template>
        </tr>

        <tr v-if="!props.isMember">
          <td colspan="99" class="text-center">
            <b class="text-red-500">
              !!! ไม่สามารถปรับ % ถือสู้ของเอเย่นต์
              ต่ำกว่าที่เอเย่นต์ให้ลูกสายไปแล้ว
            </b>
          </td>
        </tr>

        <tr>
          <td colspan="4">
            <div class="flex gap-2">
              <Button
                severity="help"
                label="บันทึก"
                :disabled="disabled"
                @click="submitForm"
              />
              <Button
                severity="secondary"
                label="กลับค่าเดิม"
                :disabled="disabled"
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

          <td></td>
          <td></td>
          <td class="text-center">
            <InputNumber
              fluid
              input-class="text-center"
              suffix="%"
              :model-value="overrideRateValue"
              :disabled="disabled"
              :min="0"
              :max="100"
              :min-fraction-digits="2"
              :max-fraction-digits="2"
              @update:model-value="overrideRate"
            />
          </td>

          <template v-if="!props.isMember">
            <td></td>
          </template>
        </tr>
      </thead>
      <tbody v-if="defaultRates.length === 0">
        <tr>
          <td colspan="99" class="text-center text-gray-400">
            -- ไม่มีผู้ใช้ --
          </td>
        </tr>
      </tbody>
      <tbody v-else>
        <tr v-for="(user, i) in defaultRates" :key="user.userId">
          <td class="text-cenert">{{ i + 1 }}</td>
          <td>
            <NuxtLink
              v-if="!props.isMember"
              :to="{
                name: 'member-sharing-userId',
                params: {
                  userId: user.userId,
                },
              }"
              class="text-sky-400 hover:text-sky-500"
            >
              {{ user.name }}
            </NuxtLink>
            <template v-else>{{ user.username }}</template>
          </td>
          <td class="text-center">{{ user.name }}</td>
          <td class="text-center">
            {{ !user.role ? '-' : getName(user.role.name) }}
          </td>
          <td class="text-center">
            <Checkbox
              v-model="selectedUser"
              :disabled="disabled"
              :value="user.userId"
            />
          </td>
          <td>{{ user.total_rate }}%</td>

          <template v-if="!props.isMember">
            <td>{{ user.total_rate - customRates[user.userId] }}%</td>
            <td>
              <InputNumber
                v-model="customRates[user.userId]"
                fluid
                suffix="%"
                :input-class="[
                  'text-center',
                  { '!bg-amber-400': differentRate(user) },
                ]"
                :disabled="disabled"
                :min="user.downline_rate"
                :max="user.total_rate"
                :min-fraction-digits="2"
                :max-fraction-digits="2"
                :step="0.5"
              />
            </td>
            <td>{{ user.downline_rate }}%</td>
          </template>
          <template v-else>
            <td>
              {{
                (user.total_rate - (customRates[user.userId] || 0)).toFixed(2)
              }}%
            </td>
            <td>
              <InputNumber
                v-model="customRates[user.userId]"
                fluid
                suffix="%"
                :input-class="[
                  'text-center',
                  { '!bg-amber-400': differentRate(user) },
                ]"
                :disabled="disabled"
                :min="0"
                :max="user.total_rate"
                :min-fraction-digits="2"
                :max-fraction-digits="2"
                :step="0.5"
              />
            </td>
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
type UserRate = {
  userId: string
  username: string
  name: string
  role?: IRole
  rateId: string | null
  lottoId: string
  enabled: boolean
  total_rate: number
  receive_rate: number
  keep_rate: number
  downline_rate: number
}

type RateForSave = {
  userId: string
  rateId: string | null
  lottoId: string
  value: number
}

const props = withDefaults(
  defineProps<{
    saving?: boolean
    loading?: boolean
    lottoId: string
    isMember?: boolean
    users?: IUser[]
    parentUser?: IUser
    selectedUser?: string[]
    selectAll?: boolean
  }>(),
  {
    users: () => [],
    selectedUser: () => [],
    selectAll: true,
  },
)

const emit = defineEmits<{
  (e: 'update:selectedUser', selectedUser: string[]): void
  (e: 'submit', rates: RateForSave[]): void
}>()

const auth = useAuth()

const selectedUser = useVModel(props, 'selectedUser', emit)

const customRates = ref<Record<string, number>>({})
const overrideRateValue = ref<number | null>(null)

const loading = computed(() => props.loading)
const saving = computed(() => props.saving)
const disabled = computed(() => saving.value || loading.value)

const isCheckAll = computed(() =>
  props.users.every((user) => selectedUser.value.includes(user.id)),
)
const isCheckSome = computed(() =>
  props.users.some((user) => selectedUser.value.includes(user.id)),
)

const defaultRates = computed<UserRate[]>(() => {
  const data: UserRate[] = []

  for (const user of props.users) {
    const myShareRate = props.parentUser?.shareRates?.find(
      (pr) => pr.lottoId === props.lottoId,
    )
    const shareRate = user.shareRates?.find(
      (pr) => pr.lottoId === props.lottoId,
    )

    const receiveRate = myShareRate?.receive_rate ?? 100

    if (!shareRate) {
      data.push({
        userId: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        rateId: null,
        lottoId: props.lottoId,
        enabled: true,
        total_rate: receiveRate,
        receive_rate: 0,
        keep_rate: 0,
        downline_rate: 0,
      })
      continue
    }

    const enabled = shareRate?.enabled === false ? false : true

    data.push({
      userId: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      rateId: shareRate.id,
      lottoId: props.lottoId,
      enabled,
      total_rate: receiveRate,
      receive_rate: shareRate.receive_rate,
      keep_rate: shareRate.keep_rate,
      downline_rate: shareRate.downline_rate,
    })
  }

  return data
})

watch(
  () => props.users,
  (users) => {
    customRates.value = {}

    if (props.selectAll) {
      selectedUser.value = users.map((user) => user.id)
    }

    for (const user of users) {
      const shareRate = user.shareRates?.find(
        (pr) => pr.lottoId === props.lottoId,
      )

      if (!shareRate) {
        customRates.value[user.id] = 0
        continue
      }

      if (props.isMember) {
        customRates.value[user.id] = shareRate.keep_rate
      } else {
        customRates.value[user.id] = shareRate.receive_rate
      }
    }
  },
)

watch(
  () => props.lottoId,
  () => {
    resetToDefault()
  },
)

function differentRate(userRate: UserRate) {
  const defaultRate = defaultRates.value.find(
    (rate) => rate.userId === userRate.userId,
  )
  const newRate = customRates.value[userRate.userId] ?? 0

  if (props.isMember) {
    return defaultRate?.keep_rate !== newRate
  } else {
    return defaultRate?.receive_rate !== newRate
  }
}

function overrideRate(value: number | null) {
  const isChange = overrideRateValue.value !== value
  if (!isChange) return

  overrideRateValue.value = value
  defaultRates.value.forEach((rate) => {
    customRates.value[rate.userId] =
      value ?? (props.isMember ? rate.keep_rate : rate.receive_rate)
  })
}

function submitForm() {
  const data: RateForSave[] = []

  for (const rate of defaultRates.value) {
    data.push({
      userId: rate.userId,
      lottoId: rate.lottoId,
      rateId: rate.rateId,
      value: customRates.value[rate.userId],
    })
  }

  emit('submit', data)
}

function resetToDefault() {
  overrideRateValue.value = null
  defaultRates.value.forEach((rate) => {
    customRates.value[rate.userId] = props.isMember
      ? rate.keep_rate
      : rate.receive_rate
  })
}

function toggleCheckAll(value: boolean) {
  if (value) {
    selectedUser.value = defaultRates.value.map((rate) => rate.userId)
  } else {
    selectedUser.value = []
  }
}
</script>
