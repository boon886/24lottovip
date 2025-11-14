<template>
  <div class="flex flex-col gap-4">
    <div class="text-2xl font-semibold">ตั้งค่า LINE OA</div>

    <Card>
      <template #content>
        <TabView v-model:activeIndex="activeTab">
          <TabPanel header="ตั้งค่า LINE OA">
            <form
              class="max-w-2xl flex flex-col gap-4 mt-4"
              @submit.prevent.stop="onSubmit"
            >
              <div class="flex flex-col gap-2">
                <label for="channelAccessToken" class="font-bold block">
                  Channel Access Token
                </label>
                <IconField>
                  <InputText
                    id="channelAccessToken"
                    v-model="channelAccessToken"
                    fluid
                    :disabled="loading"
                    :invalid="!!errors.channelAccessToken"
                    placeholder="ใส่ Channel Access Token จาก LINE Developers Console"
                  />
                  <InputIcon
                    v-if="errors.channelAccessToken"
                    class="pi pi-info-circle !text-red-400"
                  />
                </IconField>
                <small
                  v-if="errors.channelAccessToken"
                  id="channelAccessToken-help"
                  class="!text-red-400"
                  >{{ errors.channelAccessToken }}</small
                >
              </div>

              <div class="flex flex-col gap-2">
                <label for="channelSecret" class="font-bold block">
                  Channel Secret
                </label>
                <IconField>
                  <InputText
                    id="channelSecret"
                    v-model="channelSecret"
                    fluid
                    :disabled="loading"
                    :invalid="!!errors.channelSecret"
                    placeholder="ใส่ Channel Secret จาก LINE Developers Console"
                  />
                  <InputIcon
                    v-if="errors.channelSecret"
                    class="pi pi-info-circle !text-red-400"
                  />
                </IconField>
                <small
                  v-if="errors.channelSecret"
                  id="channelSecret-help"
                  class="!text-red-400"
                  >{{ errors.channelSecret }}</small
                >
              </div>

              <div class="flex flex-col gap-2">
                <label for="channelId" class="font-bold block">
                  Channel ID
                </label>
                <IconField>
                  <InputText
                    id="channelId"
                    v-model="channelId"
                    fluid
                    :disabled="loading"
                    :invalid="!!errors.channelId"
                    placeholder="ใส่ Channel ID จาก LINE Developers Console"
                  />
                  <InputIcon
                    v-if="errors.channelId"
                    class="pi pi-info-circle !text-red-400"
                  />
                </IconField>
                <small
                  v-if="errors.channelId"
                  id="channelId-help"
                  class="!text-red-400"
                  >{{ errors.channelId }}</small
                >
              </div>

              <div class="flex flex-col gap-2">
                <label for="liffId" class="font-bold block">
                  LIFF ID (ไม่บังคับ)
                </label>
                <IconField>
                  <InputText
                    id="liffId"
                    v-model="liffId"
                    fluid
                    :disabled="loading"
                    placeholder="ใส่ LIFF ID สำหรับเปิดหน้าเว็บผ่าน LINE"
                  />
                </IconField>
                <small class="text-gray-500">
                  LIFF ID สำหรับเปิดหน้าเว็บ Frontend ผ่าน LINE
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="webhookUrl" class="font-bold block">
                  Webhook URL (ไม่บังคับ)
                </label>
                <IconField>
                  <InputText
                    id="webhookUrl"
                    v-model="webhookUrl"
                    fluid
                    :disabled="loading"
                    placeholder="https://yourdomain.com/webhook"
                  />
                </IconField>
                <small class="text-gray-500">
                  URL สำหรับรับ webhook จาก LINE Messaging API
                </small>
              </div>

              <div class="flex gap-2">
                <Button
                  type="submit"
                  :label="$t('save')"
                  icon="pi pi-save"
                  :disabled="loading"
                  :loading="loading"
                />
                <Button
                  type="button"
                  :label="$t('back')"
                  icon="pi pi-arrow-left"
                  severity="secondary"
                  @click="fetchConfig"
                />
              </div>
            </form>
          </TabPanel>

          <TabPanel header="เลขบัญชีธนาคาร">
            <form
              class="max-w-2xl flex flex-col gap-4 mt-4"
              @submit.prevent.stop="onSubmitBank"
            >
              <div class="flex flex-col gap-2">
                <label for="bankName" class="font-bold block">
                  ชื่อธนาคาร
                </label>
                <IconField>
                  <InputText
                    id="bankName"
                    v-model="bankName"
                    fluid
                    :disabled="loadingBank"
                    :invalid="!!errorsBank.bankName"
                    placeholder="เช่น ธนาคารกสิกรไทย"
                  />
                  <InputIcon
                    v-if="errorsBank.bankName"
                    class="pi pi-info-circle !text-red-400"
                  />
                </IconField>
                <small
                  v-if="errorsBank.bankName"
                  id="bankName-help"
                  class="!text-red-400"
                  >{{ errorsBank.bankName }}</small
                >
              </div>

              <div class="flex flex-col gap-2">
                <label for="accountNumber" class="font-bold block">
                  เลขบัญชี
                </label>
                <IconField>
                  <InputText
                    id="accountNumber"
                    v-model="accountNumber"
                    fluid
                    :disabled="loadingBank"
                    :invalid="!!errorsBank.accountNumber"
                    placeholder="เช่น 123-456-7890"
                    inputmode="numeric"
                  />
                  <InputIcon
                    v-if="errorsBank.accountNumber"
                    class="pi pi-info-circle !text-red-400"
                  />
                </IconField>
                <small
                  v-if="errorsBank.accountNumber"
                  id="accountNumber-help"
                  class="!text-red-400"
                  >{{ errorsBank.accountNumber }}</small
                >
                <small class="text-gray-500">
                  กรอกเฉพาะตัวเลขเท่านั้น ไม่ต้องใส่ขีด (-)
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="accountName" class="font-bold block">
                  ชื่อบัญชี
                </label>
                <IconField>
                  <InputText
                    id="accountName"
                    v-model="accountName"
                    fluid
                    :disabled="loadingBank"
                    :invalid="!!errorsBank.accountName"
                    placeholder="เช่น สมชาย ใจดี"
                  />
                  <InputIcon
                    v-if="errorsBank.accountName"
                    class="pi pi-info-circle !text-red-400"
                  />
                </IconField>
                <small
                  v-if="errorsBank.accountName"
                  id="accountName-help"
                  class="!text-red-400"
                  >{{ errorsBank.accountName }}</small
                >
              </div>

              <div class="flex gap-2">
                <Button
                  type="submit"
                  :label="$t('save')"
                  icon="pi pi-save"
                  :disabled="loadingBank"
                  :loading="loadingBank"
                />
                <Button
                  type="button"
                  :label="$t('back')"
                  icon="pi pi-arrow-left"
                  severity="secondary"
                  @click="fetchBankConfig"
                />
              </div>
            </form>
          </TabPanel>
        </TabView>
      </template>
    </Card>

    <Toast />
  </div>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

definePageMeta({
  toolbar: 'menu.5_1',
})

const { t } = useI18n()

const title = computed(() => t('menu.5_1'))

useHead({
  title,
})

const toast = useToast()

const activeTab = ref(0)

// LINE OA Form
const { errors, handleSubmit, setFieldError, defineField, resetForm } = useForm({
  validationSchema: {
    channelAccessToken: 'required',
    channelSecret: 'required',
    channelId: 'required',
  },
})

const [channelAccessToken] = defineField('channelAccessToken')
const [channelSecret] = defineField('channelSecret')
const [channelId] = defineField('channelId')
const liffId = ref('')
const webhookUrl = ref('')

const loading = ref(false)

async function fetchConfig() {
  loading.value = true
  try {
    const { data } = await axios.get('/api/line-oa/config')
    if (data) {
      channelAccessToken.value = data.channelAccessToken || ''
      channelSecret.value = data.channelSecret || ''
      channelId.value = data.channelId || ''
      liffId.value = data.liffId || ''
      webhookUrl.value = data.webhookUrl || ''
    }
  } catch (err: any) {
    // ถ้ายังไม่มี config ก็ไม่เป็นไร
    if (err.response?.status !== 404) {
      console.error('Error fetching LINE OA config:', err)
    }
  }
  loading.value = false
}

const onSubmit = handleSubmit(async (values) => {
  try {
    loading.value = true
    await axios.post('/api/line-oa/config', {
      channelAccessToken: values.channelAccessToken,
      channelSecret: values.channelSecret,
      channelId: values.channelId,
      liffId: liffId.value || undefined,
      webhookUrl: webhookUrl.value || undefined,
    })

    toast.add({
      severity: 'success',
      summary: 'บันทึกการตั้งค่า LINE OA สำเร็จ!',
      life: 3000,
    })
  } catch (err: any) {
    const errorMessage =
      err.response?.data?.error || 'บันทึกการตั้งค่าไม่สำเร็จ!'
    toast.add({
      severity: 'error',
      summary: errorMessage,
      life: 3000,
    })
    console.error('Error saving LINE OA config:', err)
  }
  loading.value = false
})

// Bank Account Form
const {
  errors: errorsBank,
  handleSubmit: handleSubmitBank,
  defineField: defineFieldBank,
} = useForm({
  validationSchema: {
    bankName: 'required',
    accountNumber: 'required',
    accountName: 'required',
  },
})

const [bankName] = defineFieldBank('bankName')
const [accountNumber] = defineFieldBank('accountNumber')
const [accountName] = defineFieldBank('accountName')

const loadingBank = ref(false)

async function fetchBankConfig() {
  loadingBank.value = true
  try {
    const { data } = await axios.get('/api/line-oa/bank-config')
    if (data) {
      bankName.value = data.bankName || ''
      accountNumber.value = data.accountNumber || ''
      accountName.value = data.accountName || ''
    }
  } catch (err: any) {
    // ถ้ายังไม่มี config ก็ไม่เป็นไร
    if (err.response?.status !== 404) {
      console.error('Error fetching bank config:', err)
    }
  }
  loadingBank.value = false
}

const onSubmitBank = handleSubmitBank(async (values) => {
  try {
    loadingBank.value = true
    await axios.post('/api/line-oa/bank-config', {
      bankName: values.bankName,
      accountNumber: values.accountNumber,
      accountName: values.accountName,
    })

    toast.add({
      severity: 'success',
      summary: 'บันทึกข้อมูลบัญชีธนาคารสำเร็จ!',
      life: 3000,
    })
  } catch (err: any) {
    const errorMessage =
      err.response?.data?.error || 'บันทึกข้อมูลบัญชีธนาคารไม่สำเร็จ!'
    toast.add({
      severity: 'error',
      summary: errorMessage,
      life: 3000,
    })
    console.error('Error saving bank config:', err)
  }
  loadingBank.value = false
})

onMounted(() => {
  fetchConfig()
  fetchBankConfig()
})
</script>

