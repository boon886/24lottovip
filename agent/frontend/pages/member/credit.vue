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
              <i :class="tab.icon" />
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
const { t } = useI18n()

const items = computed(() => [
  {
    route: 'member-credit-agent',
    label: t('userType.agent'),
    icon: 'fa-solid fa-user-secret',
  },
  {
    route: 'member-credit-member',
    label: t('userType.member'),
    icon: 'fa-solid fa-users',
  },
])

const title = computed(() => t('menu.2_3'))

useHead({
  title,
})

definePageMeta({
  toolbar: 'menu.2_3',
})
</script>
