<template>
  <div class="bg-white rounded-lg shadow p-6">
    <h2 class="text-2xl font-bold mb-4">🎯 แทงหวย</h2>
    <p class="text-gray-600 mb-4">เลือกหวยที่ต้องการแทงและกรอกเลขที่ต้องการ</p>
    
    <!-- Lottery Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- หวยรัฐบาล -->
      <div class="border rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer bg-gradient-to-br from-purple-50 to-purple-100">
        <div class="flex justify-between items-start mb-3">
          <h3 class="text-lg font-semibold text-purple-800">หวยรัฐบาล</h3>
          <span class="bg-red-500 text-white text-xs px-2 py-1 rounded">HOT</span>
        </div>
        <p class="text-sm text-gray-600 mb-3">งวดประจำวันที่ 16 มกราคม 2568</p>
        <div class="flex justify-between items-center mb-4">
          <span class="text-xl font-bold text-green-600">₿80</span>
          <span class="text-sm text-gray-500">ราคาใบละ</span>
        </div>
        <button class="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors">
          เลือกแทง
        </button>
      </div>

      <!-- หวยใต้ดิน 3 ตัวบน -->
      <div class="border rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer bg-gradient-to-br from-blue-50 to-blue-100">
        <h3 class="text-lg font-semibold text-blue-800 mb-3">หวยใต้ดิน 3 ตัวบน</h3>
        <p class="text-sm text-gray-600 mb-3">ออกรางวัลทุกวัน เวลา 14:30</p>
        <div class="flex justify-between items-center mb-4">
          <span class="text-xl font-bold text-blue-600">₿1</span>
          <span class="text-sm text-gray-500">ต่อ 1 ฿</span>
        </div>
        <button class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
          เลือกแทง
        </button>
      </div>

      <!-- หวยใต้ดิน 3 ตัวล่าง -->
      <div class="border rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer bg-gradient-to-br from-orange-50 to-orange-100">
        <h3 class="text-lg font-semibold text-orange-800 mb-3">หวยใต้ดิน 3 ตัวล่าง</h3>
        <p class="text-sm text-gray-600 mb-3">ออกรางวัลทุกวัน เวลา 16:30</p>
        <div class="flex justify-between items-center mb-4">
          <span class="text-xl font-bold text-orange-600">₿1</span>
          <span class="text-sm text-gray-500">ต่อ 1 ฿</span>
        </div>
        <button class="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors">
          เลือกแทง
        </button>
      </div>
    </div>

    <!-- Quick Number Input -->
    <div class="mt-8 bg-gray-50 p-6 rounded-lg">
      <h3 class="text-lg font-semibold mb-4">แทงด่วน</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">เลขที่ต้องการแทง</label>
          <input type="text" placeholder="กรอกเลข เช่น 123456" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">จำนวนเงิน</label>
          <input type="number" placeholder="100" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500">
        </div>
      </div>
      <button class="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors">
        ยืนยันการแทง
      </button>
    </div>
  </div>
</template>

<script setup>
// Component logic for lotteries
</script>

<style scoped>
/* Lottery specific styles */
.bg-gradient-to-br {
  background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));
}

input:focus {
  outline: none;
}
</style>
