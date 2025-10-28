<template>
  <Card>
    <template #title>
      <div class="cursor-pointer select-none" @click="show = !show">
        <i :class="`fa-solid fa-angles-${show ? 'up' : 'down'}`" />
        {{ $t('shareRate.title') }}
      </div>
    </template>
    <template #content>
      <div v-show="show">
        <div>
          <DataTable
            v-model:expanded-row-groups="expandedRowGroups"
            :value="displayShareRate"
            row-group-mode="subheader"
            group-rows-by="group.id"
            expandable-row-groups
            show-gridlines
          >
            <template #groupheader="{ data }">
              <span class="align-middle ml-2 font-bold">
                {{ data.lotto.name[locale] }}
              </span>
            </template>

            <ColumnGroup type="header">
              <Row>
                <Column
                  :pt="{
                    columnHeaderContent: {
                      class: 'justify-center',
                    },
                  }"
                  :rowspan="2"
                  :header="$t('lotto.market')"
                />
                <Column
                  :pt="{
                    columnHeaderContent: {
                      class: 'justify-center',
                    },
                  }"
                  :rowspan="2"
                  :header="$t('lotto.enable')"
                />
                <Column
                  :pt="{
                    columnHeaderContent: {
                      class: 'justify-center',
                    },
                  }"
                  :colspan="3"
                  :header="$t('lotto.share.title')"
                />
              </Row>
              <Row>
                <Column
                  :pt="{
                    columnHeaderContent: {
                      class: 'justify-center',
                    },
                  }"
                  :header="$t('lotto.share.all')"
                />
                <Column
                  :pt="{
                    columnHeaderContent: {
                      class: 'justify-center',
                    },
                  }"
                  :header="$t('lotto.share.pt_back_to_parent')"
                />
                <Column
                  :pt="{
                    columnHeaderContent: {
                      class: 'justify-center',
                    },
                  }"
                  :header="$t('lotto.share.me', [auth.user?.username])"
                />
              </Row>
            </ColumnGroup>

            <Column field="group.id"></Column>
            <Column :field="`lotto.name.${locale}`" />
            <Column field="enabled" body-class="!text-center">
              <template #body="{ data }">
                <ToggleSwitch :model-value="data.enabled" :disabled="saving" />
              </template>
            </Column>
            <Column field="a" body-class="!text-center">
              <template #body="{ data }"> {{ data.receive_rate }}% </template>
            </Column>
            <Column field="b" body-class="!text-center">
              <template #body="{ data }">
                {{ data.receive_rate - data.keep_rate }}%
              </template>
            </Column>
            <Column field="c" body-class="!text-center">
              <template #body="{ data }">
                <InputNumber
                  suffix="%"
                  :disabled="saving"
                  :min="0"
                  :max="100"
                  :min-fraction-digits="2"
                  :max-fraction-digits="2"
                  :model-value="data.keep_rate"
                  @update:model-value="(v) => updateKeepRate(data.id, v)"
                />
              </template>
            </Column>
          </DataTable>
        </div>
        <div>
          <Button
            :disabled="saving"
            icon="pi pi-save"
            label="บันทึก อัตราจ่าย/คอมมิชชั่น"
            @click="saveShareRate"
          />
        </div>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
const { locale } = useI18n()
const lottoStore = useLottoStore()
const memberStore = useMemberStore()
const auth = useAuth()

const show = ref(true)
const saving = ref(false)
const expandedRowGroups = ref(
  lottoStore.categories.reduce((p, c) => {
    p.push(c.id)
    return p
  }, [] as string[]),
)

const memberId = inject('memberId') as ComputedRef<string>
const member = inject('member') as ComputedRef<IMember>

const displayShareRate = computed(() => {
  const data = []

  for (const lotto of lottoStore.lottos) {
    const shareRate = member.value.shareRates?.find(
      (pr) => pr.lottoId === lotto.id,
    )

    if (!shareRate) {
      data.push({
        id: null,
        lottoId: lotto.id,
        lotto: lotto,
        group: lotto.group,
        enabled: true,
        receive_rate: 0,
        keep_rate: 0,
        downline_rate: 0,
      })
      continue
    }

    const enabled = shareRate?.enabled === false ? false : true

    data.push({
      id: shareRate.id,
      lottoId: lotto.id,
      lotto: lotto,
      group: lotto.group,
      enabled,
      receive_rate: shareRate.receive_rate,
      keep_rate: shareRate.keep_rate,
      downline_rate: shareRate.downline_rate,
    })
  }

  return data
})

function updateKeepRate(rateId: string, value: number) {
  const rate = member.value.shareRates?.find((rate) => rate.id === rateId)
  if (!rate) return

  Object.assign(rate, { keep_rate: value })

  memberStore.updateMemberShareRate(memberId.value, rateId, rate)
}

async function saveShareRate() {
  saving.value = true
  nextTick(() => {
    memberStore.saveMemberShareRate(memberId.value).then(() => {
      saving.value = false
    })
  })
}
</script>
