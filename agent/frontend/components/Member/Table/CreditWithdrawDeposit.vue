<template>
  <div v-if="isDeposit">
    <div class="flex justify-between">
      <span>เครดิตเงินฝาก</span>
      <span>{{ financialNumber(authStore.user?.remainCredit || 0) }}</span>
    </div>
    <div class="flex justify-between">
      <span>เครดิตสมาชิก</span>
      <span>{{ financialNumber(props.user.remainCredit) }}</span>
    </div>
    <div class="flex justify-between items-center">
      <span>จำนวนเงินฝาก</span>
      <InputNumber
        v-model="amount"
        :min-fraction-digits="2"
        :max-fraction-digits="2"
      />
    </div>
    <div class="flex justify-center items-center">
      <Button text rounded icon="fa-solid fa-save" @click="onSubmit" />
      <Button
        text
        rounded
        severity="secondary"
        icon="fa-solid fa-rotate-back"
        @click="onCancel"
      />
    </div>
  </div>
  <div v-else-if="isWithdraw">
    <div class="flex justify-between">
      <span>เครดิตสมาชิก</span>
      <span>{{ financialNumber(props.user.remainCredit) }}</span>
    </div>
    <div class="flex justify-between items-center">
      <span>จำนวนเงินฝาก</span>
      <InputNumber
        v-model="amount"
        :min-fraction-digits="2"
        :max-fraction-digits="2"
      />
    </div>
    <div class="flex justify-center items-center">
      <Button text rounded icon="fa-solid fa-save" @click="onSubmit" />
      <Button
        text
        rounded
        severity="secondary"
        icon="fa-solid fa-rotate-back"
        @click="onCancel"
      />
    </div>
  </div>
  <template v-else>
    <div class="flex justify-center items-center">
      <Button
        icon="fa-solid fa-circle-plus"
        size="large"
        text
        rounded
        @click="onClickDeposit"
      />
      <Button
        icon="fa-solid fa-circle-minus"
        size="large"
        severity="danger"
        text
        rounded
        @click="onClickWithdraw"
      />
    </div>
  </template>
</template>

<script setup lang="ts">
const props = defineProps<{ user: IMember }>()

const authStore = useAuth()
const memberStore = useMemberStore()

const isLoading = ref(false)
const isWithdraw = ref(false)
const isDeposit = ref(false)
const amount = ref(0)

function onClickWithdraw() {
  isWithdraw.value = true
  isDeposit.value = false
}

function onClickDeposit() {
  isWithdraw.value = false
  isDeposit.value = true
}

function onSubmit() {
  if ((!isWithdraw.value && !isDeposit.value) || amount.value === 0)
    return onCancel()

  isLoading.value = true
  nextTick(() => {
    const withdrawMode = isWithdraw.value

    axios
      .post(
        `/api/member/${props.user.id}/${withdrawMode ? 'withdraw' : 'deposit'}`,
        {
          amount: amount.value,
        },
      )
      .then(({ data }) => {
        if (data.success && data.data) {
          if (data.data.target) memberStore.updateMember(data.data.target)
          if (data.data.source) authStore.update(data.data.source)
        }
      })
      .catch(() => {})
      .finally(() => {
        isLoading.value = false
        onCancel()
      })
  })
}

function onCancel() {
  isWithdraw.value = false
  isDeposit.value = false
  amount.value = 0
}
</script>
