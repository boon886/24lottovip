<template>
  <div class="bg-white rounded-lg shadow p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold">💰 บัญชีการเงิน</h2>
      <div class="flex space-x-2">
        <button class="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm">
          เติมเงิน
        </button>
        <button class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm">
          ถอนเงิน
        </button>
      </div>
    </div>

    <!-- Balance Overview -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-6 rounded-lg shadow">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-green-100 text-sm">ยอดเงินคงเหลือ</h3>
            <p class="text-3xl font-bold">₿12,250</p>
          </div>
          <div class="text-4xl">💰</div>
        </div>
      </div>

      <div class="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 rounded-lg shadow">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-blue-100 text-sm">ยอดฝากทั้งหมด</h3>
            <p class="text-3xl font-bold">₿50,000</p>
          </div>
          <div class="text-4xl">📈</div>
        </div>
      </div>

      <div class="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-lg shadow">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-purple-100 text-sm">ยอดถอนทั้งหมด</h3>
            <p class="text-3xl font-bold">₿35,500</p>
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
            <label class="block text-sm font-medium text-gray-700 mb-2">จำนวนเงินที่ต้องการเติม</label>
            <input type="number" placeholder="1000" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">ช่องทางการชำระ</label>
            <select class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500">
              <option value="">เลือกช่องทางการชำระ</option>
              <option value="bank">ธนาคาร</option>
              <option value="promptpay">PromptPay</option>
              <option value="truewallet">TrueMoney Wallet</option>
            </select>
          </div>
          <button class="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors">
            ดำเนินการเติมเงิน
          </button>
        </div>
      </div>

      <!-- Withdraw Section -->
      <div class="bg-blue-50 p-6 rounded-lg border border-blue-200">
        <h3 class="text-lg font-semibold text-blue-800 mb-4">💸 ถอนเงิน</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">จำนวนเงินที่ต้องการถอน</label>
            <input type="number" placeholder="500" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">บัญชีธนาคาร</label>
            <select class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">เลือกบัญชีธนาคาร</option>
              <option value="scb">ไทยพาณิชย์ - *****1234</option>
              <option value="kbank">กสิกรไทย - *****5678</option>
            </select>
          </div>
          <button class="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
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
            <label class="block text-sm font-medium text-gray-700 mb-1">ประเภทรายการ</label>
            <select class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500">
              <option value="">ทั้งหมด</option>
              <option value="deposit">เติมเงิน</option>
              <option value="withdraw">ถอนเงิน</option>
              <option value="bet">แทงหวย</option>
              <option value="win">รับรางวัล</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">จากวันที่</label>
            <input type="date" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">ถึงวันที่</label>
            <input type="date" class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500">
          </div>
        </div>
      </div>

      <!-- Transaction Table -->
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">วันที่</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ประเภท</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">รายละเอียด</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">จำนวนเงิน</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ยอดคงเหลือ</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">27/06/2025 14:30</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                  แทงหวย
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">หวยรัฐบาล - 123456</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-red-600">-₿80</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₿12,250</td>
            </tr>
            <tr class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">26/06/2025 18:45</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                  รับรางวัล
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">หวยใต้ดิน 3 ตัวล่าง - 789</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">+₿500</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₿12,330</td>
            </tr>
            <tr class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">25/06/2025 10:15</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                  เติมเงิน
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">ธนาคาร - กสิกรไทย</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">+₿1,000</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₿11,830</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
// Component logic for balance
</script>

<style scoped>
/* Balance specific styles */
input:focus, select:focus {
  outline: none;
}
</style>
