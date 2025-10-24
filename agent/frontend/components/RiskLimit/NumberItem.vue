<template>
  <table v-if="rateName" class="table table-bordered">
    <tbody>
      <tr class="bg-sky-500">
        <td colspan="2" class="text-center">{{ rateName }}</td>
      </tr>
      <tr>
        <td class="text-center">
          <Checkbox
            :model-value="isSelectAll"
            :indeterminate="!isSelectAll && isSelectSome"
            :disabled="loading"
            binary
            @update:model-value="toggleSelectAll"
          />
        </td>
        <td>
          <div class="flex flex-col gap-2 items-center">
            <div>
              <InputMask
                v-model="number"
                size="small"
                placeholder="เลข"
                :mask="`${'9'.repeat(RateSpecialConfig[rateName].digits)}`"
                :disabled="loading"
              />
            </div>
            <div>=</div>
            <div>
              <InputNumber
                v-model="amount"
                size="small"
                placeholder="จำนวนเงิน"
                :min="0"
                :disabled="loading"
              />
            </div>
            <div>
              <div
                v-if="RateSpecialConfig[rateName].shuffle"
                class="flex gap-2 items-center"
              >
                <Checkbox
                  :id="`shuffle_${rateName}`"
                  v-model="shuffle"
                  binary
                />
                <label :for="`shuffle_${rateName}`">กลับเลข</label>
              </div>
              <template v-if="RateSpecialConfig[rateName].links">
                <div
                  v-for="linkRateName in RateSpecialConfig[rateName].links"
                  :key="linkRateName"
                  class="flex gap-2 items-center"
                >
                  <Checkbox
                    :id="`link_${rateName}_${linkRateName}`"
                    v-model="links"
                    :value="linkRateName"
                  />
                  <label :for="`link_${rateName}_${linkRateName}`">
                    {{ linkRateName }}
                  </label>
                </div>
              </template>
            </div>
            <div>
              <Button
                label="เพิ่ม"
                :disabled="loading || !number || !amount"
                @click="submitForm"
              />
            </div>
          </div>
        </td>
      </tr>
      <tr v-if="(items?.length ?? 0) === 0">
        <td colspan="2" class="text-center">ไม่มีข้อมูล</td>
      </tr>
      <template v-else>
        <tr v-for="item in items" :key="item.number">
          <td>
            <Checkbox
              v-model="selected"
              :value="item.number"
              :disabled="loading"
            />
          </td>
          <td>{{ item.number }} = {{ item.limit }}</td>
        </tr>
        <tr>
          <td colspan="99">
            <div>
              <InputNumber
                v-model="newAmount"
                fluid
                placeholder="จำนวนเงิน"
                :disabled="loading"
              />
            </div>
            <div class="flex justify-center gap-2 mt-2">
              <Button
                severity="warn"
                label="แก้ไข"
                :disabled="loading || !newAmount"
                @click="updateNumber"
              />
              <Button
                severity="danger"
                label="ลบ"
                :disabled="loading"
                @click="removeNumber"
              />
            </div>
          </td>
        </tr>
      </template>
    </tbody>
  </table>
</template>

<script setup lang="ts">
const props = defineProps<{
  rateName: IRateName
}>()

const toast = useToast()
const limitStore = useLimitStore()

const selectedLotto = inject<Ref<string>>('selectedLotto')
const selectedPeriod = inject<Ref<string>>('selectedPeriod')

const loading = ref(false)
const number = ref('')
const amount = ref<number>()
const shuffle = ref(false)
const links = ref<IRateName[]>([])

const selected = ref<string[]>([])
const newAmount = ref<number>()

const isSelectAll = computed(() =>
  items.value?.every((item) => selected.value.includes(item.number)),
)
const isSelectSome = computed(() =>
  items.value?.some((item) => selected.value.includes(item.number)),
)
const items = computed(() => limitStore.listNumber?.rates[props.rateName])

function resetForm() {
  number.value = ''
  amount.value = undefined
  shuffle.value = false
  links.value = []
  newAmount.value = undefined
  selected.value = []
}

function toggleSelectAll() {
  if (isSelectAll.value) {
    selected.value = []
  } else {
    selected.value = items.value?.map((item) => item.number) ?? []
  }
}

async function submitForm() {
  if (!selectedLotto?.value || !selectedPeriod?.value) return

  loading.value = true

  try {
    const { data } = await axios.post('/api/limit/number', {
      lotto: selectedLotto.value,
      period: selectedPeriod.value,
      rate: props.rateName,
      number: number.value,
      amount: amount.value,
      shuffle: shuffle.value,
      links: links.value,
    })

    limitStore.updateNumber(data)
    resetForm()
  } catch (e) {
    toast.add({
      severity: 'error',
      summary: 'เกิดข้อผิดพลาด',
      detail: 'ไม่สามารถเพิ่มข้อมูลได้',
    })
  }

  loading.value = false
}

async function updateNumber() {
  if (!selectedLotto?.value || !selectedPeriod?.value) return

  loading.value = true

  try {
    const { data } = await axios.put('/api/limit/number', {
      lotto: selectedLotto.value,
      period: selectedPeriod.value,
      rate: props.rateName,
      numbers: selected.value,
      amount: newAmount.value,
    })

    limitStore.updateNumber(data)
    resetForm()
  } catch (e) {
    toast.add({
      severity: 'error',
      summary: 'เกิดข้อผิดพลาด',
      detail: 'ไม่สามารถแก้ไขข้อมูลได้',
    })
  }

  loading.value = false
}

async function removeNumber() {
  if (!selectedLotto?.value || !selectedPeriod?.value) return

  loading.value = true

  try {
    const { data } = await axios.delete('/api/limit/number', {
      data: {
        lotto: selectedLotto.value,
        period: selectedPeriod.value,
        rate: props.rateName,
        numbers: selected.value,
      },
    })

    limitStore.updateNumber(data)
    resetForm()
  } catch (e) {
    toast.add({
      severity: 'error',
      summary: 'เกิดข้อผิดพลาด',
      detail: 'ไม่สามารถลบข้อมูลได้',
    })
  }

  loading.value = false
}
</script>
