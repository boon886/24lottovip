<template>
  <div class="flex flex-col gap-4">
    <div>
      <Button outlined severity="contrast" @click="closeWindow">ปิด</Button>
    </div>

    <div class="card !mb-0 !px-4 !py-2 flex flex-col gap-3">
      <SelectLottoPeriod
        v-model="periodId"
        v-model:lotto="lottoCode"
        :disabled="loading"
        :closed="false"
        contained
      />

      <div class="flex gap-3 items-center">
        <div class="flex gap-3 items-center">
          <h3>ประเภท</h3>
          <SelectRateName
            v-model="filter.type"
            :default-value="'all'"
            all
            :disabled="loading"
          />
        </div>
        <div class="flex gap-3 items-center">
          <h3>หมายเลข</h3>
          <InputText v-model="filter.no" :disabled="loading" />
        </div>
        <div class="flex gap-3 items-center">
          <h3>เลขที่บิล</h3>
          <InputText v-model="filter.billId" :disabled="loading" />
        </div>
        <div class="flex gap-3 items-center">
          <h3>ชื่อผู้ใช้</h3>
          <InputText v-model="filter.username" :disabled="loading" />
        </div>
      </div>

      <div>
        <Button
          label="ค้นหา"
          icon="fa-solid fa-search"
          :disabled="loading"
          @click="fetchAvailable"
        />
      </div>
    </div>

    <BlockUI :blocked="loading">
      <Card>
        <template #content>
          <div class="flex items-center justify-between">
            <div>ทั้งหมด {{ totalRecords }} รายการ</div>

            <div class="flex items-center gap-3">
              <Button
                label="ทั้งหมด"
                :outlined="filter.refund !== null"
                @click="selectRefundFilter(null)"
              />
              <Button
                label="รายการถูก"
                :outlined="filter.refund !== true"
                @click="selectRefundFilter(true)"
              />
              <Button
                label="รายการเสีย"
                :outlined="filter.refund !== false"
                @click="selectRefundFilter(false)"
              />
            </div>
          </div>

          <div class="mt-4 overflow-auto overscroll-auto relative">
            <table class="table table-bordered !w-max min-w-full">
              <thead>
                <tr class="bg-sky-500">
                  <th>#</th>
                  <th>ชื่อผู้ใช้</th>
                  <th>ชื่อ</th>
                  <th>เลขที่บิล</th>
                  <!-- <th>อัตราจ่าย</th> -->
                  <th>เวลา</th>
                  <th>รายการ</th>
                  <th>จ่าย</th>
                  <th>ยอดแทง</th>
                  <th v-for="role in roles" :key="role.id">
                    <div>{{ getName(role.name) }}</div>
                    <div v-if="user?.role?.level === role.level">
                      ({{ user?.username }})
                    </div>
                  </th>
                  <th v-if="user?.role?.level !== 0">บริษัท ถือ</th>
                  <th>หมายเหตุ</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(data, i) in showData"
                  :key="`${data.id}-${data.detail.id}`"
                >
                  <td class="text-center">{{ i + filter.firstRow + 1 }}</td>
                  <td class="text-center">{{ data.buyerDetail.username }}</td>
                  <td class="text-center">{{ data.buyerDetail.name }}</td>
                  <td class="text-center">
                    <a>{{ data.id }}</a>
                  </td>
                  <!-- <td>บาทละ ...</td> -->
                  <td class="text-center">
                    {{ stringToDateTime(data.createdAt) }}
                  </td>
                  <td class="text-center">
                    <span class="text-success">
                      {{ $t(`lotto.name.${data.detail.typeofbet}`) }}
                    </span>
                    = {{ data.detail.betnumber }}
                  </td>
                  <td class="text-center">{{ data.detail.payRate }}</td>
                  <td class="text-right">{{ data.detail.price }}</td>
                  <td
                    v-for="(receive, i) in data.detail.receives"
                    :key="i"
                    :class="[
                      'text-right',
                      { 'bg-amber-100': i === currentRoleIndex },
                    ]"
                  >
                    <FinancialNumberWithFeedback
                      v-if="receive"
                      :amount="receive"
                    />
                  </td>
                  <!-- <td>{{ '' }}</td>
                  <td>{{ '' }}</td>
                  <td>{{ '' }}</td>
                  <td>{{ '' }}</td>
                  <td>{{ financialNumber(0) }}</td>
                  <td>{{ financialNumber(14) }}</td>
                  <td>{{ financialNumber(2.36) }}</td> -->
                  <td>{{ data.detail.remark }}</td>
                </tr>
              </tbody>
            </table>

            <div>
              <Paginator
                v-model:first="filter.firstRow"
                :rows="filter.perPage"
                :total-records="totalRecords"
              />
            </div>
          </div>
        </template>
      </Card>
    </BlockUI>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'winlose.title.by_type',
})

const { t } = useI18n()
const { user } = useAuth()
const lottoCode = useRouteParams<string>('lottoCode')
const periodId = useRouteParams<string>('periodId')

const title = computed(() => t('winlose.title.by_type'))

useHead({
  title,
})

const loading = ref(true)
const filter = reactive<{
  firstRow: number
  perPage: number
  type: string
  no: string
  billId: string
  username: string
  refund: boolean | null
}>({
  firstRow: 0,
  perPage: 50,
  type: 'all',
  no: '',
  billId: '',
  username: '',
  refund: null,
})
const rawData = ref<any>(null)

const totalRecords = computed(() => rawData.value?.total || 0)
const showData = computed(() => rawData.value?.data || [])
const roles = computed<IRole[]>(() => rawData.value?.roles || [])
const currentRoleIndex = computed(() =>
  roles.value.findIndex((role) => role.id === user?.role?.id),
)

watch(
  () => filter.firstRow,
  () => {
    fetchAvailable()
  },
)

function closeWindow() {
  window?.close()
}

function fetchAvailable() {
  loading.value = true

  // TODO: Real fetch data
  nextTick(async () => {
    const { data } = await axios.post('/api/items/outstanding/all', {
      product: lottoCode.value,
      period: periodId.value,
      filter,
    })

    rawData.value = data
    loading.value = false
  })
}

function selectRefundFilter(refund: boolean | null) {
  filter.refund = refund
  fetchAvailable()
}

fetchAvailable()
</script>
