<template>
  <div class="flex flex-col gap-4">
    <div class="text-2xl font-semibold">ตั้งค่า LINE OA</div>

    <Card>
      <template #content>
        <TabView v-model:activeIndex="activeTab">
          <TabPanel header="ตั้งค่า LINE OA">
            <div class="flex justify-between items-center mb-4">
              <div class="text-lg font-semibold">รายการ LINE OA</div>
              <Button
                icon="pi pi-plus"
                label="เพิ่ม LINE OA"
                @click="openLineOaDialog()"
              />
            </div>

            <table class="table table-bordered">
              <thead>
                <tr>
                  <th class="bg-sky-500 text-white">Channel ID</th>
                  <th class="bg-sky-500 text-white">LIFF ID</th>
                  <th class="bg-sky-500 text-white">Webhook URL</th>
                  <th class="bg-sky-500 text-white">ตัวเลือก</th>
                </tr>
              </thead>
              <tbody>
                <template v-if="lineOaConfigs.length === 0">
                  <tr>
                    <td colspan="99" class="text-center font-semibold">
                      ไม่มีข้อมูล
                    </td>
                  </tr>
                </template>
                <template v-else>
                  <tr v-for="config in lineOaConfigs" :key="config.id">
                    <td>{{ config.channelId }}</td>
                    <td>{{ config.liffId || '-' }}</td>
                    <td>{{ config.webhookUrl || '-' }}</td>
                    <td class="text-center">
                      <Button
                        icon="pi pi-pencil"
                        size="small"
                        severity="info"
                        @click="openLineOaDialog(config)"
                      />
                      <Button
                        icon="pi pi-trash"
                        size="small"
                        severity="danger"
                        class="ml-2"
                        @click="deleteLineOaConfig(config.id)"
                      />
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </TabPanel>

          <TabPanel header="เลขบัญชีธนาคาร">
            <div class="flex justify-between items-center mb-4">
              <div class="text-lg font-semibold">รายการบัญชีธนาคาร</div>
              <Button
                icon="pi pi-plus"
                label="เพิ่มบัญชีธนาคาร"
                @click="openBankDialog()"
              />
            </div>

            <table class="table table-bordered">
              <thead>
                <tr>
                  <th class="bg-sky-500 text-white">ชื่อธนาคาร</th>
                  <th class="bg-sky-500 text-white">เลขบัญชี</th>
                  <th class="bg-sky-500 text-white">ชื่อบัญชี (ไทย)</th>
                  <th class="bg-sky-500 text-white">ชื่อบัญชี (อังกฤษ)</th>
                  <th class="bg-sky-500 text-white">ค่าเริ่มต้น</th>
                  <th class="bg-sky-500 text-white">ตัวเลือก</th>
                </tr>
              </thead>
              <tbody>
                <template v-if="bankAccounts.length === 0">
                  <tr>
                    <td colspan="99" class="text-center font-semibold">
                      ไม่มีข้อมูล
                    </td>
                  </tr>
                </template>
                <template v-else>
                  <tr v-for="account in bankAccounts" :key="account.id">
                    <td>{{ account.bankName }}</td>
                    <td>{{ account.accountNumber }}</td>
                    <td>{{ account.accountNameTh }}</td>
                    <td>{{ account.accountNameEn }}</td>
                    <td class="text-center">
                      <i
                        v-if="account.default"
                        class="pi pi-check-circle text-green-500"
                        title="บัญชีเริ่มต้น"
                      />
                      <span v-else>-</span>
                    </td>
                    <td class="text-center">
                      <Button
                        icon="pi pi-pencil"
                        size="small"
                        severity="info"
                        @click="openBankDialog(account)"
                      />
                      <Button
                        icon="pi pi-trash"
                        size="small"
                        severity="danger"
                        class="ml-2"
                        @click="deleteBankAccount(account.id)"
                      />
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </TabPanel>
        </TabView>
      </template>
    </Card>

    <!-- LINE OA Dialog -->
    <Dialog
      v-model:visible="showLineOaDialog"
      modal
      :header="editingLineOa ? 'แก้ไข LINE OA' : 'เพิ่ม LINE OA'"
      :style="{ width: '600px' }"
    >
      <form @submit.prevent.stop="saveLineOaConfig">
        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <label for="channelAccessToken" class="font-bold block">
              Channel Access Token
            </label>
            <InputText
              id="channelAccessToken"
              v-model="channelAccessToken"
              fluid
              :invalid="!!lineOaErrors.channelAccessToken"
              placeholder="ใส่ Channel Access Token จาก LINE Developers Console"
            />
            <small
              v-if="lineOaErrors.channelAccessToken"
              class="!text-red-400"
              >{{ lineOaErrors.channelAccessToken }}</small
            >
          </div>

          <div class="flex flex-col gap-2">
            <label for="channelSecret" class="font-bold block">
              Channel Secret
            </label>
            <InputText
              id="channelSecret"
              v-model="channelSecret"
              fluid
              :invalid="!!lineOaErrors.channelSecret"
              placeholder="ใส่ Channel Secret จาก LINE Developers Console"
            />
            <small
              v-if="lineOaErrors.channelSecret"
              class="!text-red-400"
              >{{ lineOaErrors.channelSecret }}</small
            >
          </div>

          <div class="flex flex-col gap-2">
            <label for="channelId" class="font-bold block">
              Channel ID
            </label>
            <InputText
              id="channelId"
              v-model="channelId"
              fluid
              :invalid="!!lineOaErrors.channelId"
              placeholder="ใส่ Channel ID จาก LINE Developers Console"
            />
            <small
              v-if="lineOaErrors.channelId"
              class="!text-red-400"
              >{{ lineOaErrors.channelId }}</small
            >
          </div>

          <div class="flex flex-col gap-2">
            <label for="liffId" class="font-bold block">
              LIFF ID (ไม่บังคับ)
            </label>
              <InputText
                id="liffId"
                v-model="liffId"
                fluid
                placeholder="ใส่ LIFF ID สำหรับเปิดหน้าเว็บผ่าน LINE"
              />
          </div>

          <div class="flex flex-col gap-2">
            <label for="webhookUrl" class="font-bold block">
              Webhook URL (ไม่บังคับ)
            </label>
              <InputText
                id="webhookUrl"
                v-model="webhookUrl"
                fluid
                placeholder="https://yourdomain.com/webhook"
              />
          </div>

          <div class="flex gap-2 justify-end">
            <Button
              type="button"
              label="ยกเลิก"
              severity="secondary"
              @click="showLineOaDialog = false"
            />
            <Button
              type="submit"
              :label="$t('save')"
              icon="pi pi-save"
              :loading="savingLineOa"
            />
          </div>
        </div>
      </form>
    </Dialog>

    <!-- Bank Account Dialog -->
    <Dialog
      v-model:visible="showBankDialog"
      modal
      :header="editingBank ? 'แก้ไขบัญชีธนาคาร' : 'เพิ่มบัญชีธนาคาร'"
      :style="{ width: '500px' }"
    >
      <form @submit.prevent.stop="saveBankAccount">
        <div class="flex flex-col gap-4">
          <div class="flex flex-col gap-2">
            <label for="bankCode" class="font-bold block">
              ชื่อธนาคาร
            </label>
            <Dropdown
              id="bankCode"
              v-model="bankCode"
              :options="banks"
              optionLabel="nameTh"
              optionValue="code"
              placeholder="เลือกธนาคาร"
              fluid
              :invalid="!!bankErrors.bankCode"
              :loading="loadingBanks"
            />
            <small
              v-if="bankErrors.bankCode"
              class="!text-red-400"
              >{{ bankErrors.bankCode }}</small
            >
          </div>

          <div class="flex flex-col gap-2">
            <label for="accountNumber" class="font-bold block">
              เลขบัญชี
            </label>
            <InputText
              id="accountNumber"
              v-model="accountNumber"
              fluid
              :invalid="!!bankErrors.accountNumber"
              placeholder="เช่น 1234567890"
              inputmode="numeric"
            />
            <small
              v-if="bankErrors.accountNumber"
              class="!text-red-400"
              >{{ bankErrors.accountNumber }}</small
            >
            <small class="text-gray-500">
              กรอกเฉพาะตัวเลขเท่านั้น ไม่ต้องใส่ขีด (-)
            </small>
          </div>

          <div class="flex flex-col gap-2">
            <label for="accountNameTh" class="font-bold block">
              ชื่อบัญชี (ไทย)
            </label>
            <InputText
              id="accountNameTh"
              v-model="accountNameTh"
              fluid
              :invalid="!!bankErrors.accountNameTh"
              placeholder="เช่น สมชาย ใจดี"
            />
            <small
              v-if="bankErrors.accountNameTh"
              class="!text-red-400"
              >{{ bankErrors.accountNameTh }}</small
            >
          </div>

          <div class="flex flex-col gap-2">
            <label for="accountNameEn" class="font-bold block">
              ชื่อบัญชี (อังกฤษ)
            </label>
            <InputText
              id="accountNameEn"
              v-model="accountNameEn"
              fluid
              :invalid="!!bankErrors.accountNameEn"
              placeholder="เช่น Somchai Jaidee"
            />
            <small
              v-if="bankErrors.accountNameEn"
              class="!text-red-400"
              >{{ bankErrors.accountNameEn }}</small
            >
          </div>

          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-2">
              <input
                id="isDefault"
                v-model="isDefault"
                type="checkbox"
                class="w-4 h-4"
              />
              <label for="isDefault" class="font-bold block cursor-pointer">
                ตั้งเป็นบัญชีเริ่มต้น
              </label>
            </div>
            <small class="text-gray-500">
              หากเลือก บัญชีนี้จะถูกตั้งเป็นบัญชีเริ่มต้น และบัญชีอื่นๆ จะถูกยกเลิกการตั้งเป็นค่าเริ่มต้น
            </small>
          </div>

          <div class="flex gap-2 justify-end">
            <Button
              type="button"
              label="ยกเลิก"
              severity="secondary"
              @click="showBankDialog = false"
            />
            <Button
              type="submit"
              :label="$t('save')"
              icon="pi pi-save"
              :loading="savingBank"
            />
          </div>
        </div>
      </form>
    </Dialog>

    <Toast />
    <ConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'
import { useConfirm } from 'primevue/useconfirm'

definePageMeta({
  toolbar: 'menu.5_1',
})

const { t } = useI18n()
const toast = useToast()
const confirm = useConfirm()

const title = computed(() => t('menu.5_1'))

useHead({
  title,
})

const activeTab = ref(0)

// LINE OA Configs
const lineOaConfigs = ref<any[]>([])
const showLineOaDialog = ref(false)
const editingLineOa = ref<any>(null)
const savingLineOa = ref(false)

const {
  errors: lineOaErrors,
  handleSubmit: handleSubmitLineOa,
  defineField: defineFieldLineOa,
  resetForm: resetLineOaForm,
} = useForm({
  validationSchema: {
    channelAccessToken: 'required',
    channelSecret: 'required',
    channelId: 'required',
  },
})

const [channelAccessToken] = defineFieldLineOa('channelAccessToken')
const [channelSecret] = defineFieldLineOa('channelSecret')
const [channelId] = defineFieldLineOa('channelId')
const liffId = ref('')
const webhookUrl = ref('')

// Bank Accounts
const bankAccounts = ref<any[]>([])
const showBankDialog = ref(false)
const editingBank = ref<any>(null)
const savingBank = ref(false)

const {
  errors: bankErrors,
  handleSubmit: handleSubmitBank,
  defineField: defineFieldBank,
  resetForm: resetBankForm,
} = useForm({
  validationSchema: {
    bankCode: 'required',
    accountNumber: 'required',
    accountNameTh: 'required',
    accountNameEn: 'required',
  },
})

const [bankCode] = defineFieldBank('bankCode')
const [accountNumber] = defineFieldBank('accountNumber')
const [accountNameTh] = defineFieldBank('accountNameTh')
const [accountNameEn] = defineFieldBank('accountNameEn')
const isDefault = ref(false)

// Banks
const banks = ref<any[]>([])
const loadingBanks = ref(false)

async function fetchLineOaConfigs() {
  try {
    const { data } = await axios.get('/api/line-oa/configs')
    lineOaConfigs.value = data || []
  } catch (err: any) {
    console.error('Error fetching LINE OA configs:', err)
  }
}

async function fetchBanks() {
  try {
    loadingBanks.value = true
    const { data } = await axios.get('/api/line-oa/banks')
    banks.value = data || []
  } catch (err: any) {
    console.error('Error fetching banks:', err)
  } finally {
    loadingBanks.value = false
  }
}

async function fetchBankAccounts() {
  try {
    const { data } = await axios.get('/api/line-oa/bank-accounts')
    bankAccounts.value = data || []
  } catch (err: any) {
    console.error('Error fetching bank accounts:', err)
  }
}

function openLineOaDialog(config?: any) {
  editingLineOa.value = config || null
  if (config) {
    channelAccessToken.value = config.channelAccessToken
    channelSecret.value = config.channelSecret
    channelId.value = config.channelId
    liffId.value = config.liffId || ''
    webhookUrl.value = config.webhookUrl || ''
  } else {
    resetLineOaForm()
    liffId.value = ''
    webhookUrl.value = ''
  }
  showLineOaDialog.value = true
}

function openBankDialog(account?: any) {
  editingBank.value = account || null
  if (account) {
    bankCode.value = account.bankCode
    accountNumber.value = account.accountNumber
    accountNameTh.value = account.accountNameTh || account.accountName || ''
    accountNameEn.value = account.accountNameEn || ''
    isDefault.value = account.default || false
  } else {
    resetBankForm()
    isDefault.value = false
  }
  showBankDialog.value = true
}

const saveLineOaConfig = handleSubmitLineOa(async (values) => {
  try {
    savingLineOa.value = true
    const payload = {
      channelAccessToken: values.channelAccessToken,
      channelSecret: values.channelSecret,
      channelId: values.channelId,
      liffId: liffId.value || undefined,
      webhookUrl: webhookUrl.value || undefined,
    }

    if (editingLineOa.value) {
      await axios.put(`/api/line-oa/configs/${editingLineOa.value.id}`, payload)
      toast.add({
        severity: 'success',
        summary: 'แก้ไข LINE OA สำเร็จ!',
        life: 3000,
      })
    } else {
      await axios.post('/api/line-oa/configs', payload)
      toast.add({
        severity: 'success',
        summary: 'เพิ่ม LINE OA สำเร็จ!',
        life: 3000,
      })
    }

    showLineOaDialog.value = false
    await fetchLineOaConfigs()
  } catch (err: any) {
    const errorMessage =
      err.response?.data?.error || 'บันทึกข้อมูลไม่สำเร็จ!'
    toast.add({
      severity: 'error',
      summary: errorMessage,
      life: 3000,
    })
  } finally {
    savingLineOa.value = false
  }
})

const saveBankAccount = handleSubmitBank(async (values) => {
  try {
    savingBank.value = true
    const payload = {
      bankCode: values.bankCode,
      accountNumber: values.accountNumber,
      accountNameTh: values.accountNameTh,
      accountNameEn: values.accountNameEn,
      default: isDefault.value,
    }

    if (editingBank.value) {
      await axios.put(`/api/line-oa/bank-accounts/${editingBank.value.id}`, payload)
      toast.add({
        severity: 'success',
        summary: 'แก้ไขบัญชีธนาคารสำเร็จ!',
        life: 3000,
      })
    } else {
      await axios.post('/api/line-oa/bank-accounts', payload)
      toast.add({
        severity: 'success',
        summary: 'เพิ่มบัญชีธนาคารสำเร็จ!',
        life: 3000,
      })
    }

    showBankDialog.value = false
    await fetchBankAccounts()
  } catch (err: any) {
    const errorMessage =
      err.response?.data?.error || 'บันทึกข้อมูลไม่สำเร็จ!'
    toast.add({
      severity: 'error',
      summary: errorMessage,
      life: 3000,
    })
  } finally {
    savingBank.value = false
  }
})

function deleteLineOaConfig(id: string) {
  confirm.require({
    message: 'คุณต้องการลบ LINE OA นี้หรือไม่?',
    header: 'ยืนยันการลบ',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      try {
        await axios.delete(`/api/line-oa/configs/${id}`)
        toast.add({
          severity: 'success',
          summary: 'ลบ LINE OA สำเร็จ!',
          life: 3000,
        })
        await fetchLineOaConfigs()
      } catch (err: any) {
        toast.add({
          severity: 'error',
          summary: 'ลบ LINE OA ไม่สำเร็จ!',
          life: 3000,
        })
      }
    },
  })
}

function deleteBankAccount(id: string) {
  confirm.require({
    message: 'คุณต้องการลบบัญชีธนาคารนี้หรือไม่?',
    header: 'ยืนยันการลบ',
    icon: 'pi pi-exclamation-triangle',
    accept: async () => {
      try {
        await axios.delete(`/api/line-oa/bank-accounts/${id}`)
        toast.add({
          severity: 'success',
          summary: 'ลบบัญชีธนาคารสำเร็จ!',
          life: 3000,
        })
        await fetchBankAccounts()
      } catch (err: any) {
        toast.add({
          severity: 'error',
          summary: 'ลบบัญชีธนาคารไม่สำเร็จ!',
          life: 3000,
        })
      }
    },
  })
}

onMounted(() => {
  fetchLineOaConfigs()
  fetchBanks()
  fetchBankAccounts()
})
</script>
