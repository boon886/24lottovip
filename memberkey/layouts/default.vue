<template>
  <div class="member-portal min-h-screen bg-green-50">
    <!-- Navigation Header -->
    <nav class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <div class="flex-shrink-0 flex items-center">
              <div
                class="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center mr-2"
              >
                <span class="text-lg">🎫</span>
              </div>
              <h1 class="text-xl font-bold text-green-600">Ultra7 Member</h1>
            </div>
          </div>

          <div class="flex items-center space-x-4">
            <!-- Bangkok Time Display (Realtime Clock) -->
            <div
              class="hidden lg:flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-lg"
            >
              <span class="text-xs text-blue-600">🕐</span>
              <div class="flex flex-col">
                <span class="text-xs text-blue-500 leading-tight"
                  >กรุงเทพฯ</span
                >
                <span
                  class="font-mono font-semibold text-sm text-blue-700 leading-tight"
                >
                  {{ currentBangkokTime }}
                </span>
              </div>
            </div>

            <!-- Balance Display -->
            <div
              v-if="userStore.isLoggedIn"
              class="hidden md:flex items-center space-x-2"
            >
              <span class="text-sm text-gray-600">ยอดเงิน:</span>
              <span class="font-semibold text-green-600">
                {{ formatCurrency(userStore.user?.balance || 0) }}
              </span>
            </div>

            <!-- User Menu -->
            <UDropdown v-if="userStore.isLoggedIn">
              <template #default="{ open }">
                <UButton
                  color="white"
                  :label="userStore.user?.username || 'สมาชิก'"
                  trailing-icon="i-heroicons-chevron-down-20-solid"
                />
              </template>

              <template #content>
                <div class="p-1">
                  <UButton
                    variant="ghost"
                    color="gray"
                    label="โปรไฟล์"
                    icon="i-heroicons-user-20-solid"
                    @click="navigateTo('/main')"
                  />
                  <UDivider />
                  <UButton
                    variant="ghost"
                    color="red"
                    label="ออกจากระบบ"
                    icon="i-heroicons-arrow-right-on-rectangle-20-solid"
                    @click="logout"
                  />
                </div>
              </template>
            </UDropdown>

            <!-- Login Button -->
            <div v-else class="flex items-center">
              <UButton
                variant="ghost"
                color="gray"
                label="เข้าสู่ระบบ"
                @click="navigateTo('/')"
              />
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-gray-200 mt-auto">
      <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 class="text-lg font-semibold text-gray-900 mb-4">
              Ultra7 Member
            </h3>
            <p class="text-sm text-gray-600">
              ระบบจัดการสมาชิกที่ปลอดภัย และใช้งานง่าย
            </p>
          </div>
          <div>
            <h4 class="text-md font-medium text-gray-900 mb-3">บริการ</h4>
            <ul class="space-y-2 text-sm text-gray-600">
              <li>
                <span class="text-gray-500">การจัดการยอดเงิน</span>
              </li>
              <li>
                <span class="text-gray-500">ประวัติการทำรายการ</span>
              </li>
              <li>
                <span class="text-gray-500">ข้อมูลโปรไฟล์</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 class="text-md font-medium text-gray-900 mb-3">ติดต่อ</h4>
            <div class="space-y-2 text-sm text-gray-600">
              <p>โทร: 02-xxx-xxxx</p>
              <p>Line: @Ultra7</p>
              <p>Email: support@Ultra7.com</p>
            </div>
          </div>
        </div>

        <div class="mt-8 pt-8 border-t border-gray-200">
          <p class="text-center text-sm text-gray-500">
            © 2025 Ultra7 Member.
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useUserStore } from "~/stores/user";
import { formatCurrency } from "~/utils/format";

const userStore = useUserStore();

// Bangkok time reactive variable
const currentBangkokTime = ref("");

// Get current Bangkok time display (realtime clock)
const getCurrentBangkokTime = () => {
  const now = new Date();

  // Get Bangkok time directly using locale string with timezone
  const bangkokTimeString = now.toLocaleString("en-GB", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  // Parse the result: "27/06/2025, 15:20:19"
  const [datePart, timePart] = bangkokTimeString.split(", ");
  const [day, month, year] = datePart.split("/");
  const thaiYear = parseInt(year) + 543;

  return `${day}/${month}/${thaiYear} ${timePart}`;
};

// Initialize time immediately
currentBangkokTime.value = getCurrentBangkokTime();

// Create realtime clock - update every second precisely
let timeInterval;

onMounted(async () => {
  // Initialize auth and refresh balance from API
  if (process.client) {
    userStore.initializeAuth();
    
    // Refresh balance from API to ensure it's up-to-date
    if (userStore.isLoggedIn && userStore.user?.id) {
      try {
        console.log("🔄 [default.vue] Refreshing balance from API on mount...");
        await userStore.refreshBalance();
        console.log("✅ [default.vue] Balance refreshed successfully");
      } catch (error) {
        console.error("❌ [default.vue] Error refreshing balance:", error);
      }
    }
  }

  // Calculate milliseconds until next second to sync with system clock
  const now = new Date();
  const millisecondsUntilNextSecond = 1000 - now.getMilliseconds();

  // First timeout to sync with the start of a second
  setTimeout(() => {
    currentBangkokTime.value = getCurrentBangkokTime();

    // Then update every second precisely
    timeInterval = setInterval(() => {
      currentBangkokTime.value = getCurrentBangkokTime();
    }, 1000);
  }, millisecondsUntilNextSecond);
});

// Cleanup interval on unmount
onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
});

const logout = async () => {
  await userStore.logout();
  await navigateTo("/");
};
</script>
