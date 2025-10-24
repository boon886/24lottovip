<template>
  <BlockUI :blocked="disabled">
    <table class="table table-bordered">
      <thead>
        <tr class="bg-blue">
          <td class="text-center">#</td>
          <td class="text-center">ชื่อผู้ใช้</td>
          <td class="text-center">ชื่อลูกค้า</td>
          <td v-for="rate in payRates" :key="rate.id" class="text-center">
            {{ getName(rate.name) }}
          </td>
        </tr>
      </thead>
      <tbody>
        <tr v-if="users.length === 0">
          <td colspan="99" class="text-center">- ไม่มีสมาชิก -</td>
        </tr>
        <template v-for="(user, index) in users" :key="user.id">
          <tr>
            <td>{{ index + 1 }}</td>
            <td>{{ user.username }}</td>
            <td>{{ user.name }}</td>
            <td v-for="rate in payRates" :key="rate.id" class="text-center">
              <span v-if="user.rates[rate.id]" class="text-success">เปิด</span>
              <span v-else class="text-danger">ปิด</span>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </BlockUI>
</template>

<script setup lang="ts">
type UserRate = Pick<IUser, 'id' | 'username' | 'name' | 'role'> & {
  rates: Record<string, boolean>
}

const props = withDefaults(
  defineProps<{
    lottoId: string
    loading?: boolean
  }>(),
  {
    loading: false,
  },
)

const memberStore = useMemberStore()
const lottoStore = useLottoStore()

const { members } = storeToRefs(memberStore)

const disabled = computed(() => props.loading)
const payRates = computed(() => lottoStore.payRateDefault)

const users = computed<UserRate[]>(() => [
  ...members.value.map((member) => ({
    id: member.id,
    username: member.username,
    name: member.name,
    rates: payRates.value.reduce(
      (rateMap, defaultRate) => ({
        ...rateMap,
        [defaultRate.id]: getRateEnabled(defaultRate, member),
      }),
      {},
    ),
  })),
])

function getRateEnabled(defaultPayRate: IPayRate, user: IMember): boolean {
  const rate = user.payRates.find((rate) => rate.rateId === defaultPayRate.id)
  if (!rate) {
    const lottoRate = defaultPayRate.lottos.find(
      (rate) => rate.lottoId === props.lottoId,
    )
    if (!lottoRate) return false
    return lottoRate.enabled
  }

  const lottoRate = rate.lottos.find((rate) => rate.lottoId === props.lottoId)
  if (!lottoRate) return false

  return lottoRate.enabled
}

Promise.all([memberStore.fetchMembers(), lottoStore.fetchPayRates()])
</script>
