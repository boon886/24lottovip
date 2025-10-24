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
                <Column
                  :pt="{
                    columnHeaderContent: {
                      class: 'justify-center',
                    },
                  }"
                  :rowspan="2"
                  :header="$t('lotto.share.max_pt_child')"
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
                  :header="$t('lotto.share.me', [auth.user?.username])"
                />
                <Column
                  :pt="{
                    columnHeaderContent: {
                      class: 'justify-center',
                    },
                  }"
                  :header="agent.username"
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
            <Column field="total" body-class="!text-center">
              <template #body="{ data }">{{ data.total_rate }}%</template>
            </Column>
            <Column field="keep" body-class="!text-center">
              <template #body="{ data }">
                {{ data.total_rate - data.receive_rate }}%
              </template>
            </Column>
            <Column field="share" body-class="!text-center">
              <template #body="{ data }">
                <InputNumber
                  suffix="%"
                  :disabled="saving"
                  :min="data.downline_rate"
                  :max="data.total_rate"
                  :min-fraction-digits="0"
                  :max-fraction-digits="2"
                  :step="0.5"
                  :model-value="data.receive_rate"
                  @update:model-value="(v) => updateRate(data.id, v)"
                />
              </template>
            </Column>
            <Column field="downline" body-class="!text-center">
              <template #body="{ data }">
                {{ data.downline_rate }}/{{ data.receive_rate }}%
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
const agentStore = useAgentStore()
const auth = useAuth()

const show = ref(true)
const saving = ref(false)
const expandedRowGroups = ref(
  lottoStore.categories.reduce((p, c) => {
    p.push(c.id)
    return p
  }, [] as string[]),
)

const agentId = inject('agentId') as ComputedRef<string>
const agent = inject('agent') as ComputedRef<IAgent>

const displayShareRate = computed(() => {
  const data = []

  for (const lotto of lottoStore.lottos) {
    const myShareRate = auth.user?.shareRates?.find(
      (pr) => pr.lottoId === lotto.id,
    )
    const shareRate = agent.value.shareRates?.find(
      (pr) => pr.lottoId === lotto.id,
    )

    const myReceiveRate = myShareRate?.receive_rate ?? 100

    if (!shareRate) {
      data.push({
        id: null,
        lottoId: lotto.id,
        lotto: lotto,
        group: lotto.group,
        enabled: true,
        total_rate: myReceiveRate,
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
      total_rate: myReceiveRate,
      receive_rate: shareRate.receive_rate,
      keep_rate: shareRate.keep_rate,
      downline_rate: shareRate.downline_rate,
    })
  }

  return data
})

function updateRate(rateId: string, value: number) {
  const rate = agent.value.shareRates?.find((rate) => rate.id === rateId)
  if (!rate) return

  Object.assign(rate, { receive_rate: value })

  agentStore.updateAgentShareRate(agentId.value, rateId, rate)
}

async function saveShareRate() {
  saving.value = true
  nextTick(() => {
    agentStore.saveAgentShareRate(agentId.value).then(() => {
      saving.value = false
    })
  })
}
</script>
