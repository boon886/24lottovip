<template>
  <div
    class="member-portal min-h-screen bg-gradient-to-br from-purple-50 to-pink-50"
  >
    <!-- Navigation Header -->
    <nav class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <div class="flex-shrink-0 flex items-center">
              <h1 class="text-2xl font-bold text-purple-600">Ultra7</h1>
            </div>
            <div class="hidden md:ml-6 md:flex md:space-x-8">
              <!-- รายการแทง - Dropdown -->
              <div class="relative" ref="summaryDropdownRef">
                <button
                  @click="toggleSummaryDropdown"
                  class="nav-link flex items-center"
                  :class="{ active: isSummaryActive }"
                >
                  📋 รายการแทง
                  <span class="ml-1 text-xs">{{
                    isSummaryDropdownOpen ? "🔽" : "▼"
                  }}</span>
                </button>

                <div
                  v-if="isSummaryDropdownOpen"
                  class="absolute top-full left-0 mt-1 w-64 bg-white rounded-md shadow-lg border border-gray-200 z-50"
                >
                  <div class="py-1">
                    <button
                      @click="
                        openTab('summarybet', '📄 รายการแทง');
                        closeSummaryDropdown();
                      "
                      class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span class="mr-2">📄</span>
                      รายการแทง
                    </button>
                    <button
                      @click="
                        openTab('summarygroup', '📊 รายการแทงตามชนิดหวย');
                        closeSummaryDropdown();
                      "
                      class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span class="mr-2">📊</span>
                      รายการแทงตามชนิดหวย
                    </button>
                  </div>
                </div>
              </div>

              <!-- บัญชีการเงิน -->
              <button
                @click="openTab('balance', '💰 บัญชีการเงิน')"
                class="nav-link"
              >
                💰 บัญชีการเงิน
              </button>

              <!-- ตรวจผล -->
              <button @click="openTab('result', '🏆 ตรวจผล')" class="nav-link">
                🏆 ตรวจผล
              </button>

              <!-- กฏกติกา - Dropdown -->
              <div class="relative" ref="rulesDropdownRef">
                <button
                  @click="toggleRulesDropdown"
                  class="nav-link flex items-center"
                  :class="{ active: isRulesActive }"
                >
                  📖 กฏกติกา
                  <span class="ml-1 text-xs">{{
                    isRulesDropdownOpen ? "🔽" : "▼"
                  }}</span>
                </button>

                <div
                  v-if="isRulesDropdownOpen"
                  class="absolute top-full left-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50"
                >
                  <div class="py-1">
                    <button
                      @click="
                        openTab('rules', '📜 กฏกติกา');
                        closeRulesDropdown();
                      "
                      class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span class="mr-2">📜</span>
                      กฏกติกา
                    </button>
                    <button
                      @click="
                        openTab('howtoplay', '🎮 วิธีเล่น');
                        closeRulesDropdown();
                      "
                      class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span class="mr-2">🎮</span>
                      วิธีเล่น
                    </button>
                    <button
                      @click="
                        openTab('links', '🔗 ลิงค์ดูผล');
                        closeRulesDropdown();
                      "
                      class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span class="mr-2">🔗</span>
                      ลิงค์ดูผล
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="flex items-center space-x-4">
            <!-- Real-time Bangkok Clock -->
            <div
              class="clock-container bg-gray-50 px-3 py-2 rounded-lg border border-gray-200"
            >
              <div class="flex items-center space-x-2">
                <span class="text-blue-500">🕐</span>
                <span class="clock-time text-gray-800">{{
                  currentBangkokTime
                }}</span>
              </div>
              <div class="clock-date text-gray-600 text-center">
                {{ currentBangkokDate }}
              </div>
            </div>

            <div class="text-base text-gray-700">
              ยอดเงิน:
              <span class="font-semibold text-green-600">{{
                formatCurrency(userStore.user?.balance || 0)
              }}</span>
            </div>

            <!-- Custom Dropdown -->
            <div class="relative" ref="dropdownRef">
              <button
                @click="toggleDropdown"
                class="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                สมาชิก
                <span class="ml-2 text-xs">{{
                  isDropdownOpen ? "🔽" : "▶️"
                }}</span>
              </button>

              <!-- Dropdown Menu -->
              <div
                v-if="isDropdownOpen"
                class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50"
              >
                <div class="py-1">
                  <button
                    @click="
                      navigateTo('/profile');
                      closeDropdown();
                    "
                    class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    <span class="mr-3">👤</span>
                    โปรไฟล์
                  </button>

                  <button
                    @click="
                      navigateTo('/setpassword');
                      closeDropdown();
                    "
                    class="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    <span class="mr-3">⚙️</span>
                    เปลี่ยนรหัสผ่าน
                  </button>

                  <hr class="my-1 border-gray-200" />

                  <button
                    @click="
                      logout();
                      closeDropdown();
                    "
                    class="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <span class="mr-3">🚪</span>
                    ออกจากระบบ
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Tab System -->
    <div v-if="tabs.length > 0" class="bg-gray-50 border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex space-x-1 overflow-x-auto py-2">
          <div
            v-for="tab in tabs"
            :key="tab.id"
            class="flex items-center bg-white rounded-lg px-4 py-2 min-w-max border"
            :class="{
              'bg-purple-50 border-purple-200': activeTab === tab.id,
              'border-gray-200': activeTab !== tab.id,
            }"
          >
            <button
              @click="setActiveTab(tab.id)"
              class="flex items-center space-x-2 text-sm font-medium"
              :class="{
                'text-purple-700': activeTab === tab.id,
                'text-gray-600': activeTab !== tab.id,
              }"
            >
              <span>{{ tab.title }}</span>
            </button>
            <button
              v-if="tab.type !== 'home'"
              @click="closeTab(tab.id)"
              class="ml-2 text-gray-400 hover:text-red-500 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <!-- แสดงเนื้อหาหลัก (รายการหวย) เฉพาะเมื่ออยู่ใน home tab -->
      <div v-if="activeTab === 'home'">
        <!-- Header with Title and Refresh Button -->
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-4xl font-bold text-gray-800">หวยรายวัน</h1>
          <button
            @click="fetchLottoDaily"
            :disabled="isLoadingLotto"
            class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            <span v-if="isLoadingLotto">🔄</span>
            <span v-else>🔄</span>
            <span>{{ isLoadingLotto ? "กำลังโหลด..." : "รีเฟรช" }}</span>
          </button>
        </div>

        <!-- Loading State -->
        <div v-if="isLoadingLotto" class="text-center py-12">
          <div class="inline-flex items-center space-x-3 text-green-600">
            <div
              class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"
            ></div>
            <span class="text-xl">กำลังโหลดข้อมูลหวย...</span>
          </div>
        </div>

        <!-- Error State -->
        <div
          v-else-if="lottoError"
          class="bg-red-50 border border-red-200 rounded-lg p-6 text-center"
        >
          <div class="flex items-center justify-center space-x-2 text-red-600">
            <span class="text-2xl">❌</span>
            <span class="text-xl">{{ lottoError }}</span>
          </div>
        </div>

        <!-- Lotto Cards Grid -->
        <div v-else-if="lottoData.length > 0" class="space-y-8">
          <!-- Loop through each group -->
          <div
            v-for="(group, groupIndex) in lottoData"
            :key="group.name || groupIndex"
          >
            <!-- Group Title -->
            <h2 class="text-2xl font-bold text-gray-800 mb-4 flex items-center">
              <span class="mr-2">📂</span>
              {{ group.name }}
            </h2>

            <!-- Cards Grid -->
            <div
              class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              <div
                v-for="lotto in group.lottodialy"
                :key="lotto.id"
                class="lotto-card"
                :class="[
                  getCardColor(lotto),
                  'rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden',
                  isClickable(lotto)
                    ? 'cursor-pointer'
                    : 'cursor-not-allowed opacity-75',
                ]"
                :style="
                  lotto.status === 'closed'
                    ? 'background: linear-gradient(to bottom right, #d1d5db, #9ca3af) !important;'
                    : ''
                "
                @click="handleLottoClick(lotto)"
              >
                <!-- Card Content -->
                <div
                  class="relative"
                  :class="
                    lotto.status === 'closed' ? 'text-gray-700' : 'text-white'
                  "
                >
                  <!-- Lotto Name with Flag -->
                  <div class="flex items-center space-x-2 mb-1">
                    <!-- Flag/Logo -->
                    <div class="w-8 h-6 flex-shrink-0">
                      <img
                        v-if="lotto.img"
                        :src="`/img/${lotto.img}`"
                        :alt="lotto.lottoName"
                        class="w-full h-full object-contain"
                        @error="handleImageError($event, lotto)"
                      />
                      <div
                        v-else
                        class="w-full h-full bg-white/20 flex items-center justify-center"
                      >
                        <span class="text-sm">🎰</span>
                      </div>
                    </div>

                    <!-- Lotto Name -->
                    <div class="flex-1 min-w-0">
                      <h2
                        class="text-lg font-bold leading-tight truncate"
                        :class="
                          lotto.status === 'closed'
                            ? 'text-gray-800'
                            : 'text-white'
                        "
                      >
                        {{ lotto.lottoName }}
                      </h2>
                    </div>
                  </div>

                  <!-- Time Info -->
                  <div class="space-y-0.5">
                    <div class="flex justify-between items-center text-sm">
                      <span
                        :class="
                          lotto.status === 'closed'
                            ? 'text-gray-600'
                            : 'text-green-100'
                        "
                        >เวลาปิด:</span
                      >
                      <span class="font-semibold">
                        {{ formatDate(lotto.close_at) }} -
                        {{ formatCloseTime(lotto.close_at) }}
                      </span>
                    </div>
                  </div>

                  <div class="space-y-0.5">
                    <div class="flex justify-between items-center text-sm">
                      <span
                        :class="
                          lotto.status === 'closed'
                            ? 'text-gray-600'
                            : 'text-green-100'
                        "
                      >
                        {{ lotto.status === "closed" ? "สถานะ:" : "ปิดในอีก:" }}
                      </span>
                      <span
                        class="font-semibold"
                        :class="{
                          'text-gray-800': lotto.status === 'closed',
                          'text-red-700':
                            lotto.status === 'open' &&
                            getRemainingMinutes(lotto.close_at) < 5,
                          'text-white':
                            lotto.status === 'open' &&
                            getRemainingMinutes(lotto.close_at) >= 5,
                        }"
                      >
                        {{
                          lotto.status === "closed"
                            ? "ปิดแล้ว"
                            : getTimeRemaining(lotto.close_at)
                        }}
                      </span>
                    </div>
                  </div>

                  <!-- Status indicator with text -->
                  <div
                    class="absolute top-2 right-2 flex items-center space-x-1"
                  >
                    <div
                      class="w-3 h-3 rounded-full"
                      :class="{
                        'bg-green-300':
                          lotto.status === 'open' &&
                          getRemainingMinutes(lotto.close_at) >= 5,
                        'bg-red-400':
                          lotto.status === 'open' &&
                          getRemainingMinutes(lotto.close_at) < 5,
                        'bg-gray-600': lotto.status === 'closed',
                      }"
                    ></div>
                    <span
                      class="text-xs font-semibold"
                      :class="{
                        'text-green-200':
                          lotto.status === 'open' &&
                          getRemainingMinutes(lotto.close_at) >= 5,
                        'text-red-700':
                          lotto.status === 'open' &&
                          getRemainingMinutes(lotto.close_at) < 5,
                        'text-gray-700': lotto.status === 'closed',
                      }"
                    >
                      {{
                        lotto.status === "closed"
                          ? ""
                          : getRemainingMinutes(lotto.close_at) < 5
                          ? "ใกล้ปิด"
                          : ""
                      }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- No Data -->
        <div v-else class="text-center py-12">
          <div class="text-gray-500">
            <div class="text-6xl mb-4">📭</div>
            <h3 class="text-2xl font-semibold text-gray-700 mb-2">
              ไม่พบข้อมูลหวยประจำวัน
            </h3>
            <p class="text-base text-gray-500">กรุณาลองรีเฟรชใหม่อีกครั้ง</p>
          </div>
        </div>
      </div>

      <!-- Tab Content (แสดงเมื่อไม่ใช่ home tab) -->
      <div
        v-if="activeTab && activeTab !== 'home' && getCurrentTabContent()"
        class="mt-2"
      >
        <KeepAlive>
          <component
            :is="getCurrentTabContent()"
            :key="activeTab"
            :openTab="openTab"
            :periodId="getCurrentTabData()?.periodId"
            :tabId="activeTab"
            :updateTabTitle="updateTabTitle"
            v-bind="getCurrentTabData() || {}"
          />
        </KeepAlive>
      </div>
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-gray-200 mt-auto">
      <div class="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
        <p class="text-center text-base text-gray-500">
          © 2025 version 1.02 Ultra7 Member Portal. by Ultrimax group
        </p>
      </div>
    </footer>

    <!-- Toast Notification -->
    <div
      v-if="showToast"
      class="fixed bottom-4 right-4 z-50 p-4 rounded-lg shadow-lg border transition-all duration-300"
      :class="[
        toastType === 'info' ? 'bg-blue-500 text-white border-blue-600' : '',
        toastType === 'warning'
          ? 'bg-yellow-500 text-white border-yellow-600'
          : '',
        toastType === 'error' ? 'bg-red-500 text-white border-red-600' : '',
        toastType === 'success'
          ? 'bg-green-500 text-white border-green-600'
          : '',
      ]"
    >
      <div class="flex items-center space-x-2">
        <span class="text-lg">
          {{
            toastType === "warning"
              ? "⚠️"
              : toastType === "error"
              ? "❌"
              : toastType === "success"
              ? "✅"
              : "ℹ️"
          }}
        </span>
        <span>{{ toastMessage }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
// Import components
const TabHome = defineAsyncComponent(() => import("~/components/TabHome.vue"));
const TabSummaryBet = defineAsyncComponent(() =>
  import("~/components/TabSummaryBet.vue")
);
const TabBalance = defineAsyncComponent(() =>
  import("~/components/TabBalance.vue")
);
const TabResult = defineAsyncComponent(() =>
  import("~/components/TabResult.vue")
);
const BettingInterface = defineAsyncComponent(() =>
  import("~/components/BettingInterface.vue")
);

// Import betting state manager
import { useBettingState } from "~/composables/useBettingState";

// Add authentication middleware
definePageMeta({
  middleware: "auth",
});

// Set page title
useHead({
  title: "สมาชิก - Ultra7",
});

// Get user store
const userStore = useUserStore();

// Get betting state manager
const { removeTabState } = useBettingState();

// Real-time clock for Bangkok timezone
const currentTime = ref(new Date());

// Lotto daily data
const lottoData = ref([]);
const isLoadingLotto = ref(false);
const lottoError = ref(null);

// Toast notification state
const showToast = ref(false);
const toastMessage = ref("");
const toastType = ref("info"); // 'info', 'warning', 'error', 'success'

// Function to show toast notification
const showToastNotification = (message, type = "info", duration = 3000) => {
  toastMessage.value = message;
  toastType.value = type;
  showToast.value = true;

  setTimeout(() => {
    showToast.value = false;
  }, duration);
};

// Tab system state
const tabs = ref([
  {
    id: "home",
    type: "home",
    title: "🎯 แทงหวย",
    isDefault: true,
  },
]);
const activeTab = ref("home");
let tabCounter = 0;

// Dropdown state for member menu
const isDropdownOpen = ref(false);
const dropdownRef = ref(null);

// Dropdown state for summary menu
const isSummaryDropdownOpen = ref(false);
const summaryDropdownRef = ref(null);

// Dropdown state for rules menu
const isRulesDropdownOpen = ref(false);
const rulesDropdownRef = ref(null);

// Function to fetch lotto daily data
const fetchLottoDaily = async () => {
  try {
    isLoadingLotto.value = true;
    lottoError.value = null;

    //console.log("🔄 กำลังดึงข้อมูลหวยประจำวัน...");

    const response = await $fetch(
      "https://api.ultra7.uk/api/lottery/periods/categorized"
    );

    // API ใหม่ส่งกลับมาเป็น array โดยตรง ไม่มี success/data wrapper
    if (Array.isArray(response) && response.length > 0) {
      // จัดเรียงข้อมูลตามเงื่อนไข:
      // 1. เรียงตามกลุ่ม (ใช้ลำดับเดิมจาก API)
      // 2. แต่ละกลุ่มให้เรียงตามสถานะ (open ก่อน, closed หลัง) แล้วเรียงตาม closeAt
      const sortedData = response.map((group) => {
        // แปลงข้อมูลหวยแต่ละตัวให้มี close_at เป็น Unix timestamp
        const normalizedLottodialy = (group.lottodialy || []).map((lotto) => {
          // ใช้ detail.close_at ถ้ามี (เป็น Unix timestamp) หรือแปลงจาก close_at ISO string
          let closeAtTimestamp = lotto.close_at;

          if (lotto.detail && lotto.detail.close_at) {
            // ใช้ detail.close_at ที่เป็น Unix timestamp อยู่แล้ว
            closeAtTimestamp = lotto.detail.close_at;
          } else if (typeof lotto.close_at === "string") {
            // แปลง ISO string เป็น Unix timestamp
            closeAtTimestamp = Math.floor(
              new Date(lotto.close_at).getTime() / 1000
            );
          }

          return {
            ...lotto,
            close_at: closeAtTimestamp,
            id: lotto._id || lotto.id, // ใช้ _id จาก API ใหม่หรือ id เดิม
          };
        });

        const sortedLottoDaily = [...normalizedLottodialy].sort((a, b) => {
          // เรียงตามสถานะก่อน: open ก่อน, closed หลัง
          if (a.status !== b.status) {
            if (a.status === "open" && b.status === "closed") return -1;
            if (a.status === "closed" && b.status === "open") return 1;
          }

          // ถ้าสถานะเหมือนกัน ให้เรียงตาม close_at (Unix timestamp) จากน้อยไปมาก
          return (a.close_at || 0) - (b.close_at || 0);
        });

        // Debug ค่า close_at และสถานะ
        // console.log(
        //   `📊 Group ${group.name} (${sortedLottoDaily.length} lottos) - เรียงตาม: สถานะ (open→closed), เวลาปิด (เร็ว→ช้า):`,
        //   sortedLottoDaily.map((lotto, index) => ({
        //     order: index + 1,
        //     name: lotto.lottoName,
        //     status: lotto.status,
        //     close_at: lotto.close_at,
        //     close_time: formatCloseTime(lotto.close_at),
        //     remaining: getTimeRemaining(lotto.close_at),
        //     remaining_minutes: getRemainingMinutes(lotto.close_at),
        //     card_color: getCardColor(lotto),
        //     clickable: isClickable(lotto),
        //   }))
        // );

        return {
          ...group,
          lottodialy: sortedLottoDaily,
        };
      });

      lottoData.value = sortedData;
      //console.log("✅ ดึงข้อมูลหวยสำเร็จ:", lottoData.value);
    } else {
      throw new Error("ไม่สามารถดึงข้อมูลได้ - response ไม่ถูกต้อง");
    }
  } catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการดึงข้อมูลหวย:", error);
    lottoError.value = error.message || "เกิดข้อผิดพลาดในการดึงข้อมูล";
  } finally {
    isLoadingLotto.value = false;
  }
};

// Function to format close time - แสดงเวลาปิดจาก closeAt timestamp
const formatCloseTime = (timestamp) => {
  if (!timestamp) return "ไม่ระบุ";

  try {
    // แปลง Unix timestamp เป็น milliseconds แล้วสร้าง Date object
    const date = new Date(timestamp * 1000);

    // แปลงเป็นเวลาประเทศไทย
    const options = {
      timeZone: "Asia/Bangkok",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    };

    const timeString = date.toLocaleTimeString("th-TH", options);

    //console.log(`🕐 Formatted close time: ${timestamp} -> ${timeString}`);
    return timeString;
  } catch (error) {
    console.error("Error formatting close time:", error);
    return "ไม่ระบุ";
  }
};

// Function to get time remaining until close - Real-time countdown ใช้ closeAt timestamp
const getTimeRemaining = (timestamp) => {
  if (!timestamp) return "ไม่ระบุ";

  try {
    // แปลงเวลาปัจจุบันเป็น Unix timestamp (วินาที)
    const now = Math.floor(currentTime.value.getTime() / 1000);
    const remaining = timestamp - now;

    if (remaining <= 0) return "ปิดแล้ว";

    const days = Math.floor(remaining / 86400);
    const hours = Math.floor((remaining % 86400) / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);
    const seconds = remaining % 60;

    // แสดงรูปแบบการนับถอยหลังที่เหมาะสม
    if (days > 0) {
      return `${days} วัน ${String(hours).padStart(2, "0")}:${String(
        minutes
      ).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    } else if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
        2,
        "0"
      )}:${String(seconds).padStart(2, "0")}`;
    } else if (minutes > 0) {
      return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
        2,
        "0"
      )}`;
    } else {
      return `${seconds} วินาที`;
    }
  } catch (error) {
    console.error("Error calculating time remaining:", error);
    return "ไม่ระบุ";
  }
};

// Function to get remaining minutes until close
const getRemainingMinutes = (timestamp) => {
  if (!timestamp) return Infinity;

  const now = Math.floor(currentTime.value.getTime() / 1000);
  const remaining = timestamp - now;
  const remainingMinutes = Math.floor(remaining / 60);

  return remainingMinutes;
};

// Function to show close time in Thai format for debugging
const getCloseTimeDisplay = (timestamp) => {
  if (!timestamp) return "ไม่ระบุ";

  try {
    const closeDate = new Date(timestamp * 1000);
    return closeDate.toLocaleString("th-TH", {
      timeZone: "Asia/Bangkok",
      dateStyle: "short",
      timeStyle: "medium",
    });
  } catch (error) {
    return "ไม่ระบุ";
  }
};

// Function to determine card background color based on status and time
const getCardColor = (lotto) => {
  // หวยปิดแล้ว - สีเทาอ่อน
  if (lotto.status === "closed") {
    return "bg-gradient-to-br from-gray-300 to-gray-400";
  }

  // หวยเปิดอยู่ - ตรวจสอบเวลาที่เหลือ
  if (lotto.status === "open") {
    const remainingMinutes = getRemainingMinutes(lotto.close_at);

    // เหลือน้อยกว่า 5 นาที - สีเหลือง-ส้ม
    if (remainingMinutes < 5) {
      return "bg-gradient-to-br from-yellow-400 to-orange-500";
    } else {
      // เหลือมากกว่า 5 นาที - สีเขียวสด
      return "bg-gradient-to-br from-green-400 to-green-600";
    }
  }

  // Default - สีเขียวสด
  return "bg-gradient-to-br from-green-400 to-green-600";
};

// Function to check if lotto card should be clickable
const isClickable = (lotto) => {
  return lotto.status === "open";
};

// Function to handle lotto card click
const handleLottoClick = (lotto) => {
  if (!isClickable(lotto)) {
    // แสดงข้อความแจ้งเตือนสำหรับหวยปิดแล้ว
    console.log(`❌ หวย ${lotto.lottoName} ปิดรับแทงแล้ว`);

    // แสดง toast notification (ถ้าต้องการ)
    showToastNotification(`หวย ${lotto.lottoName} ปิดรับแทงแล้ว`, "warning");
    return;
  }

  // เปิด tab สำหรับหวยที่ยังเปิดอยู่
  openTab("betting", `🎯 ${lotto.lottoName}`, {
    lotto,
    periodId: lotto.id,
  });
};

// Function to handle image loading errors
const handleImageError = (event, lotto) => {
  console.warn(`⚠️ ไม่สามารถโหลดรูปสำหรับ ${lotto.lottoName}: ${lotto.img}`);
  event.target.style.display = "none";

  // ลอง fallback path ถ้ามี
  if (lotto.img && !lotto.img.includes("/")) {
    // ถ้ายังไม่ได้ลอง path อื่น ให้ลอง fallback
    const fallbackPaths = [
      `/images/lottos/${lotto.img}`,
      `/flags/${lotto.img}`,
    ];

    let currentPath = event.target.src;
    const nextPathIndex = fallbackPaths.findIndex(
      (path) => !currentPath.includes(path)
    );

    if (nextPathIndex >= 0) {
      event.target.src = fallbackPaths[nextPathIndex];
      event.target.style.display = "";
    }
  }
};

// Function to format date (รองรับทั้ง ISO string, Unix timestamp, และ Date object)
const formatDate = (dateInput) => {
  if (!dateInput) return "ไม่ระบุ";

  try {
    let date;

    // ถ้าเป็น Unix timestamp (วินาที)
    if (typeof dateInput === "number") {
      date = new Date(dateInput * 1000);
    }
    // ถ้าเป็น ISO string
    else if (typeof dateInput === "string") {
      date = new Date(dateInput);
    }
    // ถ้าเป็น Date object อยู่แล้ว
    else if (dateInput instanceof Date) {
      date = dateInput;
    }
    // ถ้าเป็น object ที่มี close_at หรือ open_at
    else if (typeof dateInput === "object" && dateInput.close_at) {
      return formatDate(dateInput.close_at);
    } else if (typeof dateInput === "object" && dateInput.open_at) {
      return formatDate(dateInput.open_at);
    } else {
      return "ไม่ระบุ";
    }

    // ตรวจสอบว่า date ถูกต้องหรือไม่
    if (isNaN(date.getTime())) {
      console.warn("Invalid date:", dateInput);
      return "ไม่ระบุ";
    }

    // แปลงเป็นเวลาประเทศไทย
    const thaiDate = new Date(
      date.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
    );

    const day = String(thaiDate.getDate()).padStart(2, "0");
    const month = String(thaiDate.getMonth() + 1).padStart(2, "0");
    const year = thaiDate.getFullYear();

    return `${day}-${month}-${year}`;
  } catch (error) {
    console.error("Error formatting date:", error, "Input:", dateInput);
    return "ไม่ระบุ";
  }
};

// Tab management functions
const updateTabTitle = (tabId, newTitle) => {
  const tab = tabs.value.find((t) => t.id === tabId);
  if (tab) {
    console.log(`📝 Updating tab title: ${tab.title} → ${newTitle}`);
    tab.title = newTitle;
  }
};

const openTab = (type, title, data = null) => {
  // Special handling for betting tabs - allow multiple instances
  if (
    type === "betting" ||
    (typeof type === "object" && type.component === "betting")
  ) {
    const tabInfo =
      typeof type === "object" ? type : { component: "betting", title, data };

    // Create new betting tab with unique ID
    const newTab = {
      id: tabInfo.id || `betting-${++tabCounter}-${Date.now()}`,
      type: "betting",
      title: tabInfo.title || title,
      data: tabInfo.data || data,
    };

    tabs.value.push(newTab);
    activeTab.value = newTab.id;
    closeAllDropdowns();
    return;
  }

  // For other tabs, check if tab already exists
  const existingTab = tabs.value.find((tab) => tab.type === type);
  if (existingTab) {
    activeTab.value = existingTab.id;
    return;
  }

  // Create new tab
  const newTab = {
    id: `tab-${++tabCounter}`,
    type: type,
    title: title,
    data: data,
  };

  tabs.value.push(newTab);
  activeTab.value = newTab.id;

  // Close any open dropdowns
  closeAllDropdowns();
};

const closeTab = (tabId) => {
  const tabIndex = tabs.value.findIndex((tab) => tab.id === tabId);
  if (tabIndex === -1) return;

  // Get the tab before removing it
  const closingTab = tabs.value[tabIndex];

  // If it's a betting tab, remove its state from the global store
  if (closingTab.type === "betting") {
    console.log(
      `🗑️ Cleaning up state for closed betting tab: ${closingTab.id}`
    );
    removeTabState(closingTab.id);
  }

  tabs.value.splice(tabIndex, 1);

  // If closing active tab, switch to another tab or clear
  if (activeTab.value === tabId) {
    if (tabs.value.length > 0) {
      // Switch to previous tab or first tab
      const newActiveIndex = Math.max(0, tabIndex - 1);
      activeTab.value = tabs.value[newActiveIndex]?.id || null;
    } else {
      activeTab.value = null;
    }
  }
};

const setActiveTab = (tabId) => {
  activeTab.value = tabId;
};

const getCurrentTabContent = () => {
  const currentTab = tabs.value.find((tab) => tab.id === activeTab.value);
  if (!currentTab) return null;

  // Return component based on tab type
  switch (currentTab.type) {
    case "home":
      return TabHome;
    case "betting":
      return BettingInterface;
    case "summarybet":
      return TabSummaryBet;
    case "summarygroup":
      return TabSummaryGroup;
    case "balance":
      return TabBalance;
    case "result":
      return TabResult;
    case "rules":
      return TabRules;
    case "howtoplay":
      return TabHowToPlay;
    case "links":
      return TabLinks;
    default:
      return DefaultTabContent;
  }
};

// Get current tab data for passing to components
const getCurrentTabData = () => {
  const currentTab = tabs.value.find((tab) => tab.id === activeTab.value);
  return currentTab?.data || null;
};

// Get current route for active state
const route = useRoute();

// Computed properties for Bangkok clock
const currentBangkokTime = computed(() => {
  const now = currentTime.value;
  const bangkokTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
  );

  const hours = String(bangkokTime.getHours()).padStart(2, "0");
  const minutes = String(bangkokTime.getMinutes()).padStart(2, "0");
  const seconds = String(bangkokTime.getSeconds()).padStart(2, "0");

  return `${hours}:${minutes}:${seconds}`;
});

const currentBangkokDate = computed(() => {
  const now = currentTime.value;
  const bangkokTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
  );

  const year = bangkokTime.getFullYear();
  const month = String(bangkokTime.getMonth() + 1).padStart(2, "0");
  const day = String(bangkokTime.getDate()).padStart(2, "0");

  // Convert to Thai Buddhist year (add 543 years)
  const thaiYear = year + 543;

  return `${day}-${month}-${thaiYear}`;
});

// Computed properties for active states
const isSummaryActive = computed(() => {
  return (
    activeTab.value &&
    tabs.value.some(
      (tab) =>
        tab.id === activeTab.value &&
        (tab.type === "summarybet" || tab.type === "summarygroup")
    )
  );
});

const isRulesActive = computed(() => {
  return (
    activeTab.value &&
    tabs.value.some(
      (tab) =>
        tab.id === activeTab.value &&
        (tab.type === "rules" ||
          tab.type === "howtoplay" ||
          tab.type === "links")
    )
  );
});

// Toggle dropdown functions
const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value;
  // Close other dropdowns
  isSummaryDropdownOpen.value = false;
  isRulesDropdownOpen.value = false;
};

const toggleSummaryDropdown = () => {
  isSummaryDropdownOpen.value = !isSummaryDropdownOpen.value;
  // Close other dropdowns
  isDropdownOpen.value = false;
  isRulesDropdownOpen.value = false;
};

const toggleRulesDropdown = () => {
  isRulesDropdownOpen.value = !isRulesDropdownOpen.value;
  // Close other dropdowns
  isDropdownOpen.value = false;
  isSummaryDropdownOpen.value = false;
};

// Close dropdown functions
const closeDropdown = () => {
  isDropdownOpen.value = false;
};

const closeSummaryDropdown = () => {
  isSummaryDropdownOpen.value = false;
};

const closeRulesDropdown = () => {
  isRulesDropdownOpen.value = false;
};

const closeAllDropdowns = () => {
  isDropdownOpen.value = false;
  isSummaryDropdownOpen.value = false;
  isRulesDropdownOpen.value = false;
};

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    closeDropdown();
  }
  if (
    summaryDropdownRef.value &&
    !summaryDropdownRef.value.contains(event.target)
  ) {
    closeSummaryDropdown();
  }
  if (
    rulesDropdownRef.value &&
    !rulesDropdownRef.value.contains(event.target)
  ) {
    closeRulesDropdown();
  }
};

// Add event listeners
let clockUpdateInterval;
let lottoRefreshInterval;

onMounted(() => {
  document.addEventListener("click", handleClickOutside);

  // Start real-time clock update
  clockUpdateInterval = setInterval(() => {
    currentTime.value = new Date();
  }, 1000);

  // Fetch lotto daily data on mount
  fetchLottoDaily();

  // Set up automatic refresh every 5 minutes
  lottoRefreshInterval = setInterval(() => {
    if (!isLoadingLotto.value) {
      console.log("🔄 Auto-refreshing lotto data...");
      fetchLottoDaily();
    }
  }, 5 * 60 * 1000); // 5 minutes
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);

  // Clear intervals
  if (clockUpdateInterval) {
    clearInterval(clockUpdateInterval);
  }
  if (lottoRefreshInterval) {
    clearInterval(lottoRefreshInterval);
  }
});

const logout = async () => {
  await userStore.logout();
  await navigateTo("/");
};

// Clear session function for testing
const clearSession = () => {
  if (process.client) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    userStore.user = null;
    userStore.token = null;
    userStore.isInitialized = false;
    console.log("Session cleared!");
    // Reload page to reinitialize
    window.location.reload();
  }
};

// Tab components

// Default content for tabs that don't have separate files yet
const DefaultTabContent = {
  template: `
    <div class="bg-white rounded-lg shadow p-6">
      <h2 class="text-2xl font-bold mb-4">เนื้อหา Tab</h2>
      <p class="text-gray-600 mb-6">เนื้อหาของ tab นี้จะถูกพัฒนาในอนาคต</p>
      
      <!-- Placeholder Content -->
      <div class="mt-8 bg-gray-50 p-8 rounded-lg text-center">
        <div class="text-6xl mb-4">🚧</div>
        <h3 class="text-xl font-semibold text-gray-700 mb-2">กำลังพัฒนา</h3>
        <p class="text-gray-500">ฟีเจอร์นี้กำลังอยู่ในระหว่างการพัฒนา</p>
      </div>
    </div>
  `,
};

// Assign default content to other tabs that don't have separate files yet
const TabSummaryGroup = DefaultTabContent;
const TabRules = DefaultTabContent;
const TabHowToPlay = DefaultTabContent;
const TabLinks = DefaultTabContent;
</script>

<style scoped>
/* Apply Prompt font to the entire component */
.member-portal {
  font-family: "Prompt", "Inter", sans-serif;
}

.nav-link {
  color: rgb(55 65 81);
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 1rem;
  font-weight: 500;
  font-family: "Prompt", "Inter", sans-serif;
  transition: color 0.15s ease-in-out;
  text-decoration: none;
}

.nav-link:hover {
  color: rgb(147 51 234);
}

.nav-link.active {
  color: rgb(147 51 234);
  background-color: rgb(250 245 255);
}

/* Dropdown button styling */
button.nav-link {
  background: none;
  border: none;
  cursor: pointer;
}

button.nav-link:focus {
  outline: none;
}

/* Custom dropdown animation */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Dropdown menu styling */
.dropdown-menu {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

/* Dropdown item hover effect */
.dropdown-item {
  transition: background-color 0.15s ease-in-out;
}

.dropdown-item:hover {
  background-color: rgb(243 244 246);
}

/* Clock styling */
.clock-container {
  transition: all 0.2s ease;
}

.clock-container:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.clock-time {
  font-family: "Courier New", "Lucida Console", monospace;
  font-weight: bold;
  letter-spacing: 0.5px;
  font-size: 0.875rem;
}

.clock-date {
  font-size: 0.75rem;
  opacity: 0.8;
}

/* Line clamp utility */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* New styles for lotto cards */
.lotto-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
  color: white; /* Text color for the card */
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5); /* Shadow for better readability */
}

.lotto-card .p-4 {
  position: relative; /* Needed for absolute positioning of content */
  z-index: 1; /* Ensure content is above background */
}

.lotto-card .absolute {
  z-index: 0; /* Ensure background is behind content */
}

.lotto-card .text-white {
  color: white;
}

.lotto-card .text-green-100 {
  color: rgba(255, 255, 255, 0.9);
}

.lotto-card .text-lg {
  font-size: 1.125rem; /* Slightly larger font for the name */
}

.lotto-card .leading-tight {
  line-height: 1.2;
}

.lotto-card .text-sm {
  font-size: 0.875rem;
}

.lotto-card .text-center {
  text-align: center;
}

.lotto-card .mt-8 {
  margin-top: 2rem; /* Adjust as needed */
}

.lotto-card .mb-2 {
  margin-bottom: 0.5rem;
}

.lotto-card .space-y-1 {
  margin-top: 0.25rem;
}

.lotto-card .flex {
  display: flex;
}

.lotto-card .justify-between {
  justify-content: space-between;
}

.lotto-card .items-center {
  align-items: center;
}

.lotto-card .text-xs {
  font-size: 0.75rem;
}

.lotto-card .font-semibold {
  font-weight: 600;
}

.lotto-card .text-yellow-400 {
  background-color: rgba(255, 255, 255, 0.3);
}

.lotto-card .text-yellow-900 {
  color: #f59e0b; /* Darker yellow for text */
}

.lotto-card .text-red-500 {
  background-color: rgba(255, 255, 255, 0.3);
}

.lotto-card .text-white {
  color: white;
}

.lotto-card .w-3 {
  width: 0.75rem;
}

.lotto-card .h-3 {
  height: 0.75rem;
}

.lotto-card .rounded-full {
  border-radius: 9999px;
}

.lotto-card .bg-green-300 {
  background-color: #1cff00; /* Lighter green for open status */
}

.lotto-card .bg-red-400 {
  background-color: #f35e08; /* Lighter red for closed status */
}

.lotto-card .overflow-hidden {
  overflow: hidden;
}

.lotto-card .shadow-lg {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.lotto-card .hover\:shadow-xl {
  transition: box-shadow 0.3s ease-in-out;
}

.lotto-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}

.lotto-card .transition-all {
  transition: all 0.3s ease-in-out;
}

.lotto-card .transition-shadow {
  transition: box-shadow 0.3s ease-in-out;
}

.lotto-card .cursor-pointer {
  cursor: pointer;
}
</style>
