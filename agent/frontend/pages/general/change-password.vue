<template>
  <Card>
    <template #content>
      <form
        class="max-w-96 flex flex-col gap-4"
        @submit.prevent.stop="onSubmit"
      >
        <div class="flex flex-col gap-2">
          <div>
            <label for="oldPassword" class="font-bold block">
              {{ $t('userform.oldPassword') }}
            </label>
            <small>{{ $t('userform.passwordNotice') }}</small>
          </div>
          <Password
            id="oldPassword"
            v-model="oldPassword"
            fluid
            toggle-mask
            :feedback="false"
            :invalid="!!errors.oldPassword"
          />
          <small
            v-if="errors.oldPassword"
            id="password-help"
            class="!text-red-400"
            >{{ errors.oldPassword }}</small
          >
        </div>

        <div class="flex flex-col gap-2">
          <div>
            <label for="password" class="font-bold block">
              {{ $t('userform.newPassword') }}
            </label>
            <small>{{ $t('userform.passwordNotice') }}</small>
          </div>
          <Password
            id="password"
            v-model="password"
            fluid
            toggle-mask
            :feedback="false"
            :invalid="!!errors.password"
          />
          <small
            v-if="errors.password"
            id="password-help"
            class="!text-red-400"
            >{{ errors.password }}</small
          >
        </div>

        <div class="flex flex-col gap-2">
          <div>
            <label for="confirmPassword" class="font-bold block">
              {{ $t('userform.confirmPassword') }}
            </label>
          </div>
          <Password
            id="confirmPassword"
            v-model="confirmPassword"
            fluid
            toggle-mask
            :feedback="false"
            :invalid="!!errors.confirmPassword"
          />
          <small
            v-if="errors.confirmPassword"
            id="password-help"
            class="!text-red-400"
            >{{ errors.confirmPassword }}</small
          >
        </div>

        <div>
          <Button
            color="blue"
            type="submit"
            :label="$t('save')"
            icon="pi pi-save"
          />
        </div>
      </form>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { AxiosError } from 'axios'
import { useForm } from 'vee-validate'

definePageMeta({
  toolbar: 'sidebar.change_password',
})

const { t } = useI18n()
const auth = useAuth()

const title = computed(() => t('sidebar.change_password'))

useHead({
  title,
})

const toast = useToast()

const { errors, handleSubmit, setFieldError, defineField, resetForm } = useForm(
  {
    validationSchema: {
      oldPassword: 'required',
      password: 'required',
      confirmPassword: 'required',
    },
  },
)

const [oldPassword] = defineField('oldPassword')
const [password] = defineField('password')
const [confirmPassword] = defineField('confirmPassword')

const onSubmit = handleSubmit(async (values) => {
  // TODO: Login

  try {
    await axios.post('/api/user/change-password', {
      oldPassword: values.oldPassword,
      newPassword: values.password,
      confirmPassword: values.confirmPassword,
    })

    toast.add({
      severity: 'success',
      summary: t('changePassword.success.title'),
      life: 3000,
    })
    auth.fetch()
    resetForm()
  } catch (err) {
    if (err instanceof AxiosError) {
      if (err.response?.data.error.message === 'old_password_invalid') {
        setFieldError(
          'oldPassword',
          t('changePassword.error.old_password_invalid'),
        )
      } else if (
        err.response?.data.error.message === 'confirm_password_mismatch'
      ) {
        setFieldError(
          'oldPassword',
          t('changePassword.error.confirm_password_mismatch'),
        )
      }
    }
  }
})
</script>
