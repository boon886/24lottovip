<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50">
    <div class="text-center">
      <div class="text-6xl mb-4">🔄</div>
      <h1 class="text-2xl font-bold text-gray-800 mb-2">กำลังเปลี่ยนเส้นทาง...</h1>
      <p class="text-gray-600">กำลังนำคุณไปยังระบบใหม่</p>
    </div>
  </div>
</template>

<script setup>
// Auto redirect dashboard to main page since we now use SPA with tabs
console.log('Dashboard page: redirecting to /main')
await navigateTo('/main')
</script>