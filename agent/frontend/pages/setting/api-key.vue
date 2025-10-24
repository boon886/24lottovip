<template>
  <div class="flex flex-col gap-4">
    <div class="flex justify-between items-center">
      <div class="text-2xl font-semibold">จัดการ API Key</div>

      <Button
        icon="pi pi-plus"
        label="สร้าง API Key ใหม่"
        :disabled="creating"
        @click="createKey"
      />
    </div>

    <table class="table table-bordered">
      <thead>
        <tr>
          <th class="bg-sky-500 text-white">API Key</th>
          <th class="bg-sky-500 text-white">Secret</th>
          <th class="bg-sky-500 text-white">สถานะ</th>
          <th class="bg-sky-500 text-white">วันที่สร้าง</th>
          <th class="bg-sky-500 text-white">ใช้ล่าสุด</th>
          <th class="bg-sky-500 text-white">ระงับการใช้งาน</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="item in list" :key="item.id" class="bg-white">
          <td>{{ item.key }}</td>
          <td>
            <div class="flex gap-2 items-center">
              <Button
                :icon="show[item.id] ? 'pi pi-eye-slash' : 'pi pi-eye'"
                size="small"
                severity="secondary"
                @click="toggleShowSecret(item.id)"
              />
              <div v-if="!show[item.id]">**********</div>
              <div v-else>{{ item.secret }}</div>
            </div>
          </td>
          <td
            :class="[
              'text-center',
              {
                'text-danger': item.status === 'revoked',
                'text-success': item.status === 'normal',
              },
            ]"
          >
            {{ statusMap(item.status) }}
          </td>
          <td class="text-center">{{ stringToDateTime(item.createdAt) }}</td>
          <td class="text-center">
            {{ item.lastUsed ? stringToDateTime(item.lastUsed) : '-' }}
          </td>
          <td class="text-center">
            <Button
              v-if="item.status === 'normal'"
              icon="pi pi-times"
              size="small"
              severity="danger"
              label="Revoke"
              @click="revokeKey(item.id)"
            />
          </td>
        </tr>
      </tbody>
    </table>
    <Toast />
  </div>
</template>

<script setup lang="ts">
import Item from '~/components/RiskLimit/Item.vue'

definePageMeta({
  toolbar: 'menu.api_key',
})

const { t } = useI18n()

const title = computed(() => t('menu.api_key'))

useHead({
  title,
})

const toast = useToast()

const loading = ref(false)
const creating = ref(false)
const reoking = ref(false)
const list = ref<any[]>([])
const show = ref<any>({})

function statusMap(status: string) {
  if (status === 'normal') {
    return 'ปกติ'
  } else if (status === 'revoked') {
    return 'ระงับการใช้งาน'
  }
}

function toggleShowSecret(id: string) {
  if (!show.value[id]) {
    show.value[id] = true
  } else {
    show.value[id] = !show.value[id]
  }
}

async function fetchAPIKeys() {
  loading.value = true
  const { data } = await axios.get('/api/api-key')
  list.value = data
  loading.value = false
}

async function createKey() {
  creating.value = true
  try {
    const { data } = await axios.post('/api/api-key')
    list.value = data
    toast.add({
      severity: 'success',
      summary: 'สร้าง API Key ใหม่สำเร็จ!',
      life: 3000,
    })
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: 'สร้าง API Key ใหม่ไม่สำเร็จ!',
      life: 3000,
    })
    console.log(err)
  }
  creating.value = false
}

async function revokeKey(id: string) {
  reoking.value = true
  try {
    const { data } = await axios.post(`/api/api-key/${id}/revoke`)
    list.value = data
    toast.add({
      severity: 'success',
      summary: 'ระงับการใช้งาน API Key แล้ว!',
      life: 3000,
    })
  } catch (err) {
    toast.add({
      severity: 'success',
      summary: 'ระงับการใช้งาน API Key ไม่สำเร็จ!',
      life: 3000,
    })
    console.log(err)
  }
  reoking.value = false
}

fetchAPIKeys()
</script>
