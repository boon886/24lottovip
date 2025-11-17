<template>
  <div class="bg-white rounded-lg shadow p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">📄 รายการแทง</h2>
      <div class="flex space-x-2">
        <button
          @click="applyFilters"
          class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm"
        >
          กรองข้อมูล
        </button>
        <button
          @click="exportToExcel"
          class="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm"
        >
          ส่งออก Excel
        </button>
      </div>
    </div>

    <p class="text-gray-600 mb-6">รายการการแทงหวยทั้งหมดของคุณ</p>

    <!-- Loading State -->
    <div v-if="isLoading" class="flex items-center justify-center py-12">
      <div class="text-center">
        <div
          class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"
        ></div>
        <p class="text-gray-600">กำลังโหลดข้อมูล...</p>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
    >
      <p class="text-red-600">{{ error }}</p>
      <button
        @click="fetchBets"
        class="mt-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm"
      >
        ลองใหม่
      </button>
    </div>

    <!-- Main Content -->
    <template v-else>
      <!-- Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-blue-50 p-4 rounded-lg">
          <h3 class="text-sm font-medium text-blue-800">การแทงทั้งหมด</h3>
          <p class="text-2xl font-bold text-blue-600">
            {{ summaryStats.totalBets }}
          </p>
        </div>
        <div class="bg-green-50 p-4 rounded-lg">
          <h3 class="text-sm font-medium text-green-800">ยอดเงินรวม</h3>
          <p class="text-2xl font-bold text-green-600">
            ₿{{ formatNumber(summaryStats.totalAmount) }}
          </p>
        </div>
        <div class="bg-yellow-50 p-4 rounded-lg">
          <h3 class="text-sm font-medium text-yellow-800">รอผล</h3>
          <p class="text-2xl font-bold text-yellow-600">
            {{ summaryStats.pendingCount }}
          </p>
        </div>
        <div class="bg-purple-50 p-4 rounded-lg">
          <h3 class="text-sm font-medium text-purple-800">ถูกรางวัล</h3>
          <p class="text-2xl font-bold text-purple-600">
            {{ summaryStats.winningCount }}
          </p>
        </div>
      </div>

      <!-- Filter Section -->
      <div class="bg-gray-50 p-4 rounded-lg mb-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >ช่วงวันที่</label
            >
            <input
              v-model="filters.startDate"
              type="date"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >ถึงวันที่</label
            >
            <input
              v-model="filters.endDate"
              type="date"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >ประเภทหวย</label
            >
            <select
              v-model="filters.lotteryType"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">ทั้งหมด</option>
              <option value="หวยรัฐบาล">หวยรัฐบาล</option>
              <option value="หวยใต้ดิน">หวยใต้ดิน</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >สถานะ</label
            >
            <select
              v-model="filters.status"
              @change="handleStatusChange"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">ทั้งหมด</option>
              <option value="pending">รอผล</option>
              <option value="winning">ถูกรางวัล</option>
              <option value="losing">ไม่ถูกรางวัล</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                วันที่
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                เวลา
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                ประเภท
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                จำนวนเลข
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                จำนวนเงิน
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                หมายเหตุ
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                สถานะ
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                แพ้ชนะ
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-if="tableData.length === 0" class="hover:bg-gray-50">
              <td colspan="7" class="px-6 py-8 text-center text-gray-500">
                ไม่มีข้อมูลการแทง
              </td>
            </tr>
            <tr
              v-for="(item, index) in tableData"
              :key="`${item.betId}-${index}`"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ item.date }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ item.time }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ item.lotteryName }}
              </td>

              <td
                class="px-6 py-4 whitespace-nowrap text-sm font-mono font-bold text-blue-600"
              >
                {{ item.detailCount }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ formatNumber(item.amount) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ item.note }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="getStatusClass(item.status)">
                  {{ getStatusText(item.status) }}
                </span>
              </td>
              <td
                class="px-6 py-4 whitespace-nowrap text-sm font-semibold"
                :class="getRewardClass(item.reward, item.amount)"
              >
                {{
                  item.reward && item.reward > 0
                    ? `+${formatNumber(item.reward)}`
                    : `-${formatNumber(item.amount || 0)}`
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between mt-6">
        <div class="text-sm text-gray-700">
          แสดง <span class="font-medium">{{ pagination.start }}</span> ถึง
          <span class="font-medium">{{ pagination.end }}</span> จาก
          <span class="font-medium">{{ pagination.total }}</span> รายการ
        </div>
        <div class="flex space-x-2">
          <button
            @click="goToPage(pagination.current - 1)"
            :disabled="pagination.current === 1"
            class="px-3 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ก่อนหน้า
          </button>
          <button
            v-for="page in visiblePages"
            :key="page"
            @click="goToPage(page)"
            :class="[
              'px-3 py-2 text-sm rounded-lg transition-colors',
              page === pagination.current
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
            ]"
          >
            {{ page }}
          </button>
          <button
            @click="goToPage(pagination.current + 1)"
            :disabled="pagination.current === pagination.pages"
            class="px-3 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ถัดไป
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useUserStore } from "~/stores/user";
import { betService } from "~/services/bet";

// Reactive state
const isLoading = ref(false);
const error = ref(null);
const bets = ref([]);
const tableData = ref([]);

// Filters
const filters = ref({
  startDate: "",
  endDate: "",
  lotteryType: "",
  status: "",
});

// Pagination
const pagination = ref({
  current: 1,
  pages: 1,
  total: 0,
  limit: 10,
  start: 0,
  end: 0,
});

// Summary stats - calculate from all bets (before filtering)
const summaryStats = computed(() => {
  // Calculate from all bets (not filtered tableData)
  let totalBets = 0;
  let totalAmount = 0;
  let pendingCount = 0;
  let winningCount = 0;

  bets.value.forEach((bet) => {
    if (bet.items && bet.items.length > 0) {
      bet.items.forEach((item) => {
        totalBets++;
        totalAmount += item.amount || 0;
      });
    } else {
      totalBets++;
      totalAmount += bet.totalAmount || 0;
    }

    // Count by status
    if (bet.status === "pending") {
      pendingCount += bet.items?.length || 1;
    } else if (bet.status === "winning") {
      winningCount += bet.items?.length || 1;
    }
  });

  return {
    totalBets,
    totalAmount,
    pendingCount,
    winningCount,
  };
});

// Visible pages for pagination
const visiblePages = computed(() => {
  const pages = [];
  const current = pagination.value.current;
  const total = pagination.value.pages;

  if (total <= 5) {
    for (let i = 1; i <= total; i++) {
      pages.push(i);
    }
  } else {
    if (current <= 3) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i);
      }
    } else if (current >= total - 2) {
      for (let i = total - 4; i <= total; i++) {
        pages.push(i);
      }
    } else {
      for (let i = current - 2; i <= current + 2; i++) {
        pages.push(i);
      }
    }
  }

  return pages;
});

// Fetch bets from API
const fetchBets = async () => {
  try {
    isLoading.value = true;
    error.value = null;

    const userStore = useUserStore();
    const userId = userStore.user?.id;

    if (!userId) {
      throw new Error("ไม่พบข้อมูลผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่");
    }

    // Prepare API parameters
    const status = filters.value.status || undefined;

    // Fetch bets
    const response = await betService.getUserBets(
      userId,
      pagination.value.current,
      pagination.value.limit,
      status
    );

    if (response?.success && response?.data) {
      bets.value = response.data.bets || [];

      // Update pagination
      if (response.data.pagination) {
        pagination.value = {
          ...pagination.value,
          current: response.data.pagination.current || 1,
          pages: response.data.pagination.pages || 1,
          total: response.data.pagination.total || 0,
          start:
            (response.data.pagination.current - 1) * pagination.value.limit + 1,
          end: Math.min(
            response.data.pagination.current * pagination.value.limit,
            response.data.pagination.total
          ),
        };
      }

      // Transform bets to table data (flatten items)
      transformBetsToTableData();
    } else {
      throw new Error("ไม่สามารถดึงข้อมูลได้");
    }
  } catch (err) {
    console.error("Error fetching bets:", err);
    error.value = err.message || "เกิดข้อผิดพลาดในการดึงข้อมูล";
    bets.value = [];
    tableData.value = [];
  } finally {
    isLoading.value = false;
  }
};

// Transform bets array to table data format
const transformBetsToTableData = () => {
  const data = [];

  bets.value.forEach((bet) => {
    const createdAt = new Date(bet.createdAt);
    const date = createdAt.toLocaleDateString("th-TH", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const time = createdAt.toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });

    // Filter by lottery type if specified
    if (
      filters.value.lotteryType &&
      !bet.lotteryName?.includes(filters.value.lotteryType)
    ) {
      return;
    }

    // Filter by date range if specified
    if (filters.value.startDate || filters.value.endDate) {
      const betDate = createdAt.toISOString().split("T")[0];
      if (filters.value.startDate && betDate < filters.value.startDate) {
        return;
      }
      if (filters.value.endDate && betDate > filters.value.endDate) {
        return;
      }
    }

    // แสดงเฉพาะ bill เท่านั้น ไม่แสดงรายการย่อยๆ
    // รวบรวมเลขทั้งหมดจาก items (ถ้ามี)
    let numbers = [];
    if (bet.items && bet.items.length > 0) {
      numbers = bet.items
        .map((item) => item.number)
        .filter((num) => num && num !== "-");
    }

    // แสดงเลขทั้งหมดรวมกัน หรือ "-" ถ้าไม่มี
    const numberDisplay =
      numbers.length > 0
        ? numbers.length === 1
          ? numbers[0]
          : `${numbers.length} เลข`
        : "-";

    // แสดงเฉพาะ bill เดียว
    // คำนวณ reward = betResult (รางวัลที่ได้) - totalAmount (ยอดแทง)
    // ถ้า betResult > 0 แสดงว่าได้รางวัล, ถ้า betResult = 0 แสดงว่าไม่ถูกรางวัล
    const reward = bet.betResult || 0;

    data.push({
      betId: bet.betId || bet._id,
      date,
      time,
      lotteryName: bet.lotteryName || "ไม่ระบุ",
      number: numberDisplay,
      amount: bet.totalAmount || 0,
      status: bet.status || "pending",
      reward: reward, // ใช้ betResult เป็น reward
      category: "",
      label: "",
      itemCount: bet.items?.length || 0, // เก็บจำนวน items ไว้สำหรับแสดงผล
      detailCount: bet.detailCount || 0, // จำนวน detail จาก lotto_billdetails
      note: bet.note || "", // หมายเหตุจาก lotto_bills
    });
  });

  tableData.value = data;
};

// Handle status change
const handleStatusChange = () => {
  pagination.value.current = 1;
  fetchBets();
};

// Apply filters
const applyFilters = () => {
  pagination.value.current = 1;
  transformBetsToTableData();
};

// Go to page
const goToPage = (page) => {
  if (page >= 1 && page <= pagination.value.pages) {
    pagination.value.current = page;
    fetchBets();
  }
};

// Format number with 2 decimal places
const formatNumber = (num) => {
  if (!num && num !== 0) return "0.00";
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

// Get status class
const getStatusClass = (status) => {
  const baseClass = "inline-flex px-2 py-1 text-xs font-semibold rounded-full";

  switch (status) {
    case "pending":
      return `${baseClass} bg-yellow-100 text-yellow-800`;
    case "winning":
      return `${baseClass} bg-green-100 text-green-800`;
    case "losing":
      return `${baseClass} bg-red-100 text-red-800`;
    case "confirmed":
      return `${baseClass} bg-blue-100 text-blue-800`;
    default:
      return `${baseClass} bg-gray-100 text-gray-800`;
  }
};

// Get status text
const getStatusText = (status) => {
  const statusMap = {
    pending: "รอผล",
    winning: "ถูกรางวัล",
    losing: "ไม่ถูกรางวัล",
    confirmed: "ยืนยันแล้ว",
    cancelled: "ยกเลิก",
  };
  return statusMap[status] || status;
};

// Get reward class
const getRewardClass = (reward, totalAmount) => {
  if (!reward || reward === 0) {
    // กรณีไม่ถูกรางวัล - แสดงยอดแทงเป็นค่าติดลบด้วยสีแดง
    return "text-red-600";
  }
  // กรณีถูกรางวัล - แสดงรางวัลด้วยสีเขียว
  return "text-green-600";
};

// Export to Excel
const exportToExcel = () => {
  // TODO: Implement Excel export functionality
  alert("ฟีเจอร์ส่งออก Excel กำลังอยู่ในระหว่างการพัฒนาครับ");
};

// Watch for user store initialization
watch(
  () => {
    const userStore = useUserStore();
    return userStore.user?.id;
  },
  (userId) => {
    if (userId) {
      fetchBets();
    }
  }
);

// Lifecycle
onMounted(() => {
  const userStore = useUserStore();
  userStore.initializeAuth();

  if (userStore.user?.id) {
    fetchBets();
  }
});
</script>

<style scoped>
/* Summary bet specific styles */
input:focus,
select:focus {
  outline: none;
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas,
    "Liberation Mono", "Courier New", monospace;
}
</style>
