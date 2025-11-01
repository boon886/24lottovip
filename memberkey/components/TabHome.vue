<template>
  <!-- Loading State -->
  <div v-if="isLoadingLotto" class="text-center py-8">
    <div
      class="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"
    ></div>
    <span>กำลังโหลดข้อมูลหวย...</span>
  </div>

  <!-- Error State -->
  <div
    v-else-if="lottoError"
    class="bg-red-50 border border-red-200 rounded-lg p-4"
  >
    <span>❌ {{ lottoError }}</span>
  </div>

  <!-- แสดงข้อมูลแบ่งตามกลุ่ม -->
  <div v-else-if="lottoData.length > 0" class="space-y-6">
    <div v-for="(group, groupIndex) in lottoData" :key="group.name || groupIndex">
      <!-- หัวข้อกลุ่ม -->
      <h3>📂 {{ group.name }} ({{ group.lottodialy.length }} รายการ)</h3>

      <!-- แสดงหวยในกลุ่ม -->
      <div
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <div v-for="lotto in group.lottodialy" :key="lotto.id" class="card">
          <!-- รูปภาพหวย -->
          <img :src="`/images/lottos/${lotto.img}`" :alt="lotto.lottoName" />

          <!-- ชื่อหวย -->
          <h4>{{ lotto.lottoName }}</h4>

          <!-- เวลาปิดรับแทง -->
          <div>🕐 ปิดรับแทง: {{ formatCloseTime(lotto.close_at) }}</div>

          <!-- เวลาที่เหลือ -->
          <div>{{ getTimeRemaining(lotto.close_at) }}</div>

          <!-- สถานะ -->
          <span
            :class="lotto.status === 'open' ? 'text-green-600' : 'text-red-600'"
          >
            {{ lotto.status === "open" ? "🟢 เปิดรับแทง" : "🔴 ปิดแล้ว" }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Import composable
const { getFlagUrl } = useFlags();

// Image cache to prevent re-loading
const imageCache = new Set();

// Handle image loading errors
const handleImageError = (event) => {
  console.log("Image failed to load, trying fallback options...");

  const img = event.target;
  const originalSrc = img.src;

  // Try different fallback options
  if (originalSrc.includes("/flags/")) {
    // If it's a flag image, try without /flage/ prefix
    const flagName = originalSrc.split("/").pop();
    console.log("Trying flag without /flags/ prefix:", flagName);
    img.src = `/${flagName}`;
  } else if (!originalSrc.includes("default-flag")) {
    // Try a different default
    console.log("Using default flag emoji");
    // Replace with emoji or solid color div
    img.style.display = "none";

    // Create a replacement element
    const replacement = document.createElement("div");
    replacement.innerHTML = "🎯";
    replacement.style.cssText = `
      width: 32px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(45deg, #e11d48, #dc2626);
      border-radius: 4px;
      font-size: 16px;
    `;

    if (img.parentNode) {
      img.parentNode.insertBefore(replacement, img);
    }
  }
};

// Handle successful image load
const handleImageLoad = (event) => {
  const src = event.target.src;
  imageCache.add(src);
  // console.log("Image loaded successfully:", src);
};

// Props to receive functions from parent
const props = defineProps({
  openTab: {
    type: Function,
    required: true,
  },
});

// สร้าง reactive variables สำหรับเก็บข้อมูล
const lottoData = ref([]); // เก็บข้อมูลหวยที่ดึงมา
const isLoadingLotto = ref(false); // สถานะการโหลด
const lottoError = ref(null); // เก็บข้อความ error

// Computed property for real-time status updates without API calls
const lottoDataWithCurrentStatus = computed(() => {
  if (!lottoData.value || lottoData.value.length === 0) {
    console.log("No lotto data available");
    return [];
  }

  try {
    const now = new Date();
    console.log("🕐 Computing status at:", now);

    return lottoData.value.map((category, categoryIndex) => {
      // Debug each category
      console.log(`Processing category ${categoryIndex}:`, category?.name);

      if (!category?.lottodialy || !Array.isArray(category.lottodialy)) {
        console.log(`Category ${categoryIndex} has no valid lottodialy array`);
        return category;
      }

      // Update status based on current time vs close_at
      const updatedLottodialy = category.lottodialy.map((lotto, lottoIndex) => {
        if (!lotto) {
          console.log(`Lotto ${categoryIndex}-${lottoIndex} is null/undefined`);
          return lotto;
        }

        if (!lotto.close_at) {
          console.log(
            `Lotto ${categoryIndex}-${lottoIndex} has no close_at:`,
            lotto
          );
          return lotto;
        }

        try {
          const closeTime = new Date(lotto.close_at * 1000);
          const shouldBeClosed = now > closeTime;

          // Return updated lotto with current status
          return {
            ...lotto,
            status: shouldBeClosed
              ? "closed"
              : lotto.originalStatus || lotto.status,
          };
        } catch (err) {
          console.error(
            `Error processing lotto ${categoryIndex}-${lottoIndex}:`,
            lotto,
            err
          );
          return lotto;
        }
      });

      // Sort: open lottos first, then by close_at time
      const sortedLottodialy = [...updatedLottodialy].sort((a, b) => {
        try {
          // Check if both items exist
          if (!a || !b) {
            console.log("Sort: null item detected", { a: !!a, b: !!b });
            return 0;
          }

          if (!a.close_at || !b.close_at) {
            console.log("Sort: missing close_at", {
              a_close_at: a.close_at,
              b_close_at: b.close_at,
            });
            return 0;
          }

          const aCloseTime = new Date(a.close_at * 1000);
          const bCloseTime = new Date(b.close_at * 1000);

          if (isNaN(aCloseTime.getTime()) || isNaN(bCloseTime.getTime())) {
            console.log("Sort: invalid date", {
              a: aCloseTime,
              b: bCloseTime,
            });
            return 0;
          }

          const aIsOpen = now <= aCloseTime;
          const bIsOpen = now <= bCloseTime;

          // Open lottos first
          if (aIsOpen && !bIsOpen) return -1;
          if (!aIsOpen && bIsOpen) return 1;

          // Within same status, sort by close time
          return aCloseTime - bCloseTime;
        } catch (err) {
          console.error("Error sorting lottos:", { a, b }, err);
          return 0;
        }
      });

      return {
        ...category,
        lottodialy: sortedLottodialy,
      };
    });
  } catch (err) {
    console.error("Error in lottoDataWithCurrentStatus:", err);
    return lottoData.value || [];
  }
});

// Computed property to optimize rendering - only update when necessary
const optimizedLottoData = computed(() => {
  return lottoDataWithCurrentStatus.value;
});

// Check if lotto is closed based on close_at time (Unix timestamp)
const isLottoClosed = (lotto) => {
  if (!lotto || !lotto.close_at) return false;

  try {
    const now = new Date();
    // Convert Unix timestamp to Date (multiply by 1000 if timestamp is in seconds)
    const closeTime = new Date(lotto.close_at * 1000);

    return now > closeTime;
  } catch (error) {
    console.error("Error parsing close_at time:", error);
    return false;
  }
};

// Check if lotto is closing soon (within 5 minutes)
const isLottoClosingSoon = (lotto) => {
  if (!lotto || !lotto.close_at) return false;

  try {
    const now = new Date();
    const closeTime = new Date(lotto.close_at * 1000);
    const timeDiff = closeTime.getTime() - now.getTime();

    // Check if time remaining is between 0 and 5 minutes (300,000 ms)
    return timeDiff > 0 && timeDiff <= 5 * 60 * 1000;
  } catch (error) {
    console.error("Error checking closing soon time:", error);
    return false;
  }
};

// Check if lotto just closed (within 5 minutes after close_at)
const isLottoJustClosed = (lotto) => {
  if (!lotto || !lotto.close_at) return false;

  try {
    const now = new Date();
    const closeTime = new Date(lotto.close_at * 1000);
    const timeDiff = now.getTime() - closeTime.getTime();

    // Check if closed within the last 5 minutes (300,000 ms)
    return timeDiff > 0 && timeDiff <= 5 * 60 * 1000;
  } catch (error) {
    console.error("Error checking just closed time:", error);
    return false;
  }
};

// Format Thai date from Unix timestamp
const formatThaiDate = (timestamp) => {
  if (!timestamp) return "2568-06-27";

  try {
    // Convert Unix timestamp to Date (multiply by 1000 if timestamp is in seconds)
    const inputDate = new Date(timestamp * 1000);
    if (isNaN(inputDate.getTime())) return "2568-06-27";

    const year = inputDate.getFullYear();
    const month = String(inputDate.getMonth() + 1).padStart(2, "0");
    const day = String(inputDate.getDate()).padStart(2, "0");

    // Convert to Thai Buddhist year
    if (year >= 2500) {
      return `${day}-${month}-${year + 543}`;
    } else {
      return `${day}-${month}-${year}`;
    }
  } catch (error) {
    console.error("Error formatting Thai date:", error);
    return "2568-06-27";
  }
};

// Format Thai time from Unix timestamp
const formatThaiTime = (timestamp) => {
  if (!timestamp) return "14:55:00";

  try {
    // Convert Unix timestamp to Date (multiply by 1000 if timestamp is in seconds)
    const inputDate = new Date(timestamp * 1000);
    if (isNaN(inputDate.getTime())) return "14:55:00";

    const hours = String(inputDate.getHours()).padStart(2, "0");
    const minutes = String(inputDate.getMinutes()).padStart(2, "0");
    const seconds = String(inputDate.getSeconds()).padStart(2, "0");

    return `${hours}:${minutes}:${seconds}`;
  } catch (error) {
    console.error("Error formatting Thai time:", error);
    return "14:55:00";
  }
};

// Get countdown time remaining until close_at (วัน:ชั่วโมง:นาที:วินาที)
const getCountdownTime = (timestamp) => {
  if (!timestamp) return "0:00:00:00";

  try {
    const now = new Date(); // Use reactive current time
    const closeTime = new Date(timestamp * 1000);
    const timeDiff = closeTime.getTime() - now.getTime();

    if (timeDiff <= 0) {
      return "หมดเวลา";
    }

    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

    return `${days}:${String(hours).padStart(2, "0")}:${String(
      minutes
    ).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  } catch (error) {
    console.error("Error calculating countdown time:", error);
    return "0:00:00:00";
  }
};

// Check session and connection health
const checkSessionHealth = async () => {
  try {
    const { $api } = useNuxtApp();
    // Use a lightweight endpoint to check session/auth status
    const response = await $api("/api/auth/ping", {
      method: "GET",
      timeout: 5000, // 5 second timeout
    });

    if (!response.success) {
      console.warn("Session health check failed:", response);
      // Could trigger re-authentication or warning
    } else {
      console.log("Session healthy");
    }
  } catch (err) {
    console.warn("Session health check error:", err);
    // Handle session timeout or network issues
    if (err.status === 401 || err.status === 403) {
      console.error("Authentication expired - user may need to re-login");
      // Could redirect to login or show warning
    }
  }
};

// ฟังก์ชันดึงข้อมูล
const fetchLottoDaily = async () => {
  try {
    // 1. เซ็ต loading state
    isLoadingLotto.value = true;
    lottoError.value = null;

    // 2. เรียก API ใหม่
    const response = await $fetch("https://api.ultra7.uk/api/lottery/periods/categorized");

    // 3. ตรวจสอบ response - API ใหม่ส่งกลับมาเป็น array โดยตรง ไม่มี success/data wrapper
    if (Array.isArray(response) && response.length > 0) {
      // 4. แปลงและจัดเรียงข้อมูลตามเงื่อนไข
      const sortedData = response.map((group) => {
        // แปลงข้อมูลหวยแต่ละตัวให้มี close_at เป็น Unix timestamp
        const normalizedLottodialy = (group.lottodialy || []).map((lotto) => {
          // ใช้ detail.close_at ถ้ามี (เป็น Unix timestamp) หรือแปลงจาก close_at ISO string
          let closeAtTimestamp = lotto.close_at;
          
          if (lotto.detail && lotto.detail.close_at) {
            // ใช้ detail.close_at ที่เป็น Unix timestamp อยู่แล้ว
            closeAtTimestamp = lotto.detail.close_at;
          } else if (typeof lotto.close_at === 'string') {
            // แปลง ISO string เป็น Unix timestamp
            closeAtTimestamp = Math.floor(new Date(lotto.close_at).getTime() / 1000);
          }
          
          return {
            ...lotto,
            close_at: closeAtTimestamp,
            id: lotto._id || lotto.id, // ใช้ _id จาก API ใหม่หรือ id เดิม
          };
        });

        const sortedLottoDaily = [...normalizedLottodialy].sort((a, b) => {
          return (a.close_at || 0) - (b.close_at || 0); // เรียงตามเวลาปิด
        });
        return { ...group, lottodialy: sortedLottoDaily };
      });

      // 5. เก็บข้อมูลใน state
      lottoData.value = sortedData;
    } else {
      throw new Error("ไม่สามารถดึงข้อมูลได้ - response ไม่ถูกต้อง");
    }
  } catch (error) {
    // 6. จัดการ error
    lottoError.value = error.message || "เกิดข้อผิดพลาดในการดึงข้อมูล";
    console.error("❌ เกิดข้อผิดพลาดในการดึงข้อมูลหวย:", error);
  } finally {
    // 7. ปิด loading state
    isLoadingLotto.value = false;
  }
};

// ฟังก์ชันแปลง timestamp เป็นเวลา
const formatCloseTime = (timestamp) => {
  const date = new Date(timestamp * 1000);
  const bangkokTime = new Date(
    date.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
  );
  const hours = String(bangkokTime.getHours()).padStart(2, "0");
  const minutes = String(bangkokTime.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
};

// ฟังก์ชันคำนวณเวลาที่เหลือ
const getTimeRemaining = (timestamp) => {
  const now = Math.floor(Date.now() / 1000);
  const remaining = timestamp - now;

  if (remaining <= 0) return "ปิดแล้ว";

  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);

  return hours > 0
    ? `เหลือ ${hours} ชม. ${minutes} นาที`
    : `เหลือ ${minutes} นาที`;
};

// Handle lotto selection
const selectLotto = (lotto) => {
  console.log("Selected lotto:", lotto);

  // Only allow opening if status is 'open' and not closed
  if (lotto.status !== "open" || isLottoClosed(lotto)) {
    console.log("Cannot open closed lotto:", lotto.lottoName);
    return;
  }

  // Open a new tab for betting interface (each click creates a new tab)
  // This is different from navbar tabs which only allow one instance
  if (props.openTab) {
    const tabId = `lotto-${lotto.id || lotto.lottoName}-${Date.now()}`; // Unique ID with timestamp
    const tabTitle = `${lotto.lottoName || "หวย"}`;

    console.log(`Opening new betting tab for: ${lotto.lottoName}`);

    // Call the parent function to open a new tab
    props.openTab({
      id: tabId,
      title: tabTitle,
      component: "betting", // Component name for betting interface
      data: {
        lotto: lotto,
        closeAt: lotto.close_at,
        lottoName: lotto.lottoName,
        img: lotto.img,
      },
    });
  }
};

// Lifecycle
let timeUpdateInterval;
let sessionCheckInterval;
let lottoRefreshInterval; // เพิ่มตัวแปรสำหรับตั้งค่า auto-refresh

onMounted(() => {
  // เรียกดึงข้อมูลครั้งแรก
  fetchLottoDaily();

  // ตั้ง auto-refresh ทุก 5 นาที
  lottoRefreshInterval = setInterval(
    () => {
      if (!isLoadingLotto.value) {
        fetchLottoDaily();
      }
    },
    5 * 60 * 1000
  );

  // Update current time every second for real-time countdown and status updates
  // This is very lightweight as it only updates a single reactive ref
  timeUpdateInterval = setInterval(() => {
    if (!document.hidden) {
      // currentTime.value = new Date(); // ลบบรรทัดนี้เนื่องจากข้อมูลหวยมีการอัปเดตอัตโนมัติแล้ว
      // No need for updateLottoStatuses() - computed property handles this automatically
    }
  }, 1000); // Keep 1 second for accurate countdown

  // Lightweight session health check every 5 minutes
  sessionCheckInterval = setInterval(
    () => {
      if (!document.hidden) {
        checkSessionHealth();
      }
    },
    5 * 60 * 1000
  );

  console.log(
    "🚀 TabHome mounted - data loaded once, real-time status updates active"
  );

  // Handle page visibility changes
  const handleVisibilityChange = () => {
    if (document.hidden) {
      console.log("📱 Page hidden - countdown paused");
    } else {
      console.log("👁️ Page visible - countdown resumed");
      // currentTime.value = new Date(); // ลบบรรทัดนี้เนื่องจากข้อมูลหวยมีการอัปเดตอัตโนมัติแล้ว
    }
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);

  // Cleanup function for visibility listener
  onUnmounted(() => {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  });
});

// Cleanup intervals on unmount
onUnmounted(() => {
  if (timeUpdateInterval) {
    clearInterval(timeUpdateInterval);
  }
  if (sessionCheckInterval) {
    clearInterval(sessionCheckInterval);
  }
  if (lottoRefreshInterval) {
    // ลบตัวแปรสำหรับ auto-refresh
    clearInterval(lottoRefreshInterval);
  }
  console.log("🧹 TabHome unmounted - intervals cleaned up");
});
</script>

<style scoped>
/* Apply Sarabun font */
.space-y-6 {
  font-family: "Prompt", "Inter", sans-serif;
}

/* Card shadows */
.shadow {
  box-shadow:
    0 1px 3px 0 rgba(0, 0, 0, 0.1),
    0 1px 2px 0 rgba(0, 0, 0, 0.06);
}

.hover\:shadow-lg:hover {
  box-shadow:
    0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

/* Loading animation */
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>
