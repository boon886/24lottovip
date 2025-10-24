<template>
  <div class="card">
    <Tabs :value="$route.name?.toString() || ''">
      <TabList>
        <Tab v-for="tab in items" :key="tab.label" :value="tab.route">
          <RouterLink
            v-if="tab.route"
            v-slot="{ href, navigate }"
            :to="{ name: tab.route }"
            custom
          >
            <a
              v-ripple
              :href="href"
              :class="['flex items-center gap-2 text-inherit']"
              @click="navigate"
            >
              <span>{{ tab.label }}</span>
            </a>
          </RouterLink>
        </Tab>
      </TabList>
    </Tabs>

    <div class="mt-3">
      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'menu.1_1',
})

const { t } = useI18n()

const title = computed(() => t('menu.1_1'))

useHead({
  title,
})

const items = computed(() => [
  {
    route: 'items-risk-limit',
    label: t('ตั้งค่าความเสี่ยง'),
  },
  {
    route: 'items-risk-limit-number',
    label: t('ตั้งค่าความเสี่ยงรายเลข'),
  },
  {
    route: 'items-risk-limit-underline',
    label: t('แสดงค่าตั้งสู้สายล่าง'),
  },
])
</script>
