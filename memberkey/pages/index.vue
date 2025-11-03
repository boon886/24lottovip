<template>
  <div
    class="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8"
  >
    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <div class="flex justify-center">
        <div
          class="w-16 h-16 bg-green-600 rounded-lg flex items-center justify-center"
        >
          <span class="text-3xl">🎫</span>
        </div>
      </div>
      <h2 class="mt-6 text-center text-4xl font-extrabold text-gray-900">
        Ultra7 -- Member
      </h2>
      <p class="mt-2 text-center text-base text-gray-600">เข้าสู่ระบบสมาชิก</p>

      <!-- API Connection Status -->
      <div class="mt-4 flex justify-center">
        <div
          class="inline-flex items-center space-x-2 px-4 py-2 rounded-lg border text-base"
          :class="{
            'bg-green-50 border-green-200 text-green-800':
              apiStatus === 'connected',
            'bg-red-50 border-red-200 text-red-800':
              apiStatus === 'disconnected',
            'bg-yellow-50 border-yellow-200 text-yellow-800':
              apiStatus === 'checking',
            'bg-gray-50 border-gray-200 text-gray-800': apiStatus === 'unknown',
          }"
        >
          <span v-if="apiStatus === 'checking'" class="animate-spin">🔄</span>
          <span v-else-if="apiStatus === 'connected'" class="text-green-600"
            >🟢</span
          >
          <span v-else-if="apiStatus === 'disconnected'" class="text-red-600"
            >🔴</span
          >
          <span v-else class="text-gray-600">⚪</span>

          <span class="font-medium">
            {{ apiStatusText }}
          </span>

          <button
            @click="checkApiConnection"
            :disabled="apiStatus === 'checking'"
            class="ml-2 text-sm underline hover:no-underline disabled:opacity-50 disabled:cursor-not-allowed"
            title="ตรวจสอบการเชื่อมต่ออีกครั้ง"
          >
            🔄
          </button>
        </div>
      </div>

      <!-- Debug: Clear Session Button -->
      <!-- <div class="mt-4 text-center">
        <button
          @click="clearSession"
          class="text-xs text-red-500 hover:text-red-700"
        >
          🗑️ ล้างข้อมูล Session (สำหรับทดสอบ)
        </button>
      </div> -->
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div class="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
        <form class="space-y-6" @submit.prevent="handleLogin">
          <div>
            <label
              for="username"
              class="block text-base font-medium text-gray-700"
            >
              ชื่อผู้ใช้
            </label>
            <div class="mt-1">
              <input
                id="username"
                v-model="loginForm.username"
                type="text"
                required
                placeholder="กรอกชื่อผู้ใช้"
                :disabled="isLoading"
                class="appearance-none block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-base"
              />
            </div>
          </div>

          <div>
            <label
              for="password"
              class="block text-base font-medium text-gray-700"
            >
              รหัสผ่าน
            </label>
            <div class="mt-1">
              <input
                id="password"
                v-model="loginForm.password"
                type="password"
                required
                placeholder="กรอกรหัสผ่าน"
                :disabled="isLoading"
                class="appearance-none block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-base"
              />
            </div>
          </div>

          <div v-if="errorMessage" class="rounded-md bg-red-50 p-4">
            <div class="flex">
              <div class="flex-shrink-0">
                <span class="text-red-400">❌</span>
              </div>
              <div class="ml-3">
                <h3 class="text-base font-medium text-red-800">
                  เกิดข้อผิดพลาด
                </h3>
                <div class="mt-2 text-base text-red-700">
                  {{ errorMessage }}
                </div>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              :disabled="isLoading"
              class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="!isLoading">เข้าสู่ระบบ</span>
              <span v-else class="flex items-center">
                <svg
                  class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  ></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                กำลังเข้าสู่ระบบ...
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
// Layout
definePageMeta({
  layout: false,
  middleware: "guest",
});

// SEO
useHead({
  title: "เข้าสู่ระบบ - Uttra7 Member Portal",
});

// Import shared login composable
const {
  loginForm,
  loading: isLoading,
  error: errorMessage,
  handleLogin,
  checkExistingAuth,
} = useLogin({
  userType: "member",
  redirectTo: "/main",
  successMessage: "เข้าสู่ระบบ Member สำเร็จ",
});

// API Connection Status
const apiStatus = ref("unknown"); // 'connected', 'disconnected', 'checking', 'unknown'
const apiStatusText = computed(() => {
  switch (apiStatus.value) {
    case "connected":
      return "เชื่อมต่อ API สำเร็จ";
    case "disconnected":
      return "ไม่สามารถเชื่อมต่อ API ได้";
    case "checking":
      return "กำลังตรวจสอบการเชื่อมต่อ...";
    default:
      return "สถานะ: ไม่ทราบ";
  }
});

// API URL
const apiUrl = "https://api.ultra7.uk/hello";

// Check API connection
const checkApiConnection = async () => {
  apiStatus.value = "checking";

  try {
    const response = await $fetch(apiUrl, {
      method: "GET",
      timeout: 5000, // 5 seconds timeout
    });

    console.log("✅ API Connection Status:", response);
    apiStatus.value = "connected";
  } catch (error) {
    console.error("❌ API Connection Error:", error);
    apiStatus.value = "disconnected";
  }
};

// Auto-check interval reference
let apiCheckInterval = null;

// Check if already logged in on page mount
onMounted(() => {
  checkExistingAuth();
  // Check API connection on mount
  checkApiConnection();

  // Auto-check API connection every 30 seconds
  apiCheckInterval = setInterval(() => {
    if (!isLoading.value) {
      checkApiConnection();
    }
  }, 30000); // 30 seconds
});

// Cleanup interval on unmount
onUnmounted(() => {
  if (apiCheckInterval) {
    clearInterval(apiCheckInterval);
    apiCheckInterval = null;
  }
});

// Clear session function for testing (optional, can be removed in production)
const clearSession = () => {
  if (process.client) {
    const authService = useAuthService();
    authService.logout();
    console.log("Session cleared!");
    // Reload page to reinitialize
    window.location.reload();
  }
};
</script>
