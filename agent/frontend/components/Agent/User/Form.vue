<template>
  <Card>
    <template #title>
      {{ $t(`agent.${isEditMode ? 'edit' : 'create'}.title`) }}
    </template>
    <template #content>
      <form @submit.prevent.stop="onSubmit">
        <div class="grid grid-cols-4 gap-3">
          <div class="flex flex-col gap-2">
            <label for="level" class="font-bold block">
              {{ $t('agent.list.level') }}
            </label>
            <IconField>
              <Select
                id="level"
                v-model="role"
                fluid
                :invalid="!!errors.role"
                :options="agentStore.agentSubLevels"
                :option-label="`name.${locale}`"
                option-value="id"
              >
              </Select>
              <InputIcon
                v-if="errors.role"
                class="pi pi-info-circle !text-red-400"
              />
            </IconField>
            <small v-if="errors.role" id="level-help" class="!text-red-400">
              {{ errors.role }}
            </small>
          </div>

          <div class="flex flex-col gap-2">
            <label for="username" class="font-bold block">
              {{ $t('userform.username') }}
            </label>
            <InputGroup>
              <InputGroupAddon v-if="!auth.isAdmin">
                {{ auth.user?.username }}
              </InputGroupAddon>
              <IconField>
                <InputText
                  id="username"
                  v-model="username"
                  fluid
                  :invalid="!!errors.username"
                  autocomplete="off"
                  autocorrect="off"
                  autocapitalize="off"
                />
                <InputIcon
                  v-if="errors.username"
                  class="pi pi-info-circle !text-red-400"
                />
              </IconField>
            </InputGroup>
            <small
              v-if="errors.username"
              id="username-help"
              class="!text-red-400"
            >
              {{ errors.username }}
            </small>
          </div>

          <div class="flex flex-col gap-2">
            <label for="name" class="font-bold block">
              {{ $t('agent.list.name') }}
            </label>
            <IconField>
              <InputText
                id="name"
                v-model="name"
                fluid
                :invalid="!!errors.name"
                autocomplete="off"
                autocorrect="off"
                autocapitalize="off"
              />
              <InputIcon
                v-if="errors.name"
                class="pi pi-info-circle !text-red-400"
              />
            </IconField>
            <small v-if="errors.name" id="name-help" class="!text-red-400">
              {{ errors.name }}
            </small>
          </div>

          <div class="flex flex-col gap-2">
            <label for="password" class="font-bold block">
              {{ $t('userform.password') }}
            </label>
            <IconField>
              <Password
                id="password"
                v-model="password"
                fluid
                toggle-mask
                :feedback="false"
                :invalid="!!errors.password"
                autocomplete="off"
                autocorrect="off"
                autocapitalize="off"
              />
              <InputIcon
                v-if="errors.password"
                class="pi pi-info-circle !text-red-400"
              />
            </IconField>
            <small
              v-if="errors.password"
              id="password-help"
              class="!text-red-400"
            >
              {{ errors.password }}
            </small>
          </div>

          <div class="flex flex-col gap-2">
            <label for="phone_number" class="font-bold block">
              {{ $t('userform.phoneNumber') }}
            </label>
            <IconField>
              <InputText
                id="phone_number"
                v-model="phoneNumber"
                fluid
                :invalid="!!errors.phone_number"
              />
              <InputIcon
                v-if="errors.phone_number"
                class="pi pi-info-circle !text-red-400"
              />
            </IconField>
            <small
              v-if="errors.phone_number"
              id="phone_number-help"
              class="!text-red-400"
            >
              {{ errors.phone_number }}
            </small>
          </div>

          <div class="flex flex-col gap-2">
            <label for="credit_limit" class="font-bold block">
              {{ $t('agent.form.credit_limit') }}
            </label>
            <InputGroup>
              <IconField>
                <InputNumber
                  id="credit_limit"
                  v-model="creditLimit"
                  fluid
                  :invalid="!!errors.credit_limit"
                  :min="0"
                  :max="maxCredit"
                />
                <InputIcon
                  v-if="errors.credit_limit"
                  class="pi pi-info-circle !text-red-400"
                />
              </IconField>
              <InputGroupAddon class="!bg-blue-500 !text-white">
                /{{ maxCredit !== undefined ? formatNumber(maxCredit) : '∞' }}
              </InputGroupAddon>
            </InputGroup>
            <small
              v-if="errors.credit_limit"
              id="credit_limit-help"
              class="!text-red-400"
            >
              {{ errors.credit_limit }}
            </small>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 mt-5">
          <div class="col-span-2">
            <span class="text-xl">
              {{ $t('agent.form.configure_fund_transfer') }}
            </span>
          </div>

          <div class="flex flex-col gap-5 border border-slate-200 rounded p-3">
            <div class="flex items-center gap-4">
              <span>
                {{ $t('agent.form.transfer_method') }}
              </span>

              <div class="flex flex-wrap gap-4">
                <div
                  v-for="(value, method) in txMehodsRadio"
                  :key="value"
                  class="flex items-center"
                >
                  <RadioButton
                    v-model="transferMethod"
                    :input-id="`tx_method_${method}`"
                    name="method"
                    :value="value"
                  />
                  <label :for="`tx_method_${method}`" class="ml-2">
                    {{ $t(`agent.form.${method}`) }}
                  </label>
                </div>
              </div>
            </div>

            <div v-if="transferMethod === 2" class="flex gap-2">
              <span>{{ $t('agent.form.select_day_of_week') }}</span>
              <div class="flex flex-wrap gap-4">
                <div
                  v-for="(day, value) in daysOfWeekCheckBox"
                  :key="value"
                  class="flex items-center"
                >
                  <Checkbox
                    v-model="daysOfWeek"
                    :input-id="`day_of_week_${day}`"
                    name="days_of_week"
                    :value="value"
                  />
                  <label :for="`day_of_week_${day}`" class="ml-2">
                    {{ $t(`day.${day}`) }}
                  </label>
                </div>
              </div>
            </div>

            <div v-if="transferMethod !== 1" class="flex items-center gap-2">
              <span>{{ $t('agent.form.amount') }}</span>
              <InputNumber
                v-model="amountPerDay"
                input-class="text-right"
                :min="1"
                :max="24 * 60 * 60"
                show-buttons
              />
              <span>{{ $t('agent.form.per_day') }}</span>
            </div>
          </div>

          <div class="flex flex-col gap-4">
            <Message severity="error">
              {{ $t('agent.form.save_to_configure') }}
            </Message>

            <div class="flex gap-4">
              <Button
                severity="info"
                icon="pi pi-save"
                :label="$t('save')"
                type="submit"
              />
              <Button
                v-if="!isEditMode"
                severity="warn"
                icon="pi pi-undo"
                :label="$t('back')"
                @click="router.push({ name: 'member-agent' })"
              />
            </div>
          </div>
        </div>
      </form>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { invoke } from '@vueuse/core'
import { useForm } from 'vee-validate'

const props = withDefaults(
  defineProps<{
    data?: IAgent | false
  }>(),
  {
    data: undefined,
  },
)

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const auth = useAuth()
const agentStore = useAgentStore()

const daysOfWeekCheckBox = {
  mon: 'monday',
  tue: 'tuesday',
  wed: 'wednesday',
  thu: 'thursday',
  fri: 'friday',
  sat: 'saturday',
  sun: 'sunday',
}

const txMehodsRadio = {
  freedom: 1,
  days_of_week: 2,
  everyday: 3,
}

const { isLoadAgents } = storeToRefs(agentStore)
const loading = ref(false)

const isEditMode = computed(() => props.data !== undefined)
const agentData = computed(() => toValue(props.data) || undefined)
const maxCredit = computed(() => {
  if (auth.user?.role?.type === RoleType.ADMIN) return undefined
  return auth.user?.totalCredit || 0
})

const { defineField, errors, handleSubmit } = useForm({
  initialValues: {
    role: null as string | null,
    username: '',
    password: '',
    name: '',
    phone_number: '',
    credit_limit: 0,
    transfer_method: 1,
    days_of_week: Object.keys(daysOfWeekCheckBox),
    amount_per_day: 1,
  },
})

const [role] = defineField('role')
const [username] = defineField('username')
const [password] = defineField('password')
const [name] = defineField('name')
const [phoneNumber] = defineField('phone_number')
const [creditLimit] = defineField('credit_limit')
const [transferMethod] = defineField('transfer_method')
const [daysOfWeek] = defineField('days_of_week')
const [amountPerDay] = defineField('amount_per_day')

const onSubmit = handleSubmit(async (values) => {
  loading.value = true
  try {
    const endpoint = isEditMode.value
      ? `/api/agent/${agentData.value?.id}/save`
      : '/api/agent/create'

    const { data } = await axios.post(endpoint, {
      role: values.role,
      username: values.username,
      password: values.password,
      name: values.name,
      phone_number: values.phone_number,
      credit_limit: values.credit_limit,
      transfer_method: values.transfer_method,
      days_of_week: values.days_of_week,
      amount_per_day: values.amount_per_day,
    })

    if (isEditMode.value) {
      toast.add({
        severity: 'success',
        summary: t('agent.edit.success'),
        life: 3000,
      })

      agentStore.updateAgent(data)
    } else {
      toast.add({
        severity: 'success',
        summary: t('agent.create.success.title'),
        life: 3000,
      })

      auth.fetch()
      agentStore.updateAgent(data.data)
      router.push(`/member/agent/${data.id}`)
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (err) {
    if (isEditMode.value) {
      toast.add({
        severity: 'error',
        summary: t('agent.edit.failed'),
        life: 3000,
      })
    }
  } finally {
    loading.value = false
  }
})

function assignForm(source: IAgent) {
  role.value = source.role?.id || null
  username.value = source.username.replace(
    new RegExp(`^${auth.user?.username}`),
    '',
  )
  // password
  name.value = source.name
  phoneNumber.value = source.phoneNumber
  creditLimit.value = source.totalCredit

  if (source.txConfig) {
    transferMethod.value = source.txConfig.rule
    amountPerDay.value = source.txConfig.amountPerDay

    const _daysOfWeek = []
    if (source.txConfig.mon) _daysOfWeek.push('mon')
    if (source.txConfig.tue) _daysOfWeek.push('tue')
    if (source.txConfig.wed) _daysOfWeek.push('wed')
    if (source.txConfig.thu) _daysOfWeek.push('thu')
    if (source.txConfig.fri) _daysOfWeek.push('fri')
    if (source.txConfig.sat) _daysOfWeek.push('sat')
    if (source.txConfig.sun) _daysOfWeek.push('sun')
    daysOfWeek.value = _daysOfWeek
  }
}

function copyAgent(id: string) {
  const sourceAgent = agentStore.getAgent(id)
  if (!sourceAgent) return

  assignForm(sourceAgent)
}

// Copy agent information
invoke(async () => {
  await until(isLoadAgents).toBe(true)
  if (route.query.copy && !props.data) copyAgent(route.query.copy.toString())

  if (props.data !== undefined) {
    const agentData = toValue(props.data)
    if (agentData) assignForm(agentData)
    watch(
      () => props.data,
      (newAgent) => {
        if (newAgent) assignForm(toValue(newAgent))
      },
    )
  }
})
</script>
