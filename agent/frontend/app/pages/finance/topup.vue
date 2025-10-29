<template>
  <div class="card">
    <Tabs :value="$route.name?.toString() || ''">
      <TabList>
        <RouterLink
          v-for="tab in items" :key="tab.label"
          v-slot="{ href, navigate }"
          :to="{ name: tab.route }"
        >
          <Tab :value="tab.route">
              <div
                v-ripple
                :href="href"
                :class="['flex items-center gap-2 text-inherit']"
                @click="navigate"
              >
                <i :class="tab.icon" />
                <span>{{ tab.label }}</span>
              </div>
          </Tab>
        </RouterLink>
      </TabList>
    </Tabs>

    <div class="mt-3">
      <NuxtPage />
    </div>

    <FinanceDialogUserReport ref="userReportDialog" />
    <ConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import type { FinanceDialogUserReport } from '#build/components'

const { t } = useI18n()

const userReportDialog =
  useTemplateRef<InstanceType<typeof FinanceDialogUserReport>>(
    'userReportDialog',
  )

const items = computed(() => [
  {
    route: 'finance-topup-agent',
    label: t('userType.agent'),
    icon: 'fa-solid fa-user-secret',
  },
  {
    route: 'finance-topup-member',
    label: t('userType.member'),
    icon: 'fa-solid fa-users',
  },
])

const title = computed(() => t('menu.4_1'))

useHead({
  title,
})

definePageMeta({
  toolbar: 'menu.4_1',
})

provide('user-report-dialog', userReportDialog)
</script>
