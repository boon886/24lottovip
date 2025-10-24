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
  toolbar: 'menu.1_3',
})

const { t } = useI18n()

const title = computed(() => t('menu.1_3'))

useHead({
  title,
})

const items = computed(() => [
  {
    route: 'items-bills',
    label: t('รายการบิล'),
  },
  {
    route: 'items-bills-cancel',
    label: t('รายการยกเลิกบิล'),
  },
])
</script>
