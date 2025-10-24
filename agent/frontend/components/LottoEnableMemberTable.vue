<template>
  <BlockUI :blocked="disabled">
    <table class="table table-bordered">
      <thead>
        <tr class="bg-blue">
          <td class="text-center">#</td>
          <td class="text-center">ชื่อผู้ใช้</td>
          <td class="text-center">ชื่อลูกค้า</td>
          <td v-for="lotto in lottos" :key="lotto.id" class="text-center">
            {{ getName(lotto.name) }}
          </td>
        </tr>
      </thead>
      <tbody>
        <tr v-if="users.length === 0">
          <td colspan="99" class="text-center">- ไม่มีเอเย่นต์ -</td>
        </tr>
        <template v-for="(user, index) in users" :key="user.id">
          <tr>
            <td>{{ index + 1 }}</td>
            <td>{{ user.username }}</td>
            <td>{{ user.name }}</td>
            <td v-for="lotto in lottos" :key="lotto.id" class="text-center">
              <span v-if="user.lottos[lotto.id]" class="text-success"
                >เปิด</span
              >
              <span v-else class="text-danger"> ปิด </span>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </BlockUI>
</template>

<script setup lang="ts">
type UserRate = Pick<IUser, 'id' | 'username' | 'name' | 'role'> & {
  lottos: Record<string, boolean>
}

const props = withDefaults(
  defineProps<{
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
const lottos = computed(() => lottoStore.lottos)

const users = computed<UserRate[]>(() => [
  ...members.value.map((member) => ({
    id: member.id,
    username: member.username,
    name: member.name,
    lottos: lottos.value.reduce(
      (lottoMap, defaultLotto) => ({
        ...lottoMap,
        [defaultLotto.id]: getRateEnabled(defaultLotto, member),
      }),
      {},
    ),
  })),
])

function getRateEnabled(lotto: ILotto, user: IMember): boolean {
  const lottoRate = user.enableLottos.find(
    (setting) => setting.lottoId === lotto.id,
  )
  if (!lottoRate) return false
  return lottoRate.enabled
}

Promise.all([memberStore.fetchMembers(), lottoStore.fetchCategories()])
</script>
