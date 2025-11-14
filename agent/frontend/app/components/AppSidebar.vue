<template>
  <div class="app-sidebar">
    <div :class="['logo', { blur: !isProd() }]">
      <NuxtLink to="/">
        <img src="/assets/images/logo-eday-white.png" height="40" />
      </NuxtLink>
    </div>

    <div class="sidebar-menu">
      <div class="sidebar-menu-wrapper">
        <div class="p-2 pt-0">
          <hr class="text-white mt-1" />
          <div class="row mx-2">
            <div class="text-white text-uppercase fs-6 mb-1">
              <i class="pi pi-clock text-white me-2"></i>
              <CurrentClock />
            </div>
            <div class="text-white fs-6 mt-1">
              <span class="side-info-label">{{ $t('sidebar.username') }}</span>
              : {{ auth.user?.username }}
            </div>
            <div class="text-white fs-6 mt-1">
              <span class="side-info-label">
                {{ $t('sidebar.level') }}
              </span>
              : {{ memberRoleName }}
            </div>
            <div class="text-white fs-6 mt-1">
              <span class="side-info-label">
                {{ $t('sidebar.status') }}
              </span>
              :
              <span class="text-success ng-star-inserted">
                {{ $t(`userStatus.${memberStatus}`) }}
              </span>
            </div>

            <div class="col-12 mt-2">
              <Button
                as="router-link"
                severity="white"
                outlined
                class="w-full"
                :to="{ name: 'general-change-password' }"
              >
                {{ $t('sidebar.change_password') }}
                <i class="pi pi-lock ms-1"></i>
              </Button>
            </div>
            <div class="col-12 mt-2">
              <Button
                severity="theme"
                type="button"
                class="w-full"
                @click="auth.logout"
              >
                {{ $t('sidebar.logout') }}
                <i class="pi pi-sign-out ms-1"></i>
              </Button>
            </div>
          </div>
          <hr class="text-white" />
          <div class="row mx-2 mt-2">
            <div class="text-white fs-4">
              <i class="fas fa-money-bill-alt text-white fs-3"></i>
              <span class="mx-2">
                {{ $t('sidebar.credit_info') }}
              </span>
            </div>
            <hr class="text-white mt-3" />
            <div class="text-white fs-6 mt-1">
              <span class="side-info-label">
                {{ $t('sidebar.credit') }}
              </span>
              :
              <span class="side-info-money">
                {{ financialNumber(auth.user?.totalCredit || 0) }}
              </span>
            </div>
            <div class="text-white fs-6 mt-1">
              <span class="side-info-label">
                {{ $t('sidebar.used') }}
              </span>
              :
              <span class="side-info-money">
                {{ financialNumber(auth.user?.usedCredit || 0) }}
              </span>
            </div>
            <div class="text-white fs-6 mt-1">
              <span class="side-info-label">
                {{ t('sidebar.remain') }}
              </span>
              :
              <span class="side-info-money">
                {{ financialNumber(auth.user?.remainCredit || 0) }}
              </span>
            </div>
          </div>
          <hr class="text-white mb-0" />
          <div class="row mx-2 mt-2">
            <div class="text-white fs-6 mt-1">
              <span class="side-info-label">
                {{ $t('sidebar.version') }}
              </span>
              : <span class="side-info-money">1.0.0</span>
            </div>
          </div>
          <hr class="text-white mb-0" />
        </div>

        <PanelMenu :model="items">
          <template #item="{ item, active }">
            <NuxtLink
              v-if="item.route"
              :to="item.route"
              class="flex items-center cursor-pointer px-4 py-2"
              exact-active-class="active"
              active-class="active"
            >
              <span v-if="item.icon" :class="item.icon" />
              <span class="ml-2">{{ item.label }}</span>
            </NuxtLink>
            <a
              v-else
              v-ripple
              :class="[
                'flex items-center cursor-pointer px-4 py-2',
                { active },
              ]"
              :href="item.url"
              :target="item.target"
            >
              <span v-if="item.icon" :class="item.icon" />
              <span class="ml-2">{{ item.label }}</span>
              <span
                v-if="item.items"
                :class="['pi', `pi-angle-${active ? 'up' : 'down'}`, 'ml-auto']"
              />
            </a>
          </template>
        </PanelMenu>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import CurrentClock from './CurrentClock.vue'

const { t, locale } = useI18n()
const auth = useAuth()

const memberStatus = computed(() => {
  return auth.user?.status || 'unknown'
})

const memberRoleName = computed(() => {
  const role = auth.user?.role
  if (!role) return '-'

  const l = isRoleName(locale.value) ? locale.value : 'en'
  return role.name[l]
})

const items = computed(() => {
  const memberManageMenus = {
    label: t('menu.2'),
    icon: 'pi pi-users',
    items: [
      {
        label: t('menu.2_1'),
        route: '/member/agent',
      },
      {
        label: t('menu.2_2'),
        route: '/member/player',
      },
      {
        label: t('menu.2_3'),
        route: '/member/credit',
      },
      {
        label: t('menu.2_4'),
        route: '/member/sharing',
      },
      {
        label: t('menu.2_5'),
        route: '/member/minmax',
      },
      {
        label: t('menu.2_6'),
        route: '/member/commission',
      },
      {
        label: t('menu.2_7'),
        route: '/member/product-package',
      },
      {
        label: t('menu.2_8'),
        route: '/member/product',
      },
    ],
  }

  if (auth.user && auth.user?.type !== UserType.ASSIT) {
    memberManageMenus.items.push({
      label: t('menu.2_9'),
      route: '/member/assistant',
    })
  }

  const adminMenus = {
  
  }

  const menus = [
    {
      label: t('menu.general'),
      icon: 'fas fa-info-circle',
      items: [
        {
          label: t('menu.dashboard'),
          icon: 'bullet bullet-dot',
          route: '/general/home',
        },
        {
          label: t('menu.agent_manual'),
          icon: 'bullet bullet-dot',
          route: '/general/manual-agent',
        },
        {
          label: t('menu.member_manual'),
          icon: 'bullet bullet-dot',
          route: '/general/manual-member',
        },
        {
          label: t('menu.api_key'),
          icon: 'bullet bullet-dot',
          route: '/setting/api-key',
        },
      ],
    },
    {
      label: t('menu.1'),
      icon: 'pi pi-table',
      items: [
        {
          label: t('menu.1_1'),
          route: '/items/risk-limit',
        },
        {
          label: t('menu.1_2'),
          route: '/items/outstanding',
        },
        {
          label: t('menu.1_3'),
          route: '/items/bills',
        },
      ],
    },
    memberManageMenus,
    {
      label: t('menu.3'),
      icon: 'fas fa-chart-bar',
      items: [
        {
          label: t('menu.3_1'),
          route: '/winlose/total',
        },
        {
          label: t('menu.3_2'),
          route: '/winlose/winlose-detail',
        },
        {
          label: t('menu.3_3'),
          route: '/winlose/result',
        },
        {
          label: t('menu.3_4'),
          route: '/winlose/winning2',
        },
      ],
    },
    {
      label: t('menu.4'),
      icon: 'far fa-money-bill-alt',
      items: [
        {
          label: t('menu.4_1'),
          route: '/finance/topup',
        },
        {
          label: t('menu.4_2'),
          route: '/finance/transfer-history',
        },
      ],
    },
    {
        label: t('menu.5'),
        icon: 'pi pi-cog',
        items: [
          {
            label: t('menu.5_1'),
            route: '/setting/line-oa',
          },
        ],
    },
  ]

  if (auth.user?.type === UserType.ADMIN) {
    menus.push(adminMenus)
  }

  return menus
})
</script>

<style>
.app-sidebar {
  @apply flex flex-col;
  width: 265px;
  min-width: 265px;
  background-color: #006b4f;
  transition: width 0.3s ease;

  .logo {
    @apply flex justify-between;
    align-items: center;
    height: 65px;
    padding: 0 25px;
    background-color: #027b5b;

    --tw-blur: blur(0.4rem);
  }

  .sidebar-menu {
    @apply flex-auto overflow-y-auto relative;
  }

  .sidebar-menu-wrapper {
    @apply relative h-fit;
  }

  .side-info-label {
    display: inline-block;
    width: 50px;
  }

  .side-info-money {
    display: inline-block;
    width: 140px;
    text-align: right;
  }

  .p-panelmenu {
    @apply w-full;

    --p-panelmenu-gap: 0;
    --p-panelmenu-submenu-indent: 0;
    --p-panelmenu-panel-first-border-width: 0;
    --p-panelmenu-panel-first-top-border-radius: 0;
    --p-panelmenu-panel-last-border-width: 0;
    --p-panelmenu-panel-last-bottom-border-radius: 0;

    --p-panelmenu-panel-border-width: 0;
    --p-panelmenu-panel-border-radius: 0;
    --p-panelmenu-panel-padding: 0;
    --p-panelmenu-panel-background: transparent;

    --p-panelmenu-item-border-radius: 0;

    --p-panelmenu-item-color: #fff;

    --p-panelmenu-item-focus-background: #ffb000;
    --p-panelmenu-item-focus-color: #fff;

    --p-panelmenu-item-active-background: #ffb000;
    --p-panelmenu-item-active-color: #027b5b;

    .p-panelmenu-submenu {
      .p-panelmenu-item-content {
        padding: 0 0 0 1rem;

        &:has(a.active) {
          background: var(--p-panelmenu-item-active-background);
          color: var(--p-panelmenu-item-active-color);
        }
      }
    }
  }
}
</style>
