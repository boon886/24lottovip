<template>
  <div class="h-full bg-gray-50 p-6">
    <!-- Header Section with Lotto Info -->
    <div class="bg-white rounded-lg shadow-md p-6 mb-6">
      <div class="flex items-center justify-between">
        <!-- Lotto Info -->
        <div class="flex items-center space-x-4">
          <img
            v-if="lottoData.img"
            :src="lottoData.img"
            :alt="lottoData.lottoName"
            class="w-12 h-8 object-cover rounded-sm border"
          />
          <div v-else class="text-3xl">🎯</div>
          <div>
            <h1 class="text-2xl font-bold text-gray-800">
              {{ lottoData.lottoName || "หวยไม่ระบุชื่อ" }}
            </h1>
            <p class="text-gray-600">หน้าแทงหวย</p>
          </div>
        </div>

        <!-- Status and Time Info -->
        <div class="text-right">
          <div class="flex items-center space-x-2 mb-2">
            <div
              class="w-3 h-3 rounded-full"
              :class="{
                'bg-green-500 animate-pulse':
                  !isLottoClosed && !isLottoClosingSoon,
                'bg-yellow-500 animate-pulse':
                  !isLottoClosed && isLottoClosingSoon,
                'bg-red-500': isLottoClosed,
              }"
            ></div>
            <span
              class="font-semibold"
              :class="{
                'text-green-600': !isLottoClosed && !isLottoClosingSoon,
                'text-yellow-600': !isLottoClosed && isLottoClosingSoon,
                'text-red-600': isLottoClosed,
              }"
            >
              {{ lottoStatus }}
            </span>
          </div>
          <div class="text-sm text-gray-600">
            ปิดรับ: {{ formatThaiDateTime(lottoData.closeAt) }}
          </div>
          <div class="text-lg font-bold text-gray-800">
            {{ isLottoClosed ? "หมดเวลาแล้ว" : countdown }}
          </div>
        </div>
      </div>
    </div>

    <!-- Warning Message for Closed Lotto -->
    <div
      v-if="isLottoClosed"
      class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
    >
      <div class="flex items-center">
        <div class="text-2xl mr-3">⚠️</div>
        <div>
          <h3 class="font-bold text-red-800">หวยปิดรับแล้ว</h3>
          <p class="text-red-600">
            ขออภัย หวยงวดนี้ปิดรับการแทงแล้ว กรุณารองวดถัดไป
          </p>
        </div>
      </div>
    </div>

    <!-- Warning Message for Closing Soon -->
    <div
      v-else-if="isLottoClosingSoon"
      class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6"
    >
      <div class="flex items-center">
        <div class="text-2xl mr-3">⏰</div>
        <div>
          <h3 class="font-bold text-yellow-800">ใกล้ปิดรับแล้ว!</h3>
          <p class="text-yellow-700">
            หวยงวดนี้จะปิดรับในอีกไม่กี่นาที กรุณารีบแทงให้ทันเวลา
          </p>
        </div>
      </div>
    </div>

    <!-- Betting Interface (only show if not closed) -->
    <div v-if="!isLottoClosed" class="space-y-6">
      <!-- Number Selection Section -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <h2 class="text-xl font-bold text-gray-800 mb-4">
          เลือกเลขที่ต้องการแทง
        </h2>

        <!-- Betting Type Selector -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button
            v-for="type in bettingTypes"
            :key="type.id"
            @click="selectedBettingType = type.id"
            class="p-4 border-2 rounded-lg transition-all duration-200"
            :class="{
              'border-blue-500 bg-blue-50 text-blue-700':
                selectedBettingType === type.id,
              'border-gray-300 hover:border-gray-400':
                selectedBettingType !== type.id,
            }"
          >
            <div class="font-bold">{{ type.name }}</div>
            <div class="text-sm text-gray-600">{{ type.description }}</div>
            <div class="text-sm font-semibold text-green-600">
              จ่าย {{ type.payout }}
            </div>
          </button>
        </div>

        <!-- Number Input -->
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              กรอกเลข ({{ selectedBettingTypeInfo.digits }} หลัก)
            </label>
            <input
              v-model="selectedNumber"
              type="text"
              :maxlength="selectedBettingTypeInfo.digits"
              :placeholder="`เช่น ${'0'.repeat(selectedBettingTypeInfo.digits)}`"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-xl font-mono"
              @input="validateNumber"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              จำนวนเงิน (บาท)
            </label>
            <input
              v-model="betAmount"
              type="number"
              min="1"
              max="100000"
              placeholder="กรอกจำนวนเงิน"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-xl"
            />
          </div>

          <!-- Add to Cart Button -->
          <button
            @click="addToCart"
            :disabled="!canAddToCart"
            class="w-full py-3 px-6 rounded-lg font-bold text-white transition-all duration-200"
            :class="{
              'bg-blue-600 hover:bg-blue-700': canAddToCart,
              'bg-gray-400 cursor-not-allowed': !canAddToCart,
            }"
          >
            เพิ่มในตะกร้า
          </button>
        </div>
      </div>

      <!-- Betting Cart -->
      <div
        v-if="bettingCart.length > 0"
        class="bg-white rounded-lg shadow-md p-6"
      >
        <h2 class="text-xl font-bold text-gray-800 mb-4">ตะกร้าการแทง</h2>

        <div class="space-y-3 mb-4">
          <div
            v-for="(item, index) in bettingCart"
            :key="index"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div class="flex items-center space-x-4">
              <span class="font-mono text-xl font-bold">{{ item.number }}</span>
              <span class="text-gray-600">{{ item.typeName }}</span>
            </div>
            <div class="flex items-center space-x-4">
              <span class="font-bold"
                >{{ item.amount.toLocaleString() }} บาท</span
              >
              <button
                @click="removeFromCart(index)"
                class="text-red-500 hover:text-red-700 p-1"
              >
                🗑️
              </button>
            </div>
          </div>
        </div>

        <!-- Total and Submit -->
        <div class="border-t pt-4">
          <div class="flex justify-between items-center mb-4">
            <span class="text-lg font-bold">รวมทั้งหมด:</span>
            <span class="text-2xl font-bold text-green-600">
              {{ totalAmount.toLocaleString() }} บาท
            </span>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <button
              @click="clearCart"
              class="py-3 px-6 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-bold transition-all duration-200"
            >
              ล้างตะกร้า
            </button>
            <button
              @click="submitBet"
              class="py-3 px-6 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition-all duration-200"
            >
              ยืนยันการแทง
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Bets Section -->
    <div class="bg-white rounded-lg shadow-md p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">ประวัติการแทงล่าสุด</h2>

      <div
        v-if="recentBets.length === 0"
        class="text-center py-8 text-gray-500"
      >
        <div class="text-4xl mb-2">📋</div>
        <p>ยังไม่มีประวัติการแทง</p>
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="bet in recentBets"
          :key="bet.id"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <div>
            <span class="font-mono text-lg font-bold">{{ bet.number }}</span>
            <span class="text-gray-600 ml-2">{{ bet.type }}</span>
          </div>
          <div class="text-right">
            <div class="font-bold">{{ bet.amount.toLocaleString() }} บาท</div>
            <div class="text-sm text-gray-500">{{ bet.time }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Props from parent component
const props = defineProps({
  lottoData: {
    type: Object,
    required: true,
  },
});

// Reactive data
const currentTime = ref(new Date());
const selectedBettingType = ref("3top");
const selectedNumber = ref("");
const betAmount = ref(null);
const bettingCart = ref([]);
const recentBets = ref([]);

// Betting types configuration
const bettingTypes = ref([
  {
    id: "3top",
    name: "3 ตัวบน",
    description: "ทาย 3 ตัวแรก",
    payout: "1:500",
    digits: 3,
  },
  {
    id: "3bottom",
    name: "3 ตัวล่าง",
    description: "ทาย 3 ตัวสุดท้าย",
    payout: "1:500",
    digits: 3,
  },
  {
    id: "2bottom",
    name: "2 ตัวล่าง",
    description: "ทาย 2 ตัวสุดท้าย",
    payout: "1:70",
    digits: 2,
  },
]);

// Computed properties
const isLottoClosed = computed(() => {
  if (!props.lottoData.closeAt) return false;
  const now = currentTime.value;
  const closeTime = new Date(props.lottoData.closeAt * 1000);
  return now > closeTime;
});

const isLottoClosingSoon = computed(() => {
  if (!props.lottoData.closeAt) return false;
  const now = currentTime.value;
  const closeTime = new Date(props.lottoData.closeAt * 1000);
  const timeDiff = closeTime.getTime() - now.getTime();
  return timeDiff > 0 && timeDiff <= 5 * 60 * 1000; // 5 minutes
});

const lottoStatus = computed(() => {
  if (isLottoClosed.value) return "ปิดรับแล้ว";
  if (isLottoClosingSoon.value) return "ใกล้ปิดรับ";
  return "เปิดรับ";
});

const countdown = computed(() => {
  if (!props.lottoData.closeAt) return "0:00:00:00";

  const now = currentTime.value;
  const closeTime = new Date(props.lottoData.closeAt * 1000);
  const timeDiff = closeTime.getTime() - now.getTime();

  if (timeDiff <= 0) return "หมดเวลา";

  const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
  );
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

  return `${days}:${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
});

const selectedBettingTypeInfo = computed(() => {
  return (
    bettingTypes.value.find((type) => type.id === selectedBettingType.value) ||
    bettingTypes.value[0]
  );
});

const canAddToCart = computed(() => {
  return (
    selectedNumber.value.length === selectedBettingTypeInfo.value.digits &&
    betAmount.value > 0 &&
    betAmount.value <= 100000 &&
    !isLottoClosed.value
  );
});

const totalAmount = computed(() => {
  return bettingCart.value.reduce((sum, item) => sum + item.amount, 0);
});

// Methods
const formatThaiDateTime = (timestamp) => {
  if (!timestamp) return "";

  try {
    const date = new Date(timestamp * 1000);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes}`;
  } catch (error) {
    return "";
  }
};

const validateNumber = () => {
  // Remove non-digit characters
  selectedNumber.value = selectedNumber.value.replace(/\D/g, "");

  // Limit to required digits
  if (selectedNumber.value.length > selectedBettingTypeInfo.value.digits) {
    selectedNumber.value = selectedNumber.value.slice(
      0,
      selectedBettingTypeInfo.value.digits
    );
  }
};

const addToCart = () => {
  if (!canAddToCart.value) return;

  const item = {
    number: selectedNumber.value,
    type: selectedBettingType.value,
    typeName: selectedBettingTypeInfo.value.name,
    amount: parseInt(betAmount.value),
    payout: selectedBettingTypeInfo.value.payout,
  };

  bettingCart.value.push(item);

  // Clear form
  selectedNumber.value = "";
  betAmount.value = null;

  console.log("Added to cart:", item);
};

const removeFromCart = (index) => {
  bettingCart.value.splice(index, 1);
};

const clearCart = () => {
  bettingCart.value = [];
};

const submitBet = async () => {
  if (bettingCart.value.length === 0) return;

  try {
    console.log("Submitting bet:", {
      lotto: props.lottoData,
      bets: bettingCart.value,
      total: totalAmount.value,
    });

    // TODO: Call API to submit bets
    // const { $api } = useNuxtApp();
    // const response = await $api('/api/betting/submit', {
    //   method: 'POST',
    //   body: {
    //     lottoId: props.lottoData.lotto.id,
    //     bets: bettingCart.value,
    //   },
    // });

    // Simulate successful submission
    alert("ยืนยันการแทงเรียบร้อยแล้ว!");

    // Add to recent bets (mock data)
    bettingCart.value.forEach((bet) => {
      recentBets.value.unshift({
        id: Date.now() + Math.random(),
        number: bet.number,
        type: bet.typeName,
        amount: bet.amount,
        time: new Date().toLocaleString("th-TH"),
      });
    });

    // Clear cart
    clearCart();
  } catch (error) {
    console.error("Error submitting bet:", error);
    alert("เกิดข้อผิดพลาดในการแทง กรุณาลองใหม่อีกครั้ง");
  }
};

// Reset form when betting type changes
watch(selectedBettingType, () => {
  selectedNumber.value = "";
});

// Lifecycle
let timeUpdateInterval;

onMounted(() => {
  console.log("BettingTab mounted with data:", props.lottoData);

  // Update current time every second
  timeUpdateInterval = setInterval(() => {
    currentTime.value = new Date();
  }, 1000);
});

onUnmounted(() => {
  if (timeUpdateInterval) {
    clearInterval(timeUpdateInterval);
  }
});
</script>

<style scoped>
/* Apply Sarabun font */
.bg-gray-50 {
  font-family: "Prompt", "Inter", sans-serif;
}

/* Input focus styles */
input:focus {
  outline: none;
}

/* Button hover effects */
button:hover:not(:disabled) {
  transform: translateY(-1px);
}

button:disabled {
  transform: none;
}

/* Animation for status indicator */
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
