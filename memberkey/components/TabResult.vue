<template>
  <div class="bg-white rounded-lg shadow p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">🏆 ตรวจผลหวย</h2>
      <button
        @click="fetchResults"
        :disabled="isLoading"
        class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span v-if="isLoading">🔄</span>
        <span v-else>🔄</span>
        <span>{{ isLoading ? "กำลังโหลด..." : "รีเฟรช" }}</span>
      </button>
    </div>

    <!-- Date Selector -->
    <div
      class="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 rounded-lg mb-6"
    >
      <div class="flex flex-col md:flex-row items-center justify-between gap-4">
        <p class="text-lg font-semibold">
          ผลหวยประจำวันที่ {{ formattedSelectedDate }}
        </p>
        <div class="flex items-center gap-2">
          <label for="result-date" class="text-sm font-medium"
            >เลือกวันที่:</label
          >
          <input
            id="result-date"
            type="date"
            v-model="selectedDate"
            @change="fetchResults"
            :max="maxDate"
            class="px-3 py-2 rounded-lg text-gray-800 text-sm focus:ring-2 focus:ring-white focus:outline-none"
          />
          <button
            @click="resetToToday"
            class="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-3 py-2 rounded-lg text-sm transition-colors"
          >
            วันนี้
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-12">
      <div
        class="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-purple-600"
      ></div>
      <p class="mt-4 text-gray-600">กำลังโหลดผลหวย...</p>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="bg-red-50 border border-red-200 rounded-lg p-6 text-center"
    >
      <p class="text-red-600 text-lg">{{ error }}</p>
      <button
        @click="fetchResults"
        class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
      >
        ลองอีกครั้ง
      </button>
    </div>

    <!-- Empty State -->
    <div v-else-if="results.length === 0" class="text-center py-12">
      <div class="text-6xl mb-4">📭</div>
      <p class="text-gray-600 text-lg">ยังไม่มีผลหวยในวันนี้</p>
      <p class="text-gray-500 text-sm mt-2">กรุณารอผลหวยออก</p>
    </div>

    <!-- Results Grid -->
    <div
      v-else
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
    >
      <div
        v-for="period in results"
        :key="period._id || period.id"
        class="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg shadow p-4 border border-purple-200 hover:shadow-md transition-shadow"
      >
        <!-- Lottery Name -->
        <div class="mb-3">
          <h3 class="text-lg font-bold text-gray-800 mb-1">
            {{ getLotteryName(period.name) }}
          </h3>
        </div>

        <!-- Results -->
        <div class="space-y-2">
          <!-- 3 ตัวบน + 2 ตัวล่าง (รวมกัน) -->
          <div
            v-if="
              hasResult(period.result, '3บน') ||
              hasResult(period.result, '2ล่าง')
            "
            class="bg-white rounded-lg p-2 shadow-sm"
          >
            <div class="flex items-center justify-center space-x-3">
              <!-- 3 ตัวบน -->
              <div
                v-if="hasResult(period.result, '3บน')"
                class="flex items-center space-x-1"
              >
                <span
                  v-for="(digit, index) in getResultDigits(
                    period.result,
                    '3บน'
                  )"
                  :key="index"
                  class="text-2xl font-bold text-purple-600 bg-purple-100 rounded w-10 h-10 flex items-center justify-center"
                >
                  {{ digit }}
                </span>
              </div>

              <!-- Separator -->
              <span
                v-if="
                  hasResult(period.result, '3บน') &&
                  hasResult(period.result, '2ล่าง')
                "
                class="text-2xl font-bold text-gray-400"
                >-</span
              >

              <!-- 2 ตัวล่าง -->
              <div
                v-if="hasResult(period.result, '2ล่าง')"
                class="flex items-center space-x-1"
              >
                <span
                  v-for="(digit, index) in getResultDigits(
                    period.result,
                    '2ล่าง'
                  )"
                  :key="index"
                  class="text-2xl font-bold text-green-600 bg-green-100 rounded w-10 h-10 flex items-center justify-center"
                >
                  {{ digit }}
                </span>
              </div>
            </div>
            <div class="text-center mt-1">
              <span class="text-lg font-bold text-gray-700">
                <span
                  v-if="hasResult(period.result, '3บน')"
                  class="text-purple-700"
                >
                  {{ getResultValue(period.result, "3บน") }}
                </span>
                <span
                  v-if="
                    hasResult(period.result, '3บน') &&
                    hasResult(period.result, '2ล่าง')
                  "
                  class="text-gray-400 mx-1"
                  >-</span
                >
                <span
                  v-if="hasResult(period.result, '2ล่าง')"
                  class="text-green-700"
                >
                  {{ getResultValue(period.result, "2ล่าง") }}
                </span>
              </span>
            </div>
          </div>

          <!-- 2 ตัวบน -->
          <div
            v-if="hasResult(period.result, '2บน')"
            class="bg-white rounded-lg p-2 shadow-sm"
          >
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-semibold text-gray-600">2 ตัวบน</span>
            </div>
            <div class="flex items-center justify-center space-x-1">
              <span
                v-for="(digit, index) in getResultDigits(period.result, '2บน')"
                :key="index"
                class="text-2xl font-bold text-blue-600 bg-blue-100 rounded w-10 h-10 flex items-center justify-center"
              >
                {{ digit }}
              </span>
            </div>
            <div class="text-center mt-1">
              <span class="text-lg font-bold text-blue-700">
                {{ getResultValue(period.result, "2บน") }}
              </span>
            </div>
          </div>

          <!-- No Results Message -->
          <div
            v-if="!hasAnyResult(period.result)"
            class="bg-yellow-50 border border-yellow-200 rounded-lg p-2 text-center"
          >
            <p class="text-yellow-800 text-xs">⏳ ยังไม่มีผลหวย</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRuntimeConfig } from "#app";

const config = useRuntimeConfig();

// State
const results = ref([]);
const isLoading = ref(false);
const error = ref(null);
const selectedDate = ref("");

// Computed
const getTodayDate = () => {
  const now = new Date();
  const bangkokTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
  );
  return bangkokTime.toISOString().split("T")[0]; // YYYY-MM-DD
};

const formattedSelectedDate = computed(() => {
  if (!selectedDate.value) {
    const now = new Date();
    const bangkokTime = new Date(
      now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
    );
    const day = String(bangkokTime.getDate()).padStart(2, "0");
    const month = String(bangkokTime.getMonth() + 1).padStart(2, "0");
    const year = bangkokTime.getFullYear();
    return `${day}/${month}/${year}`;
  }

  const date = new Date(selectedDate.value);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
});

const maxDate = computed(() => {
  return getTodayDate();
});

// Methods
const resetToToday = () => {
  selectedDate.value = getTodayDate();
  fetchResults();
};

const fetchResults = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    // ใช้วันที่ที่เลือก หรือใช้วันปัจจุบันถ้าไม่ได้เลือก
    const targetDate = selectedDate.value || getTodayDate();

    // ใช้ endpoint ที่รองรับการค้นหาตามวันที่
    const response = await $fetch(`/api/lottery/periods/date/${targetDate}`, {
      baseURL: config.public.apiBase,
    });

    // กรองเฉพาะที่มีผลหวย (result ไม่เป็น null)
    const filteredResults = (response || []).filter((period) => {
      return (
        period.result &&
        (period.result["3บน"] ||
          period.result["2บน"] ||
          period.result["2ล่าง"] ||
          period.result.topThreeDigits ||
          period.result.lastTwoDigits ||
          period.result.aw_3up ||
          period.result.aw_2up ||
          period.result.aw_2down)
      );
    });

    results.value = filteredResults;
  } catch (err) {
    console.error("Error fetching lottery results:", err);
    error.value = err.message || "เกิดข้อผิดพลาดในการดึงข้อมูลผลหวย";
    results.value = [];
  } finally {
    isLoading.value = false;
  }
};

const getLotteryName = (name) => {
  if (!name) return "ไม่ระบุชื่อ";

  // ถ้าเป็น array ให้ดึง element แรก
  if (Array.isArray(name)) {
    if (name.length > 0) {
      const firstItem = name[0];
      if (typeof firstItem === "object" && firstItem !== null) {
        return firstItem.th || firstItem.en || firstItem.name || "ไม่ระบุชื่อ";
      }
      return String(firstItem);
    }
    return "ไม่ระบุชื่อ";
  }

  // ถ้าเป็น object
  if (typeof name === "object") {
    return name.th || name.en || name.name || "ไม่ระบุชื่อ";
  }

  // ถ้าเป็น string
  if (typeof name === "string") {
    return name;
  }

  return "ไม่ระบุชื่อ";
};

const hasResult = (result, type) => {
  if (!result) return false;

  // รองรับหลายรูปแบบ
  const typeMap = {
    "3บน": ["3บน", "topThreeDigits", "aw_3up", "t3", "วิ่งบน"],
    "2บน": ["2บน", "aw_2up", "topTwoDigits"],
    "2ล่าง": [
      "2ล่าง",
      "lastTwoDigits",
      "aw_2down",
      "bottomTwoDigits",
      "วิ่งล่าง",
    ],
  };

  const keys = typeMap[type] || [type];
  return keys.some((key) => {
    const value = result[key];
    if (value === null || value === undefined || value === "") return false;
    // ถ้าเป็น array ให้ตรวจสอบว่ามีข้อมูล
    if (Array.isArray(value)) {
      return (
        value.length > 0 &&
        value.some((v) => v !== null && v !== undefined && v !== "")
      );
    }
    return true;
  });
};

const hasAnyResult = (result) => {
  if (!result) return false;
  return (
    hasResult(result, "3บน") ||
    hasResult(result, "2บน") ||
    hasResult(result, "2ล่าง")
  );
};

const getResultValue = (result, type) => {
  if (!result) return "-";

  const typeMap = {
    "3บน": ["3บน", "topThreeDigits", "aw_3up", "t3"],
    "2บน": ["2บน", "aw_2up", "topTwoDigits"],
    "2ล่าง": ["2ล่าง", "lastTwoDigits", "aw_2down", "bottomTwoDigits"],
  };

  const keys = typeMap[type] || [type];
  for (const key of keys) {
    const value = result[key];
    if (value !== null && value !== undefined && value !== "") {
      // ถ้าเป็น array ให้ join
      if (Array.isArray(value)) {
        const joined = value.join("");
        return joined.padStart(type === "3บน" ? 3 : 2, "0");
      }
      // ถ้าเป็น string หรือ number ให้ return ตามเดิม
      const strValue = String(value);
      // ถ้าเป็น 3 ตัวบนและมีแค่ 2 ตัว ให้เติม 0 ด้านหน้า
      if (type === "3บน" && strValue.length === 2) {
        return "0" + strValue;
      }
      // ถ้าเป็น 2 ตัวและมีแค่ 1 ตัว ให้เติม 0 ด้านหน้า
      if ((type === "2บน" || type === "2ล่าง") && strValue.length === 1) {
        return "0" + strValue;
      }
      return strValue.padStart(type === "3บน" ? 3 : 2, "0");
    }
  }
  return "-";
};

const getResultDigits = (result, type) => {
  const value = getResultValue(result, type);
  if (value === "-") return [];

  // แยกเป็นตัวเลขแต่ละตัว
  return value
    .toString()
    .split("")
    .map((d) => d);
};

// Lifecycle
onMounted(() => {
  // ตั้งค่าวันที่เริ่มต้นเป็นวันนี้
  selectedDate.value = getTodayDate();
  fetchResults();
});
</script>

<style scoped>
/* Custom styles for lottery results */
</style>
