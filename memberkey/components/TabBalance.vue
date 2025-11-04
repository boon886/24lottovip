<template>
  <div class="bg-white rounded-lg shadow p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">💰 บัญชีการเงิน</h2>
      <div class="flex space-x-2">
        <button
          class="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm"
        >
          เติมเงิน
        </button>
        <button
          class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm"
        >
          ถอนเงิน
        </button>
      </div>
    </div>

    <!-- Balance Overview -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div
        class="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-6 rounded-lg shadow"
      >
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-green-100 text-sm">ยอดเงินคงเหลือ</h3>
            <p class="text-3xl font-bold">
              <span v-if="isLoading">กำลังโหลด...</span>
              <span v-else>₿{{ formatNumber(currentBalance) }}</span>
            </p>
          </div>
          <div class="text-4xl">💰</div>
        </div>
      </div>

      <div
        class="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 rounded-lg shadow"
      >
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-blue-100 text-sm">ยอดฝากทั้งหมด</h3>
            <p class="text-3xl font-bold">
              <span v-if="isLoading">กำลังโหลด...</span>
              <span v-else>₿{{ formatNumber(totalDeposit) }}</span>
            </p>
          </div>
          <div class="text-4xl">📈</div>
        </div>
      </div>

      <div
        class="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-lg shadow"
      >
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-purple-100 text-sm">ยอดถอนทั้งหมด</h3>
            <p class="text-3xl font-bold">
              <span v-if="isLoading">กำลังโหลด...</span>
              <span v-else>₿{{ formatNumber(totalWithdraw) }}</span>
            </p>
          </div>
          <div class="text-4xl">📉</div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      <!-- Deposit Section -->
      <div class="bg-green-50 p-6 rounded-lg border border-green-200">
        <h3 class="text-lg font-semibold text-green-800 mb-4">💳 เติมเงิน</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2"
              >จำนวนเงินที่ต้องการเติม</label
            >
            <input
              type="number"
              placeholder="1000"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2"
              >ช่องทางการชำระ</label
            >
            <select
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="">เลือกช่องทางการชำระ</option>
              <option value="bank">ธนาคาร</option>
              <option value="promptpay">PromptPay</option>
              <option value="truewallet">TrueMoney Wallet</option>
            </select>
          </div>
          <button
            class="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            ดำเนินการเติมเงิน
          </button>
        </div>
      </div>

      <!-- Withdraw Section -->
      <div class="bg-blue-50 p-6 rounded-lg border border-blue-200">
        <h3 class="text-lg font-semibold text-blue-800 mb-4">💸 ถอนเงิน</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2"
              >จำนวนเงินที่ต้องการถอน</label
            >
            <input
              type="number"
              placeholder="500"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2"
              >บัญชีธนาคาร</label
            >
            <select
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">เลือกบัญชีธนาคาร</option>
              <option value="scb">ไทยพาณิชย์ - *****1234</option>
              <option value="kbank">กสิกรไทย - *****5678</option>
            </select>
          </div>
          <button
            class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            ดำเนินการถอนเงิน
          </button>
        </div>
      </div>
    </div>

    <!-- Transaction History -->
    <div class="mb-6">
      <h3 class="text-lg font-semibold mb-4">ประวัติการทำรายการ</h3>

      <!-- Filter -->
      <div class="bg-gray-50 p-4 rounded-lg mb-4">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >ประเภทรายการ</label
            >
            <select
              v-model="filterTransactionType"
              @change="fetchCreditHistory"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="">ทั้งหมด</option>
              <option value="deposit">เติมเงิน</option>
              <option value="withdraw">ถอนเงิน</option>
              <option value="betting">แทงหวย</option>
              <option value="win">รับรางวัล</option>
              <option value="adjustment">ปรับปรุง</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >จากวันที่</label
            >
            <input
              type="date"
              v-model="filterDateFrom"
              @change="fetchCreditHistory"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >ถึงวันที่</label
            >
            <input
              type="date"
              v-model="filterDateTo"
              @change="fetchCreditHistory"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
        </div>
      </div>

      <!-- Transaction Table -->
      <div class="overflow-x-auto">
        <div v-if="isLoading" class="text-center py-8">
          <div
            class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"
          ></div>
          <p class="mt-2 text-gray-600">กำลังโหลดข้อมูล...</p>
        </div>
        <div v-else-if="error" class="text-center py-8">
          <p class="text-red-600">{{ error }}</p>
          <button
            @click="fetchCreditHistory"
            class="mt-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            ลองอีกครั้ง
          </button>
        </div>
        <div v-else-if="transactions.length === 0" class="text-center py-8">
          <p class="text-gray-600">ไม่พบข้อมูลการทำรายการ</p>
        </div>
        <table v-else class="min-w-full divide-y divide-gray-200">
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
                ประเภท
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                รายละเอียด
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                จำนวนเงิน
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                ยอดคงเหลือ
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="transaction in transactions"
              :key="transaction.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ formatDate(transaction.date) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="getTransactionTypeClass(transaction.type)">
                  {{ getTransactionTypeLabel(transaction.type) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ transaction.note || "-" }}
              </td>
              <td
                class="px-6 py-4 whitespace-nowrap text-sm font-semibold"
                :class="getAmountClass(transaction.amount)"
              >
                {{ formatAmount(transaction.amount) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ₿{{ formatNumber(transaction.newCredit) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useUserStore } from "~/stores/user";

const userStore = useUserStore();
const config = useRuntimeConfig();

// State
const transactions = ref([]);
const isLoading = ref(false);
const error = ref(null);
const filterTransactionType = ref("");
const filterDateFrom = ref("");
const filterDateTo = ref("");

// Computed properties
const currentBalance = computed(() => {
  if (transactions.value.length === 0) {
    return userStore.userBalance || 0;
  }
  // ใช้ยอดล่าสุดจาก transaction แรก (เรียงจากล่าสุด)
  return transactions.value[0]?.newCredit || userStore.userBalance || 0;
});

const totalDeposit = computed(() => {
  return transactions.value
    .filter((t) => t.type === "deposit" || t.type === "admin_deposit")
    .reduce((sum, t) => sum + (t.amount > 0 ? t.amount : 0), 0);
});

const totalWithdraw = computed(() => {
  return transactions.value
    .filter((t) => t.type === "withdraw" || t.type === "admin_withdraw")
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
});

// Methods
const fetchCreditHistory = async () => {
  if (!userStore.user?.id) {
    error.value = "ไม่พบข้อมูลผู้ใช้";
    return;
  }

  isLoading.value = true;
  error.value = null;

  try {
    const params = new URLSearchParams();
    if (filterTransactionType.value) {
      params.append("transaction_type", filterTransactionType.value);
    }
    params.append("page", "1");
    params.append("limit", "100"); // ดึงข้อมูลทั้งหมดก่อน

    const token = userStore.token || localStorage.getItem("token");
    if (!token) {
      throw new Error("ไม่พบ token");
    }

    const response = await $fetch(
      `/api/users/${userStore.user.id}/credit-history?${params.toString()}`,
      {
        baseURL: config.public.apiBase,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    let filteredTransactions = response.data || [];

    // กรองตามวันที่ (ถ้ามี)
    if (filterDateFrom.value || filterDateTo.value) {
      filteredTransactions = filteredTransactions.filter((t) => {
        const transactionDate = new Date(t.date);
        if (filterDateFrom.value) {
          const fromDate = new Date(filterDateFrom.value);
          if (transactionDate < fromDate) return false;
        }
        if (filterDateTo.value) {
          const toDate = new Date(filterDateTo.value);
          toDate.setHours(23, 59, 59, 999); // ตั้งเวลาเป็นสิ้นวัน
          if (transactionDate > toDate) return false;
        }
        return true;
      });
    }

    transactions.value = filteredTransactions;
  } catch (err) {
    console.error("Error fetching credit history:", err);
    error.value = err.message || "เกิดข้อผิดพลาดในการดึงข้อมูล";
    transactions.value = [];
  } finally {
    isLoading.value = false;
  }
};

const formatNumber = (num) => {
  if (!num && num !== 0) return "0";
  return Number(num).toLocaleString("th-TH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatDate = (date) => {
  if (!date) return "-";
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

const formatAmount = (amount) => {
  if (!amount && amount !== 0) return "₿0.00";
  const formatted = formatNumber(Math.abs(amount));
  return amount >= 0 ? `+₿${formatted}` : `-₿${formatted}`;
};

const getTransactionTypeLabel = (type) => {
  const labels = {
    deposit: "เติมเงิน",
    withdraw: "ถอนเงิน",
    betting: "แทงหวย",
    win: "รับรางวัล",
    adjustment: "ปรับปรุง",
    admin_deposit: "เติมเงิน (Admin)",
    admin_withdraw: "ถอนเงิน (Admin)",
  };
  return labels[type] || type;
};

const getTransactionTypeClass = (type) => {
  const classes = {
    deposit:
      "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800",
    withdraw:
      "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800",
    betting:
      "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800",
    win: "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800",
    adjustment:
      "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800",
    admin_deposit:
      "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800",
    admin_withdraw:
      "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-pink-100 text-pink-800",
  };
  return (
    classes[type] ||
    "inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800"
  );
};

const getAmountClass = (amount) => {
  return amount >= 0 ? "text-green-600" : "text-red-600";
};

// Lifecycle
onMounted(() => {
  fetchCreditHistory();
});
</script>

<style scoped>
/* Balance specific styles */
input:focus,
select:focus {
  outline: none;
}
</style>
