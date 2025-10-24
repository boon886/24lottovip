<template>
  <div class="w-full lg:w-[500px] rounded shadow-sm p-10 lg:p-lg mx-auto">
    <Card>
      <template #title>
        <LanguageSwitch class="float-right text-sm" />

        <img
          :class="[{ blur: !isProd() }]"
          src="/assets/images/logo01.png"
          style="--tw-blur: blur(0.4rem)"
        />
      </template>
      <template #content>
        <form @submit.prevent.stop="onSubmit">
          <div class="flex flex-col gap-4">
            <div class="flex flex-col gap-2">
              <label for="username" class="font-bold block">
                {{ $t('userform.username') }}
              </label>
              <IconField>
                <InputText
                  id="username"
                  v-model="username"
                  fluid
                  :disabled="loading"
                  :invalid="!!errors.username"
                />
                <InputIcon
                  v-if="errors.username"
                  class="pi pi-info-circle !text-red-400"
                />
              </IconField>
              <small
                v-if="errors.username"
                id="username-help"
                class="!text-red-400"
                >{{ errors.username }}</small
              >
            </div>

            <div class="flex flex-col gap-2">
              <div>
                <label for="password" class="font-bold block">
                  {{ $t('userform.password') }}
                </label>
                <small>{{ $t('userform.passwordNotice') }}</small>
              </div>
              <Password
                id="password"
                v-model="password"
                fluid
                toggle-mask
                :disabled="loading"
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
              <label for="captcha" class="font-bold flex items-center gap-6">
                {{ $t('userform.captcha') }}

                <div class="flex">
                  <img :src="captchaURL" />
                  <Button
                    text
                    rounded
                    severity="secondary"
                    icon="fa-solid fa-refresh"
                    @click="refreshCaptcha"
                  />
                </div>
              </label>
              <IconField>
                <InputText
                  id="captcha"
                  v-model="captcha"
                  fluid
                  :disabled="loading"
                  :invalid="!!errors.captcha"
                />
                <InputIcon
                  v-if="errors.captcha"
                  class="pi pi-info-circle !text-red-400"
                />
              </IconField>
              <small
                v-if="errors.captcha"
                id="captcha-help"
                class="!text-red-400"
              >
                {{ errors.captcha }}
              </small>
            </div>

            <div>
              <Button class="w-full" type="submit" :disabled="loading">
                {{ !loading ? $t('login.submit') : $t('login.waiting') }}
              </Button>
            </div>
          </div>
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { AxiosError } from 'axios'
import { useForm } from 'vee-validate'

const { t } = useI18n()
const auth = useAuth()

const title = computed(() => t('menu.login'))

useHead({
  title,
})

definePageMeta({
  layout: 'guest',
  toolbar: 'menu.login',
})

const router = useRouter()

const { errors, handleSubmit, setFieldError, defineField } = useForm({
  validationSchema: {
    username: 'required',
    password: 'required',
    captcha: 'required',
  },
})

const [username] = defineField('username')
const [password] = defineField('password')
const [captcha] = defineField('captcha')

const loading = ref(false)
const timestamp = ref(Date.now())

const captchaURL = computed(() => {
  const url = new URL('/api/captcha', window.location.origin)
  return url.toString() + '?t=' + timestamp.value
})

const onSubmit = handleSubmit(async (values) => {
  // TODO: Login

  try {
    loading.value = true
    await auth.login(values.username, values.password, values.captcha)

    router.replace('/')
  } catch (err) {
    loading.value = false
    if (err instanceof AxiosError) {
      if (err.response?.data.error.message === 'captcha') {
        setFieldError('captcha', t('login.error.captcha'))
      } else if (err.response?.data.error.message === 'invalid') {
        setFieldError('username', t('login.error.invalid'))
      }
    }
  }
})

function refreshCaptcha() {
  timestamp.value = Date.now()
}

onMounted(() => {
  refreshCaptcha()
})
</script>
