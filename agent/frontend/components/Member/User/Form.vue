<template>
  <Card>
    <template #title>
      {{ $t(`player.${isEditMode ? 'edit' : 'create'}.title`) }}
    </template>
    <template #content>
      <form @submit.prevent.stop="onSubmit">
        <div class="grid grid-cols-4 gap-3">
          <div class="flex flex-col gap-2">
            <label for="level" class="font-bold block">
              {{ $t('player.list.level') }}
            </label>
            <IconField>
              <Select
                id="level"
                :invalid="!!errors.role"
                :options="[
                  {
                    id: 'mebmer',
                    name: {
                      th: 'เมมเบอร์',
                      en: 'Member',
                    },
                  },
                ]"
                :option-label="`name.${locale}`"
                option-value="id"
                model-value="mebmer"
                fluid
                disabled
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
              {{ $t('player.list.name') }}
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

          <!-- <div class="flex flex-col gap-2">
            <label for="credit_limit" class="font-bold block">
              {{ $t('player.form.credit_limit') }}
            </label>
            <InputGroup>
              <IconField>
                <InputNumber
                  id="credit_limit"
                  v-model="creditLimit"
                  fluid
                  :invalid="!!errors.credit_limit"
                  :min="0"
                  :max="auth.user?.totalCredit || 0"
                />
                <InputIcon
                  v-if="errors.credit_limit"
                  class="pi pi-info-circle !text-red-400"
                />
              </IconField>
              <InputGroupAddon class="!bg-blue-500 !text-white">
                /{{ formatNumber(auth.user?.totalCredit || 0) }}
              </InputGroupAddon>
            </InputGroup>
            <small
              v-if="errors.credit_limit"
              id="credit_limit-help"
              class="!text-red-400"
            >
              {{ errors.credit_limit }}
            </small>
          </div> -->
        </div>

        <div class="grid grid-cols-2 gap-3 mt-5">
          <div class="flex flex-col gap-4">
            <Message severity="error">
              {{ $t('player.form.save_to_configure') }}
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
                @click="router.push({ name: 'member-player' })"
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
    data?: IMember | false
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
const memberStore = useMemberStore()

const { isLoadMember } = storeToRefs(memberStore)
const loading = ref(false)

const isEditMode = computed(() => props.data !== undefined)
const playerData = computed(() => toValue(props.data) || undefined)

const { defineField, errors, handleSubmit } = useForm({
  initialValues: {
    role: null as string | null,
    username: '',
    password: '',
    name: '',
    phone_number: '',
    credit_limit: 0,
  },
})

const [role] = defineField('role')
const [username] = defineField('username')
const [password] = defineField('password')
const [name] = defineField('name')
const [phoneNumber] = defineField('phone_number')
const [creditLimit] = defineField('credit_limit')

const onSubmit = handleSubmit(async (values) => {
  loading.value = true
  try {
    const endpoint = isEditMode.value
      ? `/api/member/${playerData.value?.id}/save`
      : '/api/member/create'

    const { data } = await axios.post(endpoint, {
      role: values.role,
      username: values.username,
      password: values.password,
      name: values.name,
      phone_number: values.phone_number,
      credit_limit: values.credit_limit,
    })

    if (isEditMode.value) {
      toast.add({
        severity: 'success',
        summary: t('player.edit.success'),
        life: 3000,
      })

      memberStore.updateMember(data)
    } else {
      toast.add({
        severity: 'success',
        summary: t('player.create.success.title'),
        life: 3000,
      })

      auth.fetch()
      memberStore.updateMember(data.data)
      router.push(`/member/player/${data.id}`)
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (err) {
    if (isEditMode.value) {
      toast.add({
        severity: 'error',
        summary: t('player.edit.failed'),
        life: 3000,
      })
    }
  } finally {
    loading.value = false
  }
})

function assignForm(source: IMember) {
  role.value = source.role?.id || null
  username.value = source.username.replace(
    new RegExp(`^${auth.user?.username}`),
    '',
  )
  // password
  name.value = source.name
  phoneNumber.value = source.phoneNumber
  creditLimit.value = source.totalCredit
}

function copyPlayer(id: string) {
  const sourceAgent = memberStore.getMember(id)
  if (!sourceAgent) return

  assignForm(sourceAgent)
}

// Copy agent information
invoke(async () => {
  await until(isLoadMember).toBe(true)
  if (route.query.copy && !props.data) copyPlayer(route.query.copy.toString())

  if (props.data !== undefined) {
    const playerData = toValue(props.data)
    if (playerData) assignForm(playerData)
    watch(
      () => props.data,
      (newAgent) => {
        if (newAgent) assignForm(toValue(newAgent))
      },
    )
  }
})
</script>
