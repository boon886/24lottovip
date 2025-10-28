<template>
  <div class="flex flex-col gap-4">
    <Card>
      <template #content>
        <Breadcrumb class="!p-0" :model="breadcrumbItems">
          <template #item="{ item }">
            <NuxtLink :to="item.url">
              {{ item.label }}
            </NuxtLink>
          </template>
        </Breadcrumb>
      </template>
    </Card>

    <Card class="header-bg-amber-400">
      <template #header>เลือกสินค้า</template>
      <template #content>
        <div class="flex items-center gap-3">
          <div>ตลาดหวย :</div>
          <SelectLotto v-model="selectedLotto" select-default />
          <Button
            severity="info"
            label="คัดลอกไปยังหวยอื่น"
            @click="openCopyDialog"
          />
        </div>
      </template>
    </Card>

    <Card class="header-bg-amber-400">
      <template #header>จัดการเอเย่นต์</template>
      <template #content>
        <ShareRateTable
          v-if="selectedLotto"
          v-model:selected-user="selectedAgents"
          :loading="loading"
          :saving="savingAgents"
          :lotto-id="selectedLotto"
          :users="agents"
          :parent-user="currentParent"
          @submit="saveAgents"
        />
      </template>
    </Card>

    <Card class="header-bg-amber-400">
      <template #header>จัดการสมาชิก</template>
      <template #content>
        <ShareRateTable
          v-if="selectedLotto"
          v-model:selected-user="selectedMembers"
          :loading="loading"
          :saving="savingMembers"
          :lotto-id="selectedLotto"
          :users="members"
          :parent-user="currentParent"
          is-member
          @submit="saveMembers"
        />
      </template>
    </Card>

    <CopySettingLottoDialog
      ref="copy-dialog"
      :source="selectedLotto"
      @submit="submitCopyDialog"
    />
  </div>
</template>

<script setup lang="ts">
import type { MenuItem } from 'primevue/menuitem'

type RateForSave = {
  userId: string
  rateId: string | null
  lottoId: string
  value: number
}

definePageMeta({
  toolbar: 'menu.2_4',
})

const { t } = useI18n()
const agentStore = useAgentStore()
const memberStore = useMemberStore()

const copyDialog = useTemplateRef('copy-dialog')

const title = computed(() => t('menu.2_4'))
const userId = useRouteParams('userId')

useHead({
  title,
})

const loading = ref(true)
const savingAgents = ref(false)
const savingMembers = ref(false)
const selectedLotto = ref(null)
const selectedAgents = ref([])
const selectedMembers = ref([])

const downline = ref<IUser[]>([])
const children = ref<IUser[]>([])

async function fetchShareRate() {
  loading.value = true

  const { data } = await axios.get('/api/share/view', {
    params: {
      lottoId: selectedLotto.value,
      userId: userId.value,
    },
  })

  downline.value = data.downline
  children.value = data.children
  loading.value = false
}

const agents = computed(() =>
  children.value.filter((user) => user.type === 'agent'),
)
const members = computed(() =>
  children.value.filter((user) => user.type === 'member'),
)

const breadcrumbItems = computed<MenuItem[]>(() =>
  downline.value.map((user, i) => ({
    label: user.username,
    disabled: i === downline.value.length - 1,
    url: i === 0 ? `/member/sharing` : `/member/sharing/${user.id}`,
  })),
)

const currentParent = computed(() => downline.value[downline.value.length - 1])

watch([selectedLotto], () => {
  fetchShareRate()
})

async function saveAgents(values: RateForSave[]) {
  savingAgents.value = true

  const { data } = await axios.post('/api/share/multiple', {
    type: 'agent',
    values,
  })

  children.value = data
  savingAgents.value = false
}

async function saveMembers(values: RateForSave[]) {
  savingMembers.value = true

  const { data } = await axios.post('/api/share/multiple', {
    type: 'member',
    values,
  })

  children.value = data
  savingMembers.value = false
}

function openCopyDialog() {
  copyDialog.value?.show()
}

async function submitCopyDialog(value: string[]) {
  copyDialog.value?.showLoading()

  const { data } = await axios.post('/api/share/multiple/copy', {
    users: [...selectedAgents.value, ...selectedMembers.value],
    source: selectedLotto.value,
    targets: value,
  })

  if (Array.isArray(data) && data.length > 0) {
    agentStore.updateAgents(data)
    memberStore.updateMembers(data)
  }

  children.value = data
  copyDialog.value?.hide()
}
</script>
