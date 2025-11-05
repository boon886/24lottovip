<template>
  <div class="bg-white rounded-lg shadow p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">📄 รายการแทง</h2>
      <div class="flex space-x-2">
        <button class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm">
          กรองข้อมูล
        </button>
        <button class="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm">
          ส่งออก Excel
        </button>
      </div>
    </div>
    
    <p class="text-gray-600 mb-6">รายการการแทงหวยทั้งหมดของคุณ</p>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-blue-50 p-4 rounded-lg">
        <h3 class="text-sm font-medium text-blue-800">การแทงทั้งหมด</h3>
        <p class="text-2xl font-bold text-blue-600">15</p>
      </div>
      <div class="bg-green-50 p-4 rounded-lg">
        <h3 class="text-sm font-medium text-green-800">ยอดเงินรวม</h3>
        <p class="text-2xl font-bold text-green-600">₿1,200</p>
      </div>
      <div class="bg-yellow-50 p-4 rounded-lg">
        <h3 class="text-sm font-medium text-yellow-800">รอผล</h3>
        <p class="text-2xl font-bold text-yellow-600">8</p>
      </div>
      <div class="bg-purple-50 p-4 rounded-lg">
        <h3 class="text-sm font-medium text-purple-800">ถูกรางวัล</h3>
        <p class="text-2xl font-bold text-purple-600">3</p>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="bg-gray-50 p-4 rounded-lg mb-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">ช่วงวันที่</label>
          <input type="date" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">ถึงวันที่</label>
          <input type="date" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">ประเภทหวย</label>
          <select class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">ทั้งหมด</option>
            <option value="government">หวยรัฐบาล</option>
            <option value="underground_top">หวยใต้ดิน 3 ตัวบน</option>
            <option value="underground_bottom">หวยใต้ดิน 3 ตัวล่าง</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
          <select class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">ทั้งหมด</option>
            <option value="pending">รอผล</option>
            <option value="win">ถูกรางวัล</option>
            <option value="lose">ไม่ถูกรางวัล</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">วันที่</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">เวลา</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ประเภท</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">เลข</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">จำนวนเงิน</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">สถานะ</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">รางวัล</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">27/06/2025</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">14:30</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">หวยรัฐบาล</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-mono font-bold text-blue-600">123456</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₿80</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                รอผล
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
          </tr>
          <tr class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">26/06/2025</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">16:30</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">หวยใต้ดิน 3 ตัวล่าง</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-mono font-bold text-blue-600">789</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₿50</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                ถูกรางวัล
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">+₿500</td>
          </tr>
          <tr class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">25/06/2025</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">14:30</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">หวยใต้ดิน 3 ตัวบน</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-mono font-bold text-blue-600">456</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₿30</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                ไม่ถูก
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">-</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="flex items-center justify-between mt-6">
      <div class="text-sm text-gray-700">
        แสดง <span class="font-medium">1</span> ถึง <span class="font-medium">10</span> จาก <span class="font-medium">97</span> รายการ
      </div>
      <div class="flex space-x-2">
        <button class="px-3 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">
          ก่อนหน้า
        </button>
        <button class="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg">1</button>
        <button class="px-3 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">2</button>
        <button class="px-3 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">3</button>
        <button class="px-3 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">
          ถัดไป
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
// Component logic for summary bet
</script>

<style scoped>
/* Summary bet specific styles */
input:focus, select:focus {
  outline: none;
}

.font-mono {
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}
</style>
