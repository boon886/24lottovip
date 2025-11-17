<template>
  <div class="h-full bg-gray-100 overflow-auto font-prompt">
    <!-- Loading State -->
    <div v-if="isLoading" class="flex items-center justify-center h-64">
      <div class="text-center">
        <div
          class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"
        ></div>
        <p class="text-gray-600">กำลังโหลดข้อมูลหวย...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="flex items-center justify-center h-64">
      <div class="text-center">
        <p class="text-red-600 mb-4">{{ error }}</p>
        <button
          @click="fetchLottoData"
          class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          ลองใหม่
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <template v-else>
      <!-- Main Container -->
      <div class="container mx-auto p-0">
        <div class="card">
          <!-- Header with Lottery Info and Timer -->
          <div
            class="card-header p-3 rounded-t-lg"
            :style="{
              background: `linear-gradient(135deg, ${primaryColor} 0%, ${darkColor} 100%)`,
            }"
          >
            <div class="flex items-center justify-between">
              <div class="card-title flex items-center">
                <img
                  v-if="lottoData?.img"
                  :src="`/images/lottos/${lottoData.img}`"
                  :alt="lottoNameDisplay"
                  class="h-10 mr-2"
                />
                <span class="text-white text-xl font-bold">{{
                  lottoNameDisplay
                }}</span>
                <span class="text-white ml-4">{{ formatDateDisplay }}</span>
              </div>

              <div class="text-right">
                <div
                  class="bg-yellow-400 text-gray-900 font-bold px-4 py-2 rounded-lg shadow-md"
                >
                  {{ remainingTime }}
                </div>
              </div>
            </div>
          </div>

          <!-- Main Content Body -->
          <div class="card-body p-4">
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <!-- Left Panel - Betting Area -->
              <div class="lg:col-span-2">
                <!-- Only show if market is open -->
                <div v-if="isMarketOpen">
                  <!-- Pay Rates Selection -->
                  <div class="mb-4">
                    <div class="bg-white border rounded-lg p-4 shadow-sm">
                      <div class="flex items-center justify-between mb-3">
                        <label class="text-sm font-medium text-gray-700">
                          เลือกอัตราการจ่าย
                        </label>
                        <div
                          v-if="isLoadingPayRates"
                          class="text-xs text-gray-500"
                        >
                          กำลังโหลด...
                        </div>
                      </div>

                      <select
                        v-model="selectedPayRateId"
                        @change="handlePayRateChange"
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        :disabled="isLoadingPayRates || payRates.length === 0"
                      >
                        <option :value="null" disabled>
                          {{
                            payRates.length === 0
                              ? "ไม่มีเรทจ่าย"
                              : "เลือกเรทจ่าย"
                          }}
                        </option>
                        <option
                          v-for="payRate in payRates"
                          :key="payRate._id"
                          :value="payRate._id"
                        >
                          {{ payRate.name }}
                          {{
                            payRate.name &&
                            (payRate.name.includes("บาทละ 95") ||
                              /(^|\s)95(\s|$)/.test(payRate.name))
                              ? " (ค่าเริ่มต้น)"
                              : ""
                          }}
                        </option>
                      </select>
                    </div>
                  </div>

                  <!-- Preview Mode Overlay -->
                  <div v-if="showPreview" class="mb-6">
                    <!-- Preview Header -->
                    <div
                      class="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-t-lg border-b-2 border-blue-200 mb-4"
                    >
                      <div class="text-center">
                        <h3 class="text-2xl font-bold text-gray-800 mb-2">
                          กรุณายืนยันรายการ
                        </h3>
                        <div
                          class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm"
                        >
                          <div>
                            <span class="font-bold text-gray-700">หวย:</span>
                            <span class="ml-2 text-gray-600">{{
                              lottoData?.lottoName
                            }}</span>
                          </div>
                          <div>
                            <span class="font-bold text-gray-700"
                              >อัตราจ่าย:</span
                            >
                            <span class="ml-2 text-gray-600">{{
                              selectedPayRate?.name || "ไม่ระบุ"
                            }}</span>
                          </div>
                          <div>
                            <span class="font-bold text-gray-700">วันที่:</span>
                            <span class="ml-2 text-gray-600">{{
                              formatDateDisplay
                            }}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Preview Table -->
                    <div
                      class="bg-white border-2 border-blue-200 rounded-lg shadow-lg p-4"
                    >
                      <div class="w-full">
                        <table class="w-full border border-gray-300">
                          <thead class="bg-gray-100">
                            <tr>
                              <th
                                class="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700"
                              >
                                ประเภท @ หมายเลข
                              </th>
                              <th
                                class="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700"
                              >
                                ยอดเดิมพัน
                              </th>
                              <th
                                class="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700"
                              >
                                เรทจ่าย
                              </th>
                              <th
                                class="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700"
                              >
                                ส่วนลด (%)
                              </th>
                              <th
                                class="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700"
                              >
                                ส่วนลด (บาท)
                              </th>
                              <th
                                class="border border-gray-300 px-3 py-2 text-center font-bold text-gray-700"
                                style="width: 60px"
                              >
                                #
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <!-- Quick Betting Bills -->
                            <template v-if="currentBills.length > 0">
                              <template
                                v-for="(bill, billIndex) in currentBills"
                                :key="`quick-bill-${billIndex}`"
                              >
                                <template
                                  v-for="(number, numberIndex) in bill.numbers"
                                  :key="`quick-number-${billIndex}-${numberIndex}`"
                                >
                                  <!-- 2 ตัวบน -->
                                  <tr
                                    v-if="bill.topAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >2 ตัวบน</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.topAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("2digit") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getDiscountPercentDisplay("2digit") }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "2digit",
                                          bill.topAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                </template>
                              </template>
                              <template
                                v-for="(bill, billIndex) in currentBills"
                                :key="`quick-bill-bottom-${billIndex}`"
                              >
                                <template
                                  v-for="(number, numberIndex) in bill.numbers"
                                  :key="`quick-number-bottom-${billIndex}-${numberIndex}`"
                                >
                                  <!-- 2 ตัวล่าง -->
                                  <tr
                                    v-if="bill.bottomAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >2 ตัวล่าง</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.bottomAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("2digit") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getDiscountPercentDisplay("2digit") }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "2digit",
                                          bill.bottomAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                </template>
                              </template>
                              <template
                                v-for="(bill, billIndex) in currentBills"
                                :key="`quick-bill-3digit-${billIndex}`"
                              >
                                <template
                                  v-for="(number, numberIndex) in bill.numbers"
                                  :key="`quick-number-3digit-${billIndex}-${numberIndex}`"
                                >
                                  <!-- 3 ตัวบน -->
                                  <tr
                                    v-if="bill.straightAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >3 ตัวบน</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.straightAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("3digit") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getDiscountPercentDisplay("3digit") }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "3digit",
                                          bill.straightAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                  <!-- 3 ตัวโต๊ด -->
                                  <tr
                                    v-if="bill.todAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >3 ตัวโต๊ด</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.todAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("3digit") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getDiscountPercentDisplay("3digit") }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "3digit",
                                          bill.todAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                </template>
                              </template>
                              <template
                                v-for="(bill, billIndex) in currentBills"
                                :key="`quick-bill-running-${billIndex}`"
                              >
                                <template
                                  v-for="(number, numberIndex) in bill.numbers"
                                  :key="`quick-number-running-${billIndex}-${numberIndex}`"
                                >
                                  <!-- เลขวิ่ง -->
                                  <tr
                                    v-if="bill.runAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >เลขวิ่ง</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.runAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("running") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountPercentDisplay("running")
                                      }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "running",
                                          bill.runAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                </template>
                              </template>
                            </template>

                            <!-- 2ตัว/3ตัว Bills -->
                            <template v-if="table23Numbers.length > 0">
                              <template
                                v-for="(row, rowIndex) in table23Numbers"
                                :key="`table23-row-${rowIndex}`"
                              >
                                <!-- 2 ตัวบน -->
                                <tr
                                  v-if="row.topAmount > 0"
                                  class="border-b border-gray-200 hover:bg-gray-50"
                                >
                                  <td class="border border-gray-300 px-3 py-2">
                                    <span class="text-red-600 font-bold"
                                      >2 ตัวบน</span
                                    >
                                    <span class="text-gray-500 mx-2">@</span>
                                    <span class="text-blue-600 font-bold">{{
                                      row.number
                                    }}</span>
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{ row.topAmount }}
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{ getPayRate("2digit") }}
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{ getDiscountPercentDisplay("2digit") }}%
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{
                                      getDiscountAmount("2digit", row.topAmount)
                                    }}
                                  </td>
                                  <td
                                    class="border border-gray-300 px-2 py-2 text-center"
                                  >
                                    <button
                                      class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                    >
                                      🗑️
                                    </button>
                                  </td>
                                </tr>
                              </template>
                              <template
                                v-for="(row, rowIndex) in table23Numbers"
                                :key="`table23-row-bottom-${rowIndex}`"
                              >
                                <!-- 2 ตัวล่าง -->
                                <tr
                                  v-if="row.bottomAmount > 0"
                                  class="border-b border-gray-200 hover:bg-gray-50"
                                >
                                  <td class="border border-gray-300 px-3 py-2">
                                    <span class="text-red-600 font-bold"
                                      >2 ตัวล่าง</span
                                    >
                                    <span class="text-gray-500 mx-2">@</span>
                                    <span class="text-blue-600 font-bold">{{
                                      row.number
                                    }}</span>
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{ row.bottomAmount }}
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{ getPayRate("2digit") }}
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{ getDiscountPercentDisplay("2digit") }}%
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{
                                      getDiscountAmount(
                                        "2digit",
                                        row.bottomAmount
                                      )
                                    }}
                                  </td>
                                  <td
                                    class="border border-gray-300 px-2 py-2 text-center"
                                  >
                                    <button
                                      class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                    >
                                      🗑️
                                    </button>
                                  </td>
                                </tr>
                              </template>
                              <template
                                v-for="(row, rowIndex) in table23Numbers"
                                :key="`table23-row-tos-${rowIndex}`"
                              >
                                <!-- 3 ตัวโต๊ด -->
                                <tr
                                  v-if="row.tosAmount > 0"
                                  class="border-b border-gray-200 hover:bg-gray-50"
                                >
                                  <td class="border border-gray-300 px-3 py-2">
                                    <span class="text-red-600 font-bold"
                                      >3 ตัวโต๊ด</span
                                    >
                                    <span class="text-gray-500 mx-2">@</span>
                                    <span class="text-blue-600 font-bold">{{
                                      row.number
                                    }}</span>
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{ row.tosAmount }}
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{ getPayRate("3digit") }}
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{ getDiscountPercentDisplay("3digit") }}%
                                  </td>
                                  <td
                                    class="border border-gray-300 px-3 py-2 text-center"
                                  >
                                    {{
                                      getDiscountAmount("3digit", row.tosAmount)
                                    }}
                                  </td>
                                  <td
                                    class="border border-gray-300 px-2 py-2 text-center"
                                  >
                                    <button
                                      class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                    >
                                      🗑️
                                    </button>
                                  </td>
                                </tr>
                              </template>
                            </template>

                            <!-- วางโพย Bills -->
                            <template v-if="poyBills.length > 0">
                              <template
                                v-for="(bill, billIndex) in poyBills"
                                :key="`poy-bill-${billIndex}`"
                              >
                                <template
                                  v-for="(number, numberIndex) in bill.numbers"
                                  :key="`poy-number-${billIndex}-${numberIndex}`"
                                >
                                  <!-- 2 ตัวบน -->
                                  <tr
                                    v-if="bill.topAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >2 ตัวบน</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.topAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("2digit") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getDiscountPercentDisplay("2digit") }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "2digit",
                                          bill.topAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                </template>
                              </template>
                              <template
                                v-for="(bill, billIndex) in poyBills"
                                :key="`poy-bill-bottom-${billIndex}`"
                              >
                                <template
                                  v-for="(number, numberIndex) in bill.numbers"
                                  :key="`poy-number-bottom-${billIndex}-${numberIndex}`"
                                >
                                  <!-- 2 ตัวล่าง -->
                                  <tr
                                    v-if="bill.bottomAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >2 ตัวล่าง</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.bottomAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("2digit") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getDiscountPercentDisplay("2digit") }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "2digit",
                                          bill.bottomAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                </template>
                              </template>
                              <template
                                v-for="(bill, billIndex) in poyBills"
                                :key="`poy-bill-3digit-${billIndex}`"
                              >
                                <template
                                  v-for="(number, numberIndex) in bill.numbers"
                                  :key="`poy-number-3digit-${billIndex}-${numberIndex}`"
                                >
                                  <!-- 3 ตัวบน -->
                                  <tr
                                    v-if="bill.straightAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >3 ตัวบน</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.straightAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("3digit") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getDiscountPercentDisplay("3digit") }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "3digit",
                                          bill.straightAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                  <!-- 3 ตัวโต๊ด -->
                                  <tr
                                    v-if="bill.todAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >3 ตัวโต๊ด</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.todAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("3digit") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getDiscountPercentDisplay("3digit") }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "3digit",
                                          bill.todAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                </template>
                              </template>
                              <template
                                v-for="(bill, billIndex) in poyBills"
                                :key="`poy-bill-running-${billIndex}`"
                              >
                                <template
                                  v-for="(number, numberIndex) in bill.numbers"
                                  :key="`poy-number-running-${billIndex}-${numberIndex}`"
                                >
                                  <!-- เลขวิ่ง -->
                                  <tr
                                    v-if="bill.runAmount > 0"
                                    class="border-b border-gray-200 hover:bg-gray-50"
                                  >
                                    <td
                                      class="border border-gray-300 px-3 py-2"
                                    >
                                      <span class="text-red-600 font-bold"
                                        >เลขวิ่ง</span
                                      >
                                      <span class="text-gray-500 mx-2">@</span>
                                      <span class="text-blue-600 font-bold">{{
                                        number
                                      }}</span>
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ bill.runAmount }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{ getPayRate("running") }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountPercentDisplay("running")
                                      }}%
                                    </td>
                                    <td
                                      class="border border-gray-300 px-3 py-2 text-center"
                                    >
                                      {{
                                        getDiscountAmount(
                                          "running",
                                          bill.runAmount
                                        )
                                      }}
                                    </td>
                                    <td
                                      class="border border-gray-300 px-2 py-2 text-center"
                                    >
                                      <button
                                        class="text-red-500 hover:text-red-700 text-sm p-1 rounded hover:bg-red-50"
                                      >
                                        🗑️
                                      </button>
                                    </td>
                                  </tr>
                                </template>
                              </template>
                            </template>
                          </tbody>
                        </table>
                      </div>

                      <!-- Total Summary -->
                      <div
                        class="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border-2 border-blue-200"
                      >
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <!-- Left Column -->
                          <div class="text-center">
                            <div class="text-lg font-bold text-gray-700 mb-2">
                              ยอดเดิมพัน
                            </div>
                            <div
                              class="text-2xl font-bold"
                              :style="{ color: primaryColor }"
                            >
                              {{ totalPreviewAmount.toLocaleString() }} บาท
                            </div>
                          </div>

                          <!-- Right Column -->
                          <div class="text-center">
                            <div class="text-lg font-bold text-gray-700 mb-2">
                              ส่วนลด
                            </div>
                            <div class="text-2xl font-bold text-red-600">
                              {{ totalPreviewDiscount.toFixed(2) }} บาท
                            </div>
                          </div>
                        </div>

                        <!-- Net Amount (Full Width) -->
                        <div
                          class="mt-4 pt-4 border-t border-blue-200 text-center"
                        >
                          <div class="text-lg font-bold text-gray-700 mb-1">
                            ยอดสุทธิ
                          </div>
                          <div class="text-3xl font-bold text-green-600">
                            {{
                              (
                                totalPreviewAmount - totalPreviewDiscount
                              ).toFixed(2)
                            }}
                            บาท
                          </div>
                          <div class="text-sm text-gray-500 mt-1">
                            รวม {{ totalPreviewBills }} รายการ
                          </div>
                        </div>
                      </div>

                      <!-- Note Section -->
                      <div v-if="previewNote" class="mt-4">
                        <div
                          class="bg-yellow-50 border border-yellow-200 rounded p-3"
                        >
                          <div class="text-sm text-gray-600 mb-1">
                            หมายเหตุ:
                          </div>
                          <div class="font-medium text-gray-800 text-sm">
                            {{ previewNote }}
                          </div>
                        </div>
                      </div>

                      <!-- Lottery Information -->
                      <div class="mt-4">
                        <div
                          class="bg-blue-50 border border-blue-200 rounded p-3"
                        >
                          <div
                            class="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm"
                          >
                            <div>
                              <span class="font-medium text-gray-700"
                                >หวย:</span
                              >
                              <span class="ml-1 text-gray-800">{{
                                lottoData?.lottoName || "ไม่ระบุ"
                              }}</span>
                            </div>
                            <div>
                              <span class="font-medium text-gray-700"
                                >วันที่:</span
                              >
                              <span class="ml-1 text-gray-800">{{
                                formatDateDisplay
                              }}</span>
                            </div>
                            <div>
                              <span class="font-medium text-gray-700"
                                >เรท:</span
                              >
                              <span class="ml-1 text-gray-800">{{
                                selectedPayRate?.name || "ไม่ระบุ"
                              }}</span>
                            </div>
                            <div>
                              <span class="font-medium text-gray-700"
                                >สถานะ:</span
                              >
                              <span class="ml-1 text-gray-800">{{
                                lottoData?.status === "open" ? "เปิด" : "ปิด"
                              }}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- Action Buttons -->
                      <div class="flex justify-center space-x-4 mt-6">
                        <button
                          @click="goBackToEdit"
                          class="btn bg-gray-500 text-white px-6 py-2 rounded font-bold hover:bg-gray-600 transition-colors"
                        >
                          ← ย้อนกลับแก้ไข
                        </button>
                        <button
                          @click="confirmSubmitBets"
                          :disabled="isSubmitting"
                          class="btn text-white px-6 py-2 rounded font-bold disabled:opacity-50 transition-colors"
                          :style="{ backgroundColor: primaryColor }"
                        >
                          {{
                            isSubmitting ? "กำลังบันทึก..." : "✅ ยืนยันการแทง"
                          }}
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Main Tab Navigation (ซ่อนเมื่อแสดง preview) -->
                  <div
                    v-show="!showPreview"
                    class="p-3 mb-4 rounded"
                    :style="{ backgroundColor: lightColor }"
                  >
                    <div class="btn-group flex space-x-2">
                      <label
                        v-for="tab in mainTabs"
                        :key="tab.id"
                        :class="{
                          'text-white': selectedMainTab === tab.id,
                          'bg-white': selectedMainTab !== tab.id,
                        }"
                        :style="{
                          backgroundColor:
                            selectedMainTab === tab.id ? primaryColor : 'white',
                          color:
                            selectedMainTab === tab.id ? 'white' : primaryColor,
                          borderColor: primaryColor,
                        }"
                        class="btn flex-1 px-4 py-2 rounded font-bold text-center cursor-pointer border transition-colors"
                      >
                        <input
                          v-model="selectedMainTab"
                          type="radio"
                          :value="tab.id"
                          class="hidden"
                        />
                        {{ tab.label }}
                      </label>
                    </div>
                  </div>

                  <!-- Debug Information (เฉพาะเมื่อ development) -->
                  <div
                    v-if="showDebugInfo"
                    v-show="!showPreview"
                    class="bg-yellow-100 border border-yellow-400 rounded p-3 mb-4 text-sm"
                  >
                    <h4 class="font-bold text-yellow-800 mb-2">
                      🔧 Debug Info:
                    </h4>
                    <div class="space-y-1 text-yellow-700">
                      <div>
                        <strong>Period ID:</strong> {{ props.periodId }}
                      </div>
                      <div>
                        <strong>API Endpoint:</strong>
                        <code>/api/lottery/periods/{{ props.periodId }}</code>
                      </div>
                      <div>
                        <strong>Lotto Status:</strong>
                        {{ lottoData?.status }} (Type:
                        {{ typeof lottoData?.status }})
                      </div>
                      <div>
                        <strong>Close At:</strong> {{ closeAtTimestamp }} ({{
                          formatCloseAtForDebug
                        }})
                      </div>
                      <div>
                        <strong>Current Time:</strong> {{ currentTime }}
                      </div>
                      <div>
                        <strong>Time Diff:</strong> {{ timeDifference }} seconds
                      </div>
                      <div>
                        <strong>Is Market Open:</strong> {{ isMarketOpen }}
                      </div>
                      <div>
                        <strong>Remaining Time:</strong> {{ remainingTime }}
                      </div>
                      <div><strong>Loading:</strong> {{ isLoading }}</div>
                      <div><strong>Error:</strong> {{ error || "ไม่มี" }}</div>
                      <div>
                        <strong>Lotto Group:</strong>
                        {{ lottoData?.lottoGroup || "ไม่มี" }}
                      </div>
                      <div>
                        <strong>Current Group:</strong>
                        {{ currentLottoGroup?.name || "ไม่พบ" }}
                        ({{ currentLottoGroup?.code || "N/A" }})
                      </div>
                      <div>
                        <strong>Primary Color:</strong>
                        <span :style="{ color: primaryColor }">{{
                          primaryColor
                        }}</span>
                      </div>
                      <div>
                        <strong>Light Color:</strong>
                        <span
                          :style="{
                            backgroundColor: lightColor,
                            padding: '2px 8px',
                          }"
                          >{{ lightColor }}</span
                        >
                      </div>
                    </div>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <button
                        @click="toggleDebug"
                        class="bg-yellow-600 text-white px-2 py-1 rounded text-xs hover:bg-yellow-700"
                      >
                        ซ่อน Debug
                      </button>
                      <button
                        @click="fetchLottoData"
                        class="bg-blue-600 text-white px-2 py-1 rounded text-xs hover:bg-blue-700"
                        :disabled="isLoading"
                      >
                        {{ isLoading ? "กำลังโหลด..." : "รีเฟรช API" }}
                      </button>
                      <button
                        @click="viewLogs"
                        class="bg-green-600 text-white px-2 py-1 rounded text-xs hover:bg-green-700"
                      >
                        📋 ดู Logs ({{ getLogsFromStorage().length }})
                      </button>
                      <button
                        @click="exportLogs"
                        class="bg-purple-600 text-white px-2 py-1 rounded text-xs hover:bg-purple-700"
                      >
                        💾 Export Logs
                      </button>
                      <button
                        @click="clearAllLogs"
                        class="bg-red-600 text-white px-2 py-1 rounded text-xs hover:bg-red-700"
                      >
                        🗑️ ล้าง Logs
                      </button>
                    </div>
                  </div>

                  <!-- Tab Content -->

                  <!-- แทงเร็ว Tab -->
                  <div
                    v-show="selectedMainTab === 'quick' && !showPreview"
                    class="tab-content"
                  >
                    <!-- Sub Tab Navigation for Quick Betting -->
                    <div
                      class="p-3 mb-4 rounded"
                      :style="{ backgroundColor: lightColor }"
                    >
                      <div class="flex items-center justify-between mb-4">
                        <div class="flex items-center space-x-3">
                          <img
                            v-if="lottoData?.img"
                            :src="`/images/lottos/${lottoData.img}`"
                            class="h-10"
                          />
                          <span class="text-xl font-bold">{{
                            lottoData?.lottoName
                          }}</span>
                          <span class="text-xl font-bold">{{
                            formatDateDisplay
                          }}</span>
                        </div>
                        <div class="text-right text-lg font-bold">
                          {{ remainingTime }}
                        </div>
                      </div>

                      <!-- Betting Type Selection -->
                      <div class="grid grid-cols-3 lg:grid-cols-7 gap-2">
                        <label
                          v-for="type in quickBetTypes"
                          :key="type.id"
                          :class="{
                            'text-white': selectedQuickBetType === type.id,
                            'bg-white': selectedQuickBetType !== type.id,
                          }"
                          :style="{
                            backgroundColor:
                              selectedQuickBetType === type.id
                                ? primaryColor
                                : 'white',
                            color:
                              selectedQuickBetType === type.id
                                ? 'white'
                                : primaryColor,
                            borderColor: primaryColor,
                          }"
                          class="btn px-3 py-2 rounded font-bold text-center cursor-pointer border transition-colors"
                        >
                          <input
                            v-model="selectedQuickBetType"
                            type="radio"
                            :value="type.id"
                            class="hidden"
                          />
                          {{ type.label }}
                        </label>
                      </div>
                    </div>

                    <!-- Betting Input Area -->
                    <div class="betting-area">
                      <!-- 2 ตัว Betting -->
                      <div
                        v-show="selectedQuickBetType === '2tua'"
                        class="betting-section"
                      >
                        <!-- Quick Action Buttons -->
                        <div class="flex space-x-2 mb-3">
                          <button
                            @click="addDoubleNumbers"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + เลขเบิ้ล
                          </button>
                          <button
                            @click="addBrotherNumbers"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + เลขพี่น้อง
                          </button>
                          <button
                            @click="addSetNumbers"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + ปักหลัก
                          </button>
                        </div>

                        <!-- Selected Numbers Display -->
                        <div class="selected-numbers mb-4">
                          <div
                            class="grid grid-cols-10 gap-1"
                            id="selected-numbers-area"
                          >
                            <button
                              v-for="(number, index) in selectedNumbers"
                              :key="index"
                              @click="toggleNumber(index)"
                              :class="{
                                'text-white': number.selected,
                                'bg-gray-300 text-gray-600': !number.selected,
                              }"
                              :style="{
                                backgroundColor: number.selected
                                  ? primaryColor
                                  : '#D1D5DB',
                              }"
                              class="btn btn-sm px-2 py-1 rounded text-center transition-colors"
                            >
                              {{ number.value }}
                            </button>
                          </div>
                        </div>

                        <!-- Number Input -->
                        <div class="grid grid-cols-12 gap-2 mb-3">
                          <div class="col-span-4">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่เลข</label
                            >
                            <input
                              v-model="manualNumber"
                              @keydown="handleNumberInput"
                              @paste="handlePaste"
                              @input="validateNumberInput"
                              type="text"
                              maxlength="2"
                              :class="[
                                'w-full px-2 py-1 border rounded transition-colors',
                                manualNumber && !/^\d*$/.test(manualNumber)
                                  ? 'border-red-500 bg-red-50'
                                  : 'border-gray-300',
                              ]"
                              placeholder="ป้อนเลข 2 ตัว"
                            />
                          </div>
                          <div class="col-span-2">
                            <button
                              @click="flipNumbers"
                              class="btn text-white px-3 py-2 rounded font-bold mt-6"
                              :style="{ backgroundColor: primaryColor }"
                            >
                              🔄 เลขกลับ
                            </button>
                          </div>
                          <div class="col-span-6">
                            <!-- Price Input Row -->
                            <div class="grid grid-cols-3 gap-2">
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >ใส่ราคา บน</label
                                >
                                <input
                                  v-model="topAmount"
                                  @keyup.enter="focusBottomAmount"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded"
                                  placeholder="จำนวน"
                                />
                              </div>
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >ล่าง</label
                                >
                                <input
                                  v-model="bottomAmount"
                                  @keyup.enter="addToBill"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded"
                                  placeholder="จำนวน"
                                />
                              </div>
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >&nbsp;</label
                                >
                                <button
                                  @click="addToBill"
                                  class="w-full btn text-white px-3 py-1 rounded font-bold"
                                  :style="{ backgroundColor: primaryColor }"
                                >
                                  + เพิ่มบิล
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- 3 ตัว Betting -->
                      <div
                        v-show="selectedQuickBetType === '3tua'"
                        class="betting-section"
                      >
                        <!-- Quick Action Buttons for 3 Numbers -->
                        <div class="flex space-x-2 mb-3">
                          <button
                            @click="add3DoubleNumbers"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + เลขตอง
                          </button>
                          <button
                            @click="add3DoubleFront"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + เบิ้ลหน้า
                          </button>
                          <button
                            @click="add3DoubleMiddle"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + ชุดหาม
                          </button>
                          <button
                            @click="add3DoubleBack"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + เบิ้ลหลัง
                          </button>
                        </div>

                        <!-- Selected 3 Numbers Display -->
                        <div class="selected-numbers mb-4">
                          <div class="grid grid-cols-10 gap-1">
                            <button
                              v-for="(number, index) in selected3Numbers"
                              :key="index"
                              @click="toggle3Number(index)"
                              :class="{
                                'text-white': number.selected,
                                'bg-gray-300 text-gray-600': !number.selected,
                              }"
                              :style="{
                                backgroundColor: number.selected
                                  ? primaryColor
                                  : '#D1D5DB',
                              }"
                              class="btn btn-sm px-2 py-1 rounded text-center transition-colors"
                            >
                              {{ number.value }}
                            </button>
                          </div>
                        </div>

                        <!-- 3 Number Input -->
                        <div class="grid grid-cols-12 gap-2 mb-3">
                          <div class="col-span-4">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่เลข</label
                            >
                            <input
                              v-model="manual3Number"
                              @keyup="handle3NumberInput"
                              @paste="handle3Paste"
                              type="text"
                              maxlength="3"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="ป้อนเลข 3 ตัว"
                            />
                          </div>
                          <div class="col-span-2">
                            <button
                              @click="flip3Numbers"
                              class="btn text-white px-3 py-2 rounded font-bold mt-6"
                              :style="{ backgroundColor: primaryColor }"
                            >
                              🔄 เลขกลับ
                            </button>
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่ราคา ตรง</label
                            >
                            <input
                              v-model="straight3Amount"
                              @keyup.enter="focusTod3Amount"
                              type="number"
                              min="0"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="จำนวน"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >โต้ด</label
                            >
                            <input
                              v-model="tod3Amount"
                              @keyup.enter="add3ToBill"
                              type="number"
                              min="0"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="จำนวน"
                            />
                          </div>
                        </div>

                        <!-- Add 3 to Bill Button -->
                        <div class="text-center mb-4">
                          <button
                            @click="add3ToBill"
                            class="btn text-white px-6 py-2 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + เพิ่มบิล
                          </button>
                        </div>
                      </div>

                      <!-- 6 กลับ Betting -->
                      <div
                        v-show="selectedQuickBetType === '6flip'"
                        class="betting-section"
                      >
                        <!-- Selected 6 Flip Numbers Display -->
                        <div class="selected-numbers mb-4">
                          <div class="grid grid-cols-10 gap-1">
                            <button
                              v-for="(number, index) in selected6FlipNumbers"
                              :key="index"
                              @click="toggle6FlipNumber(index)"
                              :class="{
                                'text-white': number.selected,
                                'bg-gray-300 text-gray-600': !number.selected,
                              }"
                              :style="{
                                backgroundColor: number.selected
                                  ? primaryColor
                                  : '#D1D5DB',
                              }"
                              class="btn btn-sm px-2 py-1 rounded text-center transition-colors"
                            >
                              {{ number.value }}
                            </button>
                          </div>
                        </div>

                        <!-- 6 Flip Input -->
                        <div class="grid grid-cols-12 gap-2 mb-3">
                          <div class="col-span-4">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่เลข</label
                            >
                            <input
                              v-model="manual6FlipNumber"
                              @keyup="handle6FlipNumberInput"
                              @paste="handle6FlipPaste"
                              type="text"
                              maxlength="3"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="ป้อนเลข 3 ตัว"
                            />
                          </div>
                          <div class="col-span-8">
                            <!-- Price Input Row -->
                            <div class="grid grid-cols-2 gap-2">
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >ใส่ราคา บน</label
                                >
                                <input
                                  v-model="flip6Amount"
                                  @keyup.enter="add6FlipToBill"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded"
                                  placeholder="จำนวน"
                                />
                              </div>
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >&nbsp;</label
                                >
                                <button
                                  @click="add6FlipToBill"
                                  class="w-full btn text-white px-3 py-1 rounded font-bold"
                                  :style="{ backgroundColor: primaryColor }"
                                >
                                  + เพิ่มบิล
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- รูด-19 ประตู Betting -->
                      <div
                        v-show="selectedQuickBetType === '19door'"
                        class="betting-section"
                      >
                        <!-- Betting Type Selection -->
                        <div class="mb-4">
                          <div class="flex space-x-4">
                            <label class="flex items-center">
                              <input
                                v-model="door19Type"
                                type="radio"
                                value="frontrun"
                                class="mr-2"
                              />
                              <span class="font-bold">รูดหน้า</span>
                            </label>
                            <label class="flex items-center">
                              <input
                                v-model="door19Type"
                                type="radio"
                                value="backrun"
                                class="mr-2"
                              />
                              <span class="font-bold">รูดหลัง</span>
                            </label>
                            <label class="flex items-center">
                              <input
                                v-model="door19Type"
                                type="radio"
                                value="door19"
                                class="mr-2"
                              />
                              <span class="font-bold">19 ประตู</span>
                            </label>
                          </div>
                        </div>

                        <!-- Selected 19 Door Numbers Display -->
                        <div class="selected-numbers mb-4">
                          <div class="grid grid-cols-10 gap-1">
                            <button
                              v-for="(number, index) in selected19DoorNumbers"
                              :key="index"
                              @click="toggle19DoorNumber(index)"
                              :class="{
                                'text-white': number.selected,
                                'bg-gray-300 text-gray-600': !number.selected,
                              }"
                              :style="{
                                backgroundColor: number.selected
                                  ? primaryColor
                                  : '#D1D5DB',
                              }"
                              class="btn btn-sm px-1 py-1 rounded text-center transition-colors text-xs"
                            >
                              {{ number.value }}
                            </button>
                          </div>
                        </div>

                        <!-- 19 Door Input -->
                        <div class="grid grid-cols-12 gap-2 mb-3">
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่เลข</label
                            >
                            <input
                              v-model="manual19DoorNumber"
                              @keyup="handle19DoorNumberInput"
                              @paste="handle19DoorPaste"
                              type="text"
                              maxlength="1"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="ป้อนเลข"
                            />
                          </div>
                          <div class="col-span-9">
                            <!-- Price Input Row -->
                            <div class="grid grid-cols-3 gap-2">
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >ใส่ราคา บน</label
                                >
                                <input
                                  v-model="door19TopAmount"
                                  @keyup.enter="focusDoor19BottomAmount"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded"
                                  placeholder="จำนวน"
                                />
                              </div>
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >ล่าง</label
                                >
                                <input
                                  v-model="door19BottomAmount"
                                  @keyup.enter="add19DoorToBill"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded"
                                  placeholder="จำนวน"
                                />
                              </div>
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >&nbsp;</label
                                >
                                <button
                                  @click="add19DoorToBill"
                                  class="w-full btn text-white px-3 py-1 rounded font-bold"
                                  :style="{ backgroundColor: primaryColor }"
                                >
                                  + เพิ่มบิล
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- 3 ล่าง Betting -->
                      <div
                        v-show="selectedQuickBetType === '3down'"
                        class="betting-section"
                      >
                        <!-- Quick Action Buttons -->
                        <div class="flex space-x-2 mb-3">
                          <button
                            @click="add3DownDoubleNumbers"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + เลขตอง
                          </button>
                          <button
                            @click="add3DownDoubleFront"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + เบิ้ลหน้า
                          </button>
                          <button
                            @click="add3DownDoubleMiddle"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + ชุดหาม
                          </button>
                          <button
                            @click="add3DownDoubleBack"
                            class="btn btn-sm text-white px-3 py-1 rounded font-bold"
                            :style="{ backgroundColor: primaryColor }"
                          >
                            + เบิ้ลหลัง
                          </button>
                        </div>

                        <!-- Selected 3 Down Numbers Display -->
                        <div class="selected-numbers mb-4">
                          <div class="grid grid-cols-10 gap-1">
                            <button
                              v-for="(number, index) in selected3DownNumbers"
                              :key="index"
                              @click="toggle3DownNumber(index)"
                              :class="{
                                'text-white': number.selected,
                                'bg-gray-300 text-gray-600': !number.selected,
                              }"
                              :style="{
                                backgroundColor: number.selected
                                  ? primaryColor
                                  : '#D1D5DB',
                              }"
                              class="btn btn-sm px-2 py-1 rounded text-center transition-colors"
                            >
                              {{ number.value }}
                            </button>
                          </div>
                        </div>

                        <!-- 3 Down Input -->
                        <div class="grid grid-cols-12 gap-2 mb-3">
                          <div class="col-span-4">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่เลข</label
                            >
                            <input
                              v-model="manual3DownNumber"
                              @keyup="handle3DownNumberInput"
                              @paste="handle3DownPaste"
                              type="text"
                              maxlength="3"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="ป้อนเลข 3 ตัว"
                            />
                          </div>
                          <div class="col-span-2">
                            <button
                              @click="flip3DownNumbers"
                              class="btn text-white px-3 py-2 rounded font-bold mt-6"
                              :style="{ backgroundColor: primaryColor }"
                            >
                              🔄 เลขกลับ
                            </button>
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่ราคา ล่าง</label
                            >
                            <input
                              v-model="down3Amount"
                              @keyup.enter="add3DownToBill"
                              type="number"
                              min="0"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="จำนวน"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >&nbsp;</label
                            >
                            <button
                              @click="add3DownToBill"
                              class="w-full btn text-white px-3 py-1 rounded font-bold"
                              :style="{ backgroundColor: primaryColor }"
                            >
                              + เพิ่มบิล
                            </button>
                          </div>
                        </div>
                      </div>

                      <!-- วางโพย Betting ในส่วน Quick Tab -->
                      <div
                        v-show="selectedQuickBetType === 'running'"
                        class="betting-section"
                      >
                        <!-- Selected Running Numbers Display -->
                        <div class="selected-numbers mb-4">
                          <div class="grid grid-cols-10 gap-1">
                            <button
                              v-for="(number, index) in selectedRunNumbers"
                              :key="index"
                              @click="toggleRunNumber(index)"
                              :class="{
                                'text-white': number.selected,
                                'bg-gray-300 text-gray-600': !number.selected,
                              }"
                              :style="{
                                backgroundColor: number.selected
                                  ? primaryColor
                                  : '#D1D5DB',
                              }"
                              class="btn btn-sm px-2 py-1 rounded text-center transition-colors"
                            >
                              {{ number.value }}
                            </button>
                          </div>
                        </div>

                        <!-- Running Number Input -->
                        <div class="grid grid-cols-12 gap-2 mb-3">
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่เลข</label
                            >
                            <select
                              v-model="manualRunNumber"
                              @change="handleRunNumberChange"
                              class="w-full px-2 py-1 border border-gray-300 rounded font-bold"
                            >
                              <option value="">เลือกเลข</option>
                              <option value="0">0</option>
                              <option value="1">1</option>
                              <option value="2">2</option>
                              <option value="3">3</option>
                              <option value="4">4</option>
                              <option value="5">5</option>
                              <option value="6">6</option>
                              <option value="7">7</option>
                              <option value="8">8</option>
                              <option value="9">9</option>
                            </select>
                          </div>
                          <div class="col-span-9">
                            <!-- Price Input Row -->
                            <div class="grid grid-cols-3 gap-2">
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >วิ่งตัวบน (บาท)</label
                                >
                                <input
                                  v-model="runTopAmount"
                                  @keyup.enter="focusRunBottomAmount"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded"
                                  placeholder="จำนวน"
                                />
                              </div>
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >วิ่งตัวล่าง (บาท)</label
                                >
                                <input
                                  v-model="runBottomAmount"
                                  @keyup.enter="addRunToBill"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded"
                                  placeholder="จำนวน"
                                />
                              </div>
                              <div>
                                <label
                                  class="block text-sm font-bold text-gray-700 mb-1"
                                  >&nbsp;</label
                                >
                                <button
                                  @click="addRunToBill"
                                  class="w-full btn text-white px-3 py-1 rounded font-bold"
                                  :style="{ backgroundColor: primaryColor }"
                                >
                                  + เพิ่มบิล
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- จับวิน Betting -->
                      <div
                        v-show="selectedQuickBetType === 'win'"
                        class="betting-section"
                      >
                        <!-- Win Type Selection -->
                        <div
                          class="p-3 mb-4 rounded"
                          :style="{ backgroundColor: lightColor }"
                        >
                          <div class="mb-4">
                            <div class="grid grid-cols-1 lg:grid-cols-3 gap-2">
                              <label
                                :class="{
                                  'text-white': selectedWinType === '2win',
                                  'bg-white': selectedWinType !== '2win',
                                }"
                                :style="{
                                  backgroundColor:
                                    selectedWinType === '2win'
                                      ? primaryColor
                                      : 'white',
                                  color:
                                    selectedWinType === '2win'
                                      ? 'white'
                                      : primaryColor,
                                  borderColor: primaryColor,
                                }"
                                class="btn px-4 py-2 rounded font-bold text-center cursor-pointer border transition-colors"
                              >
                                <input
                                  v-model="selectedWinType"
                                  type="radio"
                                  value="2win"
                                  class="hidden"
                                />
                                2 ตัว
                              </label>
                              <label
                                :class="{
                                  'text-white': selectedWinType === '3win',
                                  'bg-white': selectedWinType !== '3win',
                                }"
                                :style="{
                                  backgroundColor:
                                    selectedWinType === '3win'
                                      ? primaryColor
                                      : 'white',
                                  color:
                                    selectedWinType === '3win'
                                      ? 'white'
                                      : primaryColor,
                                  borderColor: primaryColor,
                                }"
                                class="btn px-4 py-2 rounded font-bold text-center cursor-pointer border transition-colors"
                              >
                                <input
                                  v-model="selectedWinType"
                                  type="radio"
                                  value="3win"
                                  class="hidden"
                                />
                                3 ตัว
                              </label>
                              <label
                                :class="{
                                  'text-white': selectedWinType === '3tail',
                                  'bg-white': selectedWinType !== '3tail',
                                }"
                                :style="{
                                  backgroundColor:
                                    selectedWinType === '3tail'
                                      ? primaryColor
                                      : 'white',
                                  color:
                                    selectedWinType === '3tail'
                                      ? 'white'
                                      : primaryColor,
                                  borderColor: primaryColor,
                                }"
                                class="btn px-4 py-2 rounded font-bold text-center cursor-pointer border transition-colors"
                              >
                                <input
                                  v-model="selectedWinType"
                                  type="radio"
                                  value="3tail"
                                  class="hidden"
                                />
                                3 ตัวจับสองหาง
                              </label>
                            </div>
                          </div>

                          <!-- Win Options for 2 Numbers -->
                          <div v-show="selectedWinType === '2win'" class="mb-4">
                            <div class="grid grid-cols-2 gap-4">
                              <label class="flex items-center">
                                <input
                                  v-model="win2Options.flip"
                                  type="checkbox"
                                  class="mr-2"
                                />
                                <span class="font-bold">เลขกลับ</span>
                              </label>
                              <label class="flex items-center">
                                <input
                                  v-model="win2Options.double"
                                  type="checkbox"
                                  class="mr-2"
                                />
                                <span class="font-bold">ใส่เลขเบิล/ตอง</span>
                              </label>
                            </div>
                          </div>

                          <!-- Win Options for 3 Numbers -->
                          <div v-show="selectedWinType === '3win'" class="mb-4">
                            <div class="grid grid-cols-2 gap-4">
                              <label class="flex items-center">
                                <input
                                  v-model="win3Options.flip"
                                  type="checkbox"
                                  class="mr-2"
                                />
                                <span class="font-bold">เลขกลับ</span>
                              </label>
                              <label class="flex items-center">
                                <input
                                  v-model="win3Options.double"
                                  type="checkbox"
                                  class="mr-2"
                                />
                                <span class="font-bold">ใส่เลขเบิล/ตอง</span>
                              </label>
                            </div>
                          </div>

                          <!-- Win Options for 3 Tail -->
                          <div
                            v-show="selectedWinType === '3tail'"
                            class="mb-4"
                          >
                            <div class="grid grid-cols-2 lg:grid-cols-5 gap-2">
                              <label class="flex items-center">
                                <input
                                  v-model="win3TailOptions.flip"
                                  type="checkbox"
                                  class="mr-2"
                                />
                                <span class="font-bold text-sm">เลขกลับ</span>
                              </label>
                              <label class="flex items-center">
                                <input
                                  v-model="win3TailOptions.double"
                                  type="checkbox"
                                  class="mr-2"
                                />
                                <span class="font-bold text-sm"
                                  >ใส่เลขเบิล/ตอง</span
                                >
                              </label>
                              <label class="flex items-center">
                                <input
                                  v-model="win3TailOptions.noDoubleFront"
                                  type="checkbox"
                                  class="mr-2"
                                />
                                <span class="font-bold text-sm"
                                  >ไม่เบิลหน้า</span
                                >
                              </label>
                              <label class="flex items-center">
                                <input
                                  v-model="win3TailOptions.noStretch"
                                  type="checkbox"
                                  class="mr-2"
                                />
                                <span class="font-bold text-sm"
                                  >ไม่เอาเลขถ่าง</span
                                >
                              </label>
                              <label class="flex items-center">
                                <input
                                  v-model="win3TailOptions.noDoubleEnd"
                                  type="checkbox"
                                  class="mr-2"
                                />
                                <span class="font-bold text-sm"
                                  >ไม่เบิลท้าย</span
                                >
                              </label>
                            </div>
                          </div>
                        </div>

                        <!-- Selected Win Numbers Display -->
                        <div class="selected-numbers mb-4">
                          <div class="grid grid-cols-10 gap-1">
                            <button
                              v-for="(number, index) in selectedWinNumbers"
                              :key="index"
                              @click="toggleWinNumber(index)"
                              :class="{
                                'text-white': number.selected,
                                'bg-gray-300 text-gray-600': !number.selected,
                              }"
                              :style="{
                                backgroundColor: number.selected
                                  ? primaryColor
                                  : '#D1D5DB',
                              }"
                              class="btn btn-sm px-2 py-1 rounded text-center transition-colors"
                            >
                              {{ number.value }}
                            </button>
                          </div>
                        </div>

                        <!-- Win Number Input Section -->
                        <!-- 2 Numbers Win Input -->
                        <div
                          v-show="selectedWinType === '2win'"
                          class="grid grid-cols-12 gap-2 mb-3"
                        >
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่เลข</label
                            >
                            <input
                              v-model="manualWin2Number"
                              @keyup="handleWin2NumberInput"
                              @paste="handleWin2Paste"
                              type="text"
                              maxlength="1"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="ป้อนเลข"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่ราคา บน</label
                            >
                            <input
                              v-model="win2TopAmount"
                              @keyup.enter="focusWin2BottomAmount"
                              type="number"
                              min="0"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="จำนวน"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ล่าง</label
                            >
                            <input
                              v-model="win2BottomAmount"
                              @keyup.enter="addWin2ToBill"
                              type="number"
                              min="0"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="จำนวน"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >&nbsp;</label
                            >
                            <button
                              @click="addWin2ToBill"
                              class="w-full btn text-white px-3 py-1 rounded font-bold"
                              :style="{ backgroundColor: primaryColor }"
                            >
                              จับเลขวิน
                            </button>
                          </div>
                        </div>

                        <!-- 3 Numbers Win Input -->
                        <div
                          v-show="selectedWinType === '3win'"
                          class="grid grid-cols-12 gap-2 mb-3"
                        >
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่เลข</label
                            >
                            <input
                              v-model="manualWin3Number"
                              @keyup="handleWin3NumberInput"
                              @paste="handleWin3Paste"
                              type="text"
                              maxlength="1"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="ป้อนเลข"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่ราคา บน</label
                            >
                            <input
                              v-model="win3TopAmount"
                              @keyup.enter="focusWin3TosAmount"
                              type="number"
                              min="0"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="จำนวน"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >โต๊ด</label
                            >
                            <input
                              v-model="win3TosAmount"
                              @keyup.enter="addWin3ToBill"
                              type="number"
                              min="0"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="จำนวน"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >&nbsp;</label
                            >
                            <button
                              @click="addWin3ToBill"
                              class="w-full btn text-white px-3 py-1 rounded font-bold"
                              :style="{ backgroundColor: primaryColor }"
                            >
                              จับเลขวิน
                            </button>
                          </div>
                        </div>

                        <!-- 3 Tail Win Input -->
                        <div
                          v-show="selectedWinType === '3tail'"
                          class="grid grid-cols-12 gap-2 mb-3"
                        >
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่เลข</label
                            >
                            <input
                              v-model="manualWin3TailNumber"
                              @keyup="handleWin3TailNumberInput"
                              @paste="handleWin3TailPaste"
                              type="text"
                              maxlength="1"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="ป้อนเลข"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >ใส่ราคา บน</label
                            >
                            <input
                              v-model="win3TailTopAmount"
                              @keyup.enter="focusWin3TailTosAmount"
                              type="number"
                              min="0"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="จำนวน"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >โต๊ด</label
                            >
                            <input
                              v-model="win3TailTosAmount"
                              @keyup.enter="addWin3TailToBill"
                              type="number"
                              min="0"
                              class="w-full px-2 py-1 border border-gray-300 rounded"
                              placeholder="จำนวน"
                            />
                          </div>
                          <div class="col-span-3">
                            <label
                              class="block text-sm font-bold text-gray-700 mb-1"
                              >&nbsp;</label
                            >
                            <button
                              @click="addWin3TailToBill"
                              class="w-full btn text-white px-3 py-1 rounded font-bold"
                              :style="{ backgroundColor: primaryColor }"
                            >
                              จับเลขวิน
                            </button>
                          </div>
                        </div>

                        <!-- Generated Win Numbers Preview -->
                        <div
                          v-if="generatedWinNumbers.length > 0"
                          class="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded"
                        >
                          <h4 class="font-bold text-yellow-800 mb-2">
                            เลขที่จะได้จากการจับวิน ({{
                              generatedWinNumbers.length
                            }}
                            ตัว):
                          </h4>
                          <div class="text-sm text-yellow-700 break-words">
                            {{ generatedWinNumbers.join(", ") }}
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Bill Summary -->
                    <div class="bill-summary">
                      <hr class="my-4" :style="{ borderColor: primaryColor }" />
                      <div class="bill-items mb-4" id="bill-display">
                        <div
                          v-for="(bill, index) in currentBills"
                          :key="index"
                          class="bill-item p-3 mb-2 border border-gray-300 rounded"
                        >
                          <div
                            class="grid gap-4 items-center"
                            style="grid-template-columns: 1fr 3fr 1fr"
                          >
                            <!-- Column 1 - Bill Type & Price -->
                            <div class="bill-info">
                              <div
                                class="font-bold text-lg"
                                :style="{ color: primaryColor }"
                              >
                                {{ bill.type }}
                              </div>
                              <div class="text-red-600 font-semibold">
                                {{ bill.priceDisplay }}
                              </div>
                            </div>

                            <!-- Column 2 - Numbers -->
                            <div class="bill-numbers">
                              <div
                                class="bg-white border p-2 rounded text-center"
                              >
                                {{ bill.numbersDisplay }}
                              </div>
                            </div>

                            <!-- Column 3 - Actions -->
                            <div class="bill-actions text-right">
                              <div class="flex justify-end space-x-2">
                                <button
                                  v-if="
                                    ![
                                      'win2number',
                                      'win3number',
                                      'win3tail',
                                    ].includes(bill.betType)
                                  "
                                  @click="editBill(index)"
                                  class="btn btn-sm bg-gray-500 text-white px-3 py-2 rounded font-bold"
                                >
                                  ✏️ แก้ไข
                                </button>
                                <button
                                  @click="removeBill(index)"
                                  class="btn btn-sm bg-red-500 text-white px-3 py-2 rounded font-bold"
                                >
                                  🗑️ ลบ
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Note and Submit Section -->
                    <div class="submit-section">
                      <div class="grid grid-cols-12 gap-4 mb-4">
                        <div class="col-span-2">
                          <label class="font-bold">หมายเหตุ:</label>
                        </div>
                        <div class="col-span-7">
                          <input
                            v-model="betNote"
                            @input="updateTabTitleNow"
                            type="text"
                            class="w-full px-3 py-2 border border-gray-300 rounded"
                            placeholder="บันทึกช่วยจำ"
                          />
                          <div
                            v-if="selectedCustomerUsername"
                            class="text-xs text-gray-500 mt-1"
                          >
                            ลูกค้า: {{ selectedCustomerUsername }}
                          </div>
                          <div class="text-center text-xl font-bold mt-2">
                            {{ lottoData?.lottoName }}
                          </div>
                        </div>
                        <div class="col-span-3">
                          <button
                            @click="openLineOACustomersPopup"
                            class="w-full px-4 py-2 rounded-lg font-normal text-sm text-white shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 whitespace-nowrap"
                            style="
                              background: linear-gradient(
                                135deg,
                                #667eea 0%,
                                #764ba2 100%
                              );
                            "
                          >
                            💬 ลูกค้า line OA
                          </button>
                        </div>
                      </div>

                      <div class="text-center mb-4">
                        <div class="mb-4">
                          <img
                            v-if="lottoData?.img"
                            :src="`/images/lottos/${lottoData.img}`"
                            class="h-10 mx-auto"
                          />
                          <div class="text-red-600 font-bold">
                            {{ remainingTime }}
                          </div>
                        </div>
                        <div class="text-3xl font-bold">
                          ยอดรวม
                          <span :style="{ color: primaryColor }">{{
                            totalBetAmount.toLocaleString()
                          }}</span>
                          บาท
                        </div>
                      </div>

                      <div class="flex space-x-4 justify-center">
                        <button
                          @click="clearAllBets"
                          class="btn bg-gray-500 text-white px-6 py-3 rounded font-bold"
                        >
                          🗑️ ล้างข้อมูล
                        </button>
                        <button
                          @click="submitBets"
                          :disabled="currentBills.length === 0 || isSubmitting"
                          class="btn text-white px-6 py-3 rounded font-bold disabled:opacity-50"
                          :style="{ backgroundColor: primaryColor }"
                        >
                          📋 ดูตัวอย่าง
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- 2ตัว/3ตัว Tab -->
                  <div
                    v-show="selectedMainTab === '23' && !showPreview"
                    class="tab-content"
                  >
                    <!-- 2ตัว/3ตัว Dynamic Interface -->
                    <div
                      class="p-3 mb-4 rounded"
                      :style="{ backgroundColor: lightColor }"
                    >
                      <div class="flex items-center justify-between mb-4">
                        <div class="flex items-center space-x-3">
                          <img
                            v-if="lottoData?.img"
                            :src="`/images/lottos/${lottoData.img}`"
                            class="h-10"
                          />
                          <span class="text-xl font-bold">{{
                            lottoData?.lottoName
                          }}</span>
                          <span class="text-xl font-bold">{{
                            formatDateDisplay
                          }}</span>
                        </div>
                        <div class="text-right text-lg font-bold">
                          {{ remainingTime }}
                        </div>
                      </div>

                      <!-- Main Table -->
                      <div class="overflow-x-auto">
                        <table class="w-full table rounded border">
                          <thead
                            :style="{ backgroundColor: primaryColor }"
                            class="text-white"
                          >
                            <tr>
                              <th
                                class="px-2 py-2 text-center font-bold border"
                              >
                                หมายเลข
                              </th>
                              <th
                                class="px-2 py-2 text-center font-bold border"
                              >
                                ตัวบน (บาท)
                              </th>
                              <th
                                class="px-2 py-2 text-center font-bold border"
                              >
                                ตัวล่าง (บาท)
                              </th>
                              <th
                                class="px-2 py-2 text-center font-bold border"
                              >
                                ตัวโต๊ด (บาท)
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <!-- Action buttons row -->
                            <tr>
                              <td class="text-center px-2 py-1 border">
                                <button
                                  @click="flip23Numbers"
                                  class="btn btn-sm text-white px-2 py-1 rounded font-bold"
                                  :style="{ backgroundColor: primaryColor }"
                                >
                                  กลับเลข
                                </button>
                              </td>
                              <td class="text-center px-2 py-1 border">
                                <button
                                  @click="copy23TopAmount"
                                  class="btn btn-sm text-white px-2 py-1 rounded font-bold"
                                  :style="{ backgroundColor: primaryColor }"
                                >
                                  คัดลอกยอด
                                </button>
                              </td>
                              <td class="text-center px-2 py-1 border">
                                <button
                                  @click="copy23BottomAmount"
                                  class="btn btn-sm text-white px-2 py-1 rounded font-bold"
                                  :style="{ backgroundColor: primaryColor }"
                                >
                                  คัดลอกยอด
                                </button>
                              </td>
                              <td class="text-center px-2 py-1 border">
                                <button
                                  @click="copy23TosAmount"
                                  class="btn btn-sm text-white px-2 py-1 rounded font-bold"
                                  :style="{ backgroundColor: primaryColor }"
                                >
                                  คัดลอกยอด
                                </button>
                              </td>
                            </tr>

                            <!-- Dynamic table rows for entered numbers -->
                            <tr
                              v-for="(tableRow, index) in table23Numbers"
                              :key="index"
                              class="border-b"
                            >
                              <td
                                class="text-center px-2 py-1 font-bold border"
                              >
                                <input
                                  v-model="tableRow.number"
                                  @keyup.enter="focusNext23Input(index, 'top')"
                                  @input="validate23Number(index)"
                                  type="text"
                                  maxlength="3"
                                  class="w-full px-2 py-1 text-center font-bold bg-transparent border-0"
                                  readonly
                                />
                              </td>
                              <td class="text-center px-2 py-1 border">
                                <input
                                  v-model="tableRow.topAmount"
                                  @keyup.enter="
                                    focusNext23Input(index, 'bottom')
                                  "
                                  @input="update23Total"
                                  :id="`table23-top-${index}`"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded text-center font-bold"
                                />
                              </td>
                              <td class="text-center px-2 py-1 border">
                                <input
                                  v-model="tableRow.bottomAmount"
                                  @keyup.enter="focusNext23Input(index, 'tos')"
                                  @input="update23Total"
                                  :id="`table23-bottom-${index}`"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded text-center font-bold"
                                />
                              </td>
                              <td class="text-center px-2 py-1 border">
                                <input
                                  v-model="tableRow.tosAmount"
                                  @keyup.enter="focusNext23Input(index, 'next')"
                                  @input="update23Total"
                                  :id="`table23-tos-${index}`"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded text-center font-bold"
                                />
                              </td>
                            </tr>

                            <!-- Input row -->
                            <tr>
                              <td class="px-2 py-1 border">
                                <input
                                  v-model="table23InputNumber"
                                  @keyup.enter="add23ToTable"
                                  @keyup="handle23NumberInput"
                                  type="text"
                                  maxlength="3"
                                  class="w-full px-2 py-1 border border-gray-300 rounded font-bold text-center"
                                  :placeholder="lottoData?.lottoName || 'เลข'"
                                />
                              </td>
                              <td class="px-2 py-1 border">
                                <input
                                  v-model="table23TopAmount"
                                  @keyup.enter="add23ToTable"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded font-bold text-center"
                                />
                              </td>
                              <td class="px-2 py-1 border">
                                <input
                                  v-model="table23BottomAmount"
                                  @keyup.enter="add23ToTable"
                                  :disabled="isBottomDisabled"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded font-bold text-center disabled:bg-gray-100 disabled:cursor-not-allowed"
                                />
                              </td>
                              <td class="px-2 py-1 border">
                                <input
                                  v-model="table23TosAmount"
                                  @keyup.enter="add23ToTable"
                                  :disabled="isTosDisabled"
                                  type="number"
                                  min="0"
                                  class="w-full px-2 py-1 border border-gray-300 rounded font-bold text-center disabled:bg-gray-100 disabled:cursor-not-allowed"
                                />
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <!-- 2ตัว/3ตัว Submit Section -->
                    <div class="submit-section">
                      <div class="grid grid-cols-12 gap-4 mb-4">
                        <div class="col-span-2">
                          <label class="font-bold">3.หมายเหตุ :-></label>
                        </div>
                        <div class="col-span-8">
                          <input
                            v-model="table23Note"
                            type="text"
                            class="w-full px-3 py-2 border border-gray-300 rounded"
                            placeholder="บันทึกช่วยจำ"
                          />
                          <div class="text-center text-xl font-bold mt-2">
                            {{ lottoData?.lottoName }}<br />
                            {{ formatDateDisplay }}
                          </div>
                        </div>
                        <div class="col-span-2 text-center">
                          <img
                            v-if="lottoData?.img"
                            :src="`/images/lottos/${lottoData.img}`"
                            class="h-10 mx-auto"
                          />
                          <div class="text-red-600 font-bold">
                            {{ remainingTime }}
                          </div>
                        </div>
                      </div>

                      <div class="text-center mb-4">
                        <div class="text-xl font-bold mb-4">
                          ยอดรวม
                          <span :style="{ color: primaryColor }">{{
                            table23Total.toLocaleString()
                          }}</span>
                          (บาท)
                        </div>
                      </div>

                      <div class="flex space-x-4 justify-center">
                        <button
                          @click="clear23Table"
                          class="btn bg-gray-500 text-white px-6 py-2 rounded font-bold"
                        >
                          ล้างตาราง
                        </button>
                        <button
                          @click="submit23Table"
                          :disabled="
                            table23Numbers.length === 0 || isSubmitting
                          "
                          class="btn text-white px-6 py-2 rounded font-bold disabled:opacity-50"
                          :style="{ backgroundColor: primaryColor }"
                        >
                          📋 ดูตัวอย่าง
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- วางโพย Tab -->
                  <div
                    v-show="selectedMainTab === 'run' && !showPreview"
                    class="tab-content"
                  >
                    <!-- Card วางโพย -->
                    <div class="mb-4">
                      <!-- หัวข้อ วางโพย -->
                      <div
                        class="px-4 py-2 rounded-t border font-bold mb-0 text-gray-800"
                        :style="{ backgroundColor: lightColor }"
                      >
                        วางโพย
                      </div>

                      <!-- TextArea สำหรับป้อนข้อมูล -->
                      <div class="bg-white border border-t-0 rounded-b p-4">
                        <textarea
                          v-model="poyTextArea"
                          @input="processPoyInput"
                          @paste="handlePoyPaste"
                          class="w-full h-32 p-2 border border-gray-300 rounded resize-none"
                          placeholder="ป้อนข้อมูลวางโพย... (เลข 2-3 ตัว)"
                        ></textarea>

                        <!-- แสดงเลขที่ตรวจจับได้ -->
                        <div v-if="poyNumbers.length > 0" class="mt-4">
                          <h4 class="text-sm font-medium text-gray-700 mb-2">
                            เลขที่ตรวจจับได้: {{ poyNumbers.length }} ตัว
                          </h4>
                          <div
                            class="grid grid-cols-10 gap-1 max-h-32 overflow-y-auto"
                          >
                            <span
                              v-for="(number, index) in poyNumbers"
                              :key="index"
                              class="px-2 py-1 bg-gray-100 text-xs rounded text-center"
                            >
                              {{ number }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Card ใส่ราคา -->
                    <div>
                      <!-- หัวข้อ ใส่ราคา -->
                      <div
                        class="px-4 py-2 rounded-t border font-bold mb-0 text-gray-800"
                        :style="{ backgroundColor: lightColor }"
                      >
                        ใส่ราคา
                      </div>

                      <!-- Content ใส่ราคา -->
                      <div class="bg-white border border-t-0 rounded-b p-4">
                        <div class="grid grid-cols-4 gap-3 items-end">
                          <!-- ช่อง บน -->
                          <div>
                            <label
                              class="block text-center text-sm font-medium text-gray-700 mb-2"
                            >
                              บน
                            </label>
                            <input
                              v-model="poyTopAmount"
                              type="number"
                              min="0"
                              class="w-full px-3 py-2 border border-gray-300 rounded text-center"
                              placeholder="0"
                            />
                          </div>

                          <!-- ช่อง ล่าง -->
                          <div>
                            <label
                              class="block text-center text-sm font-medium text-gray-700 mb-2"
                            >
                              ล่าง
                            </label>
                            <input
                              v-model="poyBottomAmount"
                              type="number"
                              min="0"
                              class="w-full px-3 py-2 border border-gray-300 rounded text-center"
                              placeholder="0"
                            />
                          </div>

                          <!-- ช่อง โต๊ด -->
                          <div>
                            <label
                              class="block text-center text-sm font-medium text-gray-700 mb-2"
                            >
                              โต๊ด
                            </label>
                            <input
                              v-model="poyTodAmount"
                              type="number"
                              min="0"
                              class="w-full px-3 py-2 border border-gray-300 rounded text-center"
                              placeholder="0"
                            />
                          </div>

                          <!-- ปุ่ม + เพิ่มบิล -->
                          <div>
                            <button
                              @click="addPoyToBill"
                              class="w-full text-white px-4 py-2 rounded font-medium flex items-center justify-center hover:opacity-90 transition-opacity"
                              :style="{ backgroundColor: primaryColor }"
                            >
                              <span class="mr-1">+</span>
                              เพิ่มบิล
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Bill Summary สำหรับ Tab วางโพย -->
                    <div v-if="poyBills.length > 0" class="mt-4">
                      <!-- หัวข้อบิลทั้งหมด -->
                      <div
                        class="px-4 py-2 rounded-t border font-bold mb-0 text-gray-800"
                        :style="{ backgroundColor: lightColor }"
                      >
                        บิลทั้งหมด ({{ poyBills.length }} รายการ)
                      </div>

                      <!-- รายการบิล -->
                      <div class="bg-white border border-t-0 rounded-b p-4">
                        <div
                          v-for="(bill, index) in poyBills"
                          :key="index"
                          class="bill-item p-3 mb-2 border border-gray-300 rounded"
                        >
                          <div
                            class="grid gap-4 items-center"
                            style="grid-template-columns: 1fr 3fr 1fr"
                          >
                            <!-- Column 1 - Bill Type & Price -->
                            <div class="bill-info">
                              <div
                                class="font-bold text-lg"
                                :style="{ color: primaryColor }"
                              >
                                {{ bill.type }}
                              </div>
                              <div class="text-red-600 font-semibold">
                                {{ bill.priceDisplay }}
                              </div>
                            </div>

                            <!-- Column 2 - Numbers -->
                            <div class="bill-numbers">
                              <div
                                class="bg-white border p-2 rounded text-center"
                              >
                                {{ bill.numbersDisplay }}
                              </div>
                            </div>

                            <!-- Column 3 - Actions -->
                            <div class="bill-actions text-right">
                              <div class="flex justify-end space-x-2">
                                <button
                                  @click="removePoyBill(index)"
                                  class="btn btn-sm bg-red-500 text-white px-3 py-2 rounded font-bold"
                                >
                                  🗑️ ลบ
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        <!-- Total และ Actions -->
                        <div class="border-t mt-4 pt-4">
                          <div class="flex justify-between items-center">
                            <div class="text-lg font-bold">
                              รวมทั้งหมด: {{ poyBillsTotal }} บาท
                            </div>
                            <div class="space-x-2">
                              <button
                                @click="clearAllPoyBills"
                                class="bg-gray-500 text-white px-4 py-2 rounded font-medium hover:bg-gray-600"
                              >
                                ล้างทั้งหมด
                              </button>
                              <button
                                @click="submitPoyBills"
                                class="text-white px-4 py-2 rounded font-medium hover:opacity-90"
                                :style="{ backgroundColor: primaryColor }"
                              >
                                📋 ดูตัวอย่าง
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Market Closed Message -->
                <div v-else v-show="!showPreview" class="text-center py-8">
                  <div class="text-red-600 text-4xl font-bold">
                    ขออภัยตลาดปิด
                  </div>

                  <!-- Debug info สำหรับ market closed -->
                  <div
                    v-if="showDebugInfo"
                    class="mt-4 text-left max-w-md mx-auto"
                  >
                    <div
                      class="bg-red-100 border border-red-400 rounded p-3 text-sm"
                    >
                      <h4 class="font-bold text-red-800 mb-2">
                        Debug - Why Market is Closed:
                      </h4>
                      <div class="space-y-1 text-red-700">
                        <div>
                          <strong>Status:</strong>
                          {{ lottoData?.status }} (Expected: 'open' or 1)
                        </div>
                        <div>
                          <strong>Close Time:</strong>
                          {{ formatCloseAtForDebug }}
                        </div>
                        <div>
                          <strong>Time Remaining:</strong>
                          {{ timeDifference }} seconds
                        </div>
                        <div>
                          <strong>Status Valid:</strong>
                          {{
                            lottoData?.status === "open" ||
                            lottoData?.status === 1
                          }}
                        </div>
                        <div>
                          <strong>Time Valid:</strong> {{ timeDifference > 0 }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right Panel - Statistics and Recent Bets -->
              <div class="space-y-4">
                <!-- Pay Rates Table -->
                <div
                  v-if="selectedPayRate"
                  :key="`payrate-${selectedPayRate._id}-${payRateUpdateKey}`"
                  class="bg-white border rounded shadow-sm"
                >
                  <div
                    class="text-white py-2 px-3 text-center font-bold text-sm rounded-t"
                    :style="{ backgroundColor: primaryColor }"
                  >
                    อัตราการจ่าย
                  </div>
                  <table class="w-full text-sm">
                    <thead
                      :style="{
                        backgroundColor: lightColor,
                        color: primaryColor,
                      }"
                    >
                      <tr>
                        <th
                          class="px-2 py-2 text-center border-r border-white border-opacity-30"
                        >
                          หวย
                        </th>
                        <th
                          class="px-2 py-2 text-center border-r border-white border-opacity-30"
                        >
                          จ่าย
                        </th>
                        <th
                          class="px-2 py-2 text-center border-r border-white border-opacity-30"
                        >
                          ลด%
                        </th>
                        <th class="px-2 py-2 text-center">แทงสูงสุด</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200">
                      <tr class="border-b">
                        <td class="px-2 py-2 text-center font-medium">
                          3 ตัวบน
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.rates?.threeDigitTop || 0 }}
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.discounts?.threeDigitTop || 0 }}.00
                        </td>
                        <td class="px-2 py-2 text-center">
                          1-{{ selectedPayRate.limits?.threeDigitTop || 0 }}
                        </td>
                      </tr>
                      <tr class="border-b">
                        <td class="px-2 py-2 text-center font-medium">
                          3 โต๊ด
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.rates?.threeDigitTod || 0 }}
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.discounts?.threeDigitTod || 0 }}.00
                        </td>
                        <td class="px-2 py-2 text-center">
                          1-{{ selectedPayRate.limits?.threeDigitTod || 0 }}
                        </td>
                      </tr>
                      <tr class="border-b">
                        <td class="px-2 py-2 text-center font-medium">
                          2 ตัวบน
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.rates?.twoDigitTop || 0 }}
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.discounts?.twoDigitTop || 0 }}.00
                        </td>
                        <td class="px-2 py-2 text-center">
                          1-{{ selectedPayRate.limits?.twoDigitTop || 0 }}
                        </td>
                      </tr>
                      <tr class="border-b">
                        <td class="px-2 py-2 text-center font-medium">
                          2 ตัวล่าง
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.rates?.twoDigitBottom || 0 }}
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{
                            selectedPayRate.discounts?.twoDigitBottom || 0
                          }}.00
                        </td>
                        <td class="px-2 py-2 text-center">
                          1-{{ selectedPayRate.limits?.twoDigitBottom || 0 }}
                        </td>
                      </tr>
                      <tr class="border-b">
                        <td class="px-2 py-2 text-center font-medium">
                          วิ่งบน
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.rates?.runTop || 0 }}
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.discounts?.runTop || 0 }}.00
                        </td>
                        <td class="px-2 py-2 text-center">
                          1-{{ selectedPayRate.limits?.runTop || 0 }}
                        </td>
                      </tr>
                      <tr>
                        <td class="px-2 py-2 text-center font-medium">
                          วิ่งล่าง
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.rates?.runBottom || 0 }}
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ selectedPayRate.discounts?.runBottom || 0 }}.00
                        </td>
                        <td class="px-2 py-2 text-center">
                          1-{{ selectedPayRate.limits?.runBottom || 0 }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- Recent Results Table -->
                <div class="bg-white border rounded">
                  <table class="w-full text-sm">
                    <thead
                      class="text-white"
                      :style="{ backgroundColor: primaryColor }"
                    >
                      <tr>
                        <th class="px-2 py-2 text-center" colspan="2">
                          สถิติผลรางวัล 3 งวดล่าสุด
                        </th>
                        <th class="px-2 py-2 text-center">3 ตัวบน</th>
                        <th class="px-2 py-2 text-center">2 ตัวบน</th>
                        <th class="px-2 py-2 text-center">2 ตัวล่าง</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200">
                      <tr
                        v-for="result in recentResults"
                        :key="result.date"
                        class="border-b"
                      >
                        <td class="px-2 py-2">
                          {{ lottoData?.lottoName || "หวย" }}
                        </td>
                        <td class="px-2 py-2">{{ result.date }}</td>
                        <td class="px-2 py-2 text-center">
                          {{ result.three }}
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ result.two_top }}
                        </td>
                        <td class="px-2 py-2 text-center">
                          {{ result.two_bottom }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- Hot/Cold Numbers Table -->
                <div class="bg-white border rounded">
                  <table class="w-full text-sm">
                    <thead class="bg-red-400 text-white">
                      <tr>
                        <th class="px-2 py-2 text-center">เลขมาแรง</th>
                        <th class="px-2 py-2 text-center">จ่ายครึ่ง</th>
                        <th class="px-2 py-2 text-center">เลขปิดรับ</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200">
                      <tr v-for="stat in hotColdNumbers" :key="stat.type">
                        <td class="px-2 py-2">{{ stat.type }}</td>
                        <td class="px-2 py-2 text-red-600">
                          {{ stat.half_pay || "-" }}
                        </td>
                        <td class="px-2 py-2 text-red-600">
                          {{ stat.closed || "-" }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- Recent Bets Table -->
                <div class="bg-white border rounded">
                  <div
                    class="bg-green-600 text-white py-2 px-3 text-center font-bold"
                  >
                    รายการบิลล่าสุด (แสดง 10 รายการ)
                  </div>
                  <div class="overflow-x-auto">
                    <table class="w-full text-sm">
                      <thead class="bg-green-100">
                        <tr>
                          <th class="px-2 py-1">#</th>
                          <th class="px-2 py-1">เวลา</th>
                          <th class="px-2 py-1">ตลาด</th>
                          <th class="px-2 py-1">หมายเหตุ</th>
                          <th class="px-2 py-1">รายการ</th>
                          <th class="px-2 py-1">บาท</th>
                          <th class="px-2 py-1">ดูบิล</th>
                          <th class="px-2 py-1">ลบ</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-gray-200">
                        <tr v-if="recentBets.length === 0">
                          <td
                            colspan="8"
                            class="text-center py-4 text-gray-500"
                          >
                            ไม่มีรายการ
                          </td>
                        </tr>
                        <tr
                          v-for="(bet, index) in recentBets.slice(0, 10)"
                          :key="bet.id"
                          class="hover:bg-gray-50"
                        >
                          <td class="px-2 py-1 text-center">{{ index + 1 }}</td>
                          <td class="px-2 py-1">{{ bet.time }}</td>
                          <td class="px-2 py-1">{{ bet.lotto_name }}</td>
                          <td class="px-2 py-1">{{ bet.note }}</td>
                          <td class="px-2 py-1 text-center">
                            {{ bet.items_count }}
                          </td>
                          <td class="px-2 py-1 text-right">
                            {{
                              bet.total_amount.toLocaleString("th-TH", {
                                minimumFractionDigits: 2,
                              })
                            }}
                          </td>
                          <td class="px-2 py-1 text-center">
                            <button
                              @click="showBetDetail(bet.id)"
                              class="text-blue-600 hover:text-blue-800"
                            >
                              📄
                            </button>
                          </td>
                          <td class="px-2 py-1 text-center">
                            <button
                              v-if="bet.can_delete"
                              @click="deleteBet(bet.id)"
                              class="text-red-600 hover:text-red-800"
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div class="text-center py-2 border-t">
                    <button
                      @click="handleShowAllBets"
                      class="btn btn-sm bg-gray-500 text-white px-4 py-1 rounded"
                    >
                      แสดงรายการทั้งหมด
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Modals -->

    <!-- Bet Detail Modal -->
    <div
      v-if="showBetDetailModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="closeBetDetailModal"
    >
      <div
        class="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-96 overflow-y-auto"
        @click.stop
      >
        <div class="flex justify-between items-center p-4 border-b">
          <h3 class="text-lg font-bold">รายละเอียดบิล</h3>
          <button
            @click="closeBetDetailModal"
            class="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        <div class="p-4" v-html="betDetailContent"></div>
        <div class="flex justify-end space-x-2 p-4 border-t">
          <button
            @click="printBill"
            class="btn text-white px-4 py-2 rounded"
            :style="{ backgroundColor: primaryColor }"
          >
            🖨️ พิมพ์
          </button>
          <button
            @click="closeBetDetailModal"
            class="btn bg-gray-500 text-white px-4 py-2 rounded"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="showDeleteModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="closeDeleteModal"
    >
      <div class="bg-white rounded-lg max-w-md w-full mx-4" @click.stop>
        <div class="bg-red-600 text-white p-4 rounded-t-lg">
          <h3 class="text-lg font-bold">ยืนยันลบบิล</h3>
        </div>
        <div class="p-4">
          <p>คุณต้องการลบบิลนี้หรือไม่?</p>
        </div>
        <div class="flex justify-end space-x-2 p-4 border-t">
          <button
            @click="closeDeleteModal"
            class="btn bg-gray-500 text-white px-4 py-2 rounded"
          >
            ปิดหน้าต่าง
          </button>
          <button
            @click="confirmDeleteBet"
            class="btn bg-red-600 text-white px-4 py-2 rounded"
          >
            🗑️ ลบบิล
          </button>
        </div>
      </div>
    </div>

    <!-- Line OA Customers Modal -->
    <div
      v-if="showLineOACustomersModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="closeLineOACustomersModal"
    >
      <div
        class="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col"
        @click.stop
      >
        <div
          class="p-4 border-b"
          style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        >
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-bold text-white">💬 ลูกค้า line OA</h3>
            <button
              @click="closeLineOACustomersModal"
              class="text-white hover:text-gray-200 text-2xl font-bold"
            >
              ✕
            </button>
          </div>
        </div>
        <div class="flex-1 overflow-y-auto p-4">
          <div v-if="isLoadingLineOACustomers" class="text-center py-8">
            <div
              class="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"
            ></div>
            <p class="text-gray-600">กำลังโหลดข้อมูล...</p>
          </div>
          <div
            v-else-if="lineOACustomers.length === 0"
            class="text-center py-8 text-gray-500"
          >
            ไม่พบลูกค้าที่มีประวัติการสนทนาในช่วง 2 ชั่วโมงที่ผ่านมา
          </div>
          <div v-else class="space-y-3">
            <div
              v-for="customer in lineOACustomers"
              :key="customer.id"
              @click="selectCustomer(customer)"
              :class="[
                'bg-gray-50 rounded-lg p-4 border-2 cursor-pointer transition-all',
                selectedCustomer?.id === customer.id
                  ? 'border-purple-500 bg-purple-50 shadow-lg'
                  : 'border-gray-200 hover:shadow-md hover:border-gray-300',
              ]"
            >
              <div class="flex items-center justify-between">
                <!-- รูปภาพโปรไฟล์และชื่อ -->
                <div class="flex items-center space-x-3 flex-1">
                  <div class="flex-shrink-0">
                    <img
                      v-if="customer.imageUrl"
                      :src="customer.imageUrl"
                      :alt="customer.name || 'Profile'"
                      class="w-10 h-10 rounded-full object-cover border-2 border-gray-300"
                      @error="
                        $event.target.src =
                          'https://via.placeholder.com/48?text=No+Image'
                      "
                    />
                    <div
                      v-else
                      class="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 font-bold"
                    >
                      {{
                        (customer.name ||
                          customer.username ||
                          "U")[0].toUpperCase()
                      }}
                    </div>
                  </div>
                  <div class="font-bold text-base text-gray-800">
                    {{ customer.name || customer.username || "ไม่ระบุชื่อ" }}
                  </div>
                </div>
                <!-- เครดิท -->
                <div class="text-sm">
                  <span class="font-bold text-green-600">
                    {{ customer.remainCredit?.toLocaleString() || 0 }} บาท
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="p-4 border-t bg-gray-50">
          <div class="flex justify-between items-center">
            <div class="text-sm text-gray-600">
              พบทั้งหมด {{ lineOACustomers.length }} รายการ
            </div>
            <button
              @click="selectCustomerAndClose"
              :disabled="!selectedCustomer"
              class="btn px-6 py-2 rounded transition-all"
              :class="
                selectedCustomer
                  ? 'bg-purple-600 text-white hover:bg-purple-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              "
            >
              เลือกลูกค้า
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Success/Error Messages -->
    <div
      v-if="message.text"
      class="fixed bottom-4 right-4 p-4 rounded-md shadow-lg max-w-sm z-50"
      :class="{
        'bg-green-500 text-white': message.type === 'success',
        'bg-red-500 text-white': message.type === 'error',
        'bg-blue-500 text-white': message.type === 'info',
      }"
    >
      {{ message.text }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from "vue";
import { useBettingState } from "~/composables/useBettingState";
import { useUserStore } from "~/stores/user";
import { betService } from "~/services/bet";
import {
  logger,
  getLogsFromStorage,
  exportLogsToFile,
  clearLogs,
} from "~/utils/logger";

// Props
const props = defineProps({
  periodId: {
    type: String,
    required: true,
  },
  tabId: {
    type: String,
    required: true,
  },
  updateTabTitle: {
    type: Function,
    default: () => {},
  },
});

// Reactive data
const currentTime = ref(new Date());
const isLoading = ref(true);
const error = ref(null);
const lottoData = ref(null);
const isSubmitting = ref(false);
const message = ref({ text: "", type: "" });

// Preview mode state
const showPreview = ref(false);
const previewNote = ref("");

// PayRates data
const payRates = ref([]);
const selectedPayRate = ref(null);
const selectedPayRateId = ref(null); // ใช้สำหรับ bind กับ select
const isLoadingPayRates = ref(false);
const payRateUpdateKey = ref(0); // ใช้สำหรับ force re-render ตาราง

// Debug mode
const showDebugInfo = ref(process.env.NODE_ENV === "development");

// Main tab navigation
const mainTabs = ref([
  { id: "quick", label: "แทงเร็ว" },
  { id: "23", label: "2 ตัว/3ตัว/เลขวิ่ง" },
  { id: "run", label: "วางโพย" },
]);

// Quick betting types - base types
const baseBetTypes = [
  { id: "2tua", label: "2 ตัว" },
  { id: "3tua", label: "3 ตัว" },
  { id: "6flip", label: "6 กลับ" },
  { id: "19door", label: "รูด-19 ประตู" },
  { id: "3down", label: "3 ล่าง" },
  { id: "running", label: "เลขวิ่ง" },
  { id: "win", label: "จับวิน" },
];

// Quick betting types - filtered based on lotto id
const quickBetTypes = computed(() => {
  // เฉพาะหวยที่มี id == "679732133f9766b88b3aaa68" เท่านั้นที่จะแสดงปุ่ม "3 ล่าง"
  const allowedLottoId = "679732133f9766b88b3aaa68";
  const currentLottoId = lottoData.value?.id;

  if (currentLottoId === allowedLottoId) {
    // แสดงปุ่มทั้งหมดรวมทั้ง "3 ล่าง"
    return baseBetTypes;
  } else {
    // ซ่อนปุ่ม "3 ล่าง" สำหรับหวยอื่นๆ
    return baseBetTypes.filter((type) => type.id !== "3down");
  }
});

// Modal states
const showBetDetailModal = ref(false);
const showDeleteModal = ref(false);
const betDetailContent = ref("");
const deletingBetId = ref(null);

// Line OA Customers Popup states
const showLineOACustomersModal = ref(false);
const lineOACustomers = ref([]);
const isLoadingLineOACustomers = ref(false);
const selectedCustomer = ref(null); // เก็บข้อมูลลูกค้าที่เลือก
const selectedCustomerUsername = ref(null); // เก็บ username สำหรับบันทึกใน lotto_bills

// Running numbers state - using variables from useBettingState composable
const manualRunNumber = ref("");

// Win betting state
const selectedWinType = ref("2win");
const selectedWinNumbers = ref([]);
const generatedWinNumbers = ref([]);

// Win 2 numbers
const manualWin2Number = ref("");
const win2TopAmount = ref(null);
const win2BottomAmount = ref(null);
const win2Options = ref({
  flip: false,
  double: false,
});

// Win 3 numbers
const manualWin3Number = ref("");
const win3TopAmount = ref(null);
const win3TosAmount = ref(null);
const win3Options = ref({
  flip: false,
  double: false,
});

// Win 3 tail
const manualWin3TailNumber = ref("");
const win3TailTopAmount = ref(null);
const win3TailTosAmount = ref(null);
const win3TailOptions = ref({
  flip: false,
  double: false,
  noDoubleFront: false,
  noStretch: false,
  noDoubleEnd: false,
});

// ================================================================================
// 2ตัว/3ตัว Dynamic Table State (เหมือนใน PHP)
// ================================================================================
const table23Numbers = ref([]);
const table23InputNumber = ref("");
const table23TopAmount = ref(null);
const table23BottomAmount = ref(null);
const table23TosAmount = ref(null);
const table23Note = ref("");
const table23Counter = ref(0);

// Control input field states
const isBottomDisabled = ref(false);
const isTosDisabled = ref(false);

// ข้อมูล LottoGroups จากฐานข้อมูล (จะโหลดจาก API)
const lottoGroups = ref([]);
const currentLottoGroup = ref(null);

// Mock data
const recentResults = ref([
  { date: "วันจันทร์ 07/01/25", three: "705", two_top: "07", two_bottom: "05" },
  {
    date: "วันอาทิตย์ 06/01/25",
    three: "225",
    two_top: "02",
    two_bottom: "25",
  },
  { date: "วันเสาร์ 05/01/25", three: "618", two_top: "66", two_bottom: "18" },
]);

const hotColdNumbers = ref([
  { type: "3 ตัวบน", half_pay: "", closed: "" },
  { type: "3 ตัวโต๊ด", half_pay: "", closed: "" },
  { type: "2 ตัวบน", half_pay: "", closed: "" },
  { type: "2 ตัวล่าง", half_pay: "", closed: "" },
]);

const recentBets = ref([]);

// Note: ระบบสีธีมจะใช้ lottoGroupId จากฐานข้อมูลเป็นหลัก
// ไม่ต้องสร้าง GroupId แบบ hardcode อีกต่อไป

// API Functions
// ประกาศ apiBase ไว้ด้านนอกเพื่อให้ใช้ได้ใน catch block
const API_BASE_URL = "https://api.ultra7.uk";

// ฟังก์ชันดึงรายการบิลล่าสุด
const fetchRecentBets = async () => {
  // console.log("=".repeat(80));
  // console.log(
  //   "📞 fetchRecentBets() ถูกเรียกแล้ว!",
  //   new Date().toLocaleString("th-TH")
  // );
  // console.log("=".repeat(80));

  try {
    const userStore = useUserStore();
    const userId = userStore.user?.id;

    console.log("[fetchRecentBets] 📊 ตรวจสอบ userId", {
      hasUserStore: !!userStore,
      userId: userId,
      hasUser: !!userStore.user,
      user: userStore.user,
    });

    if (!userId) {
      console.warn(
        "[fetchRecentBets] ⚠️ ไม่พบ userId ไม่สามารถดึงรายการบิลได้"
      );
      return;
    }

    console.log("[fetchRecentBets] 🔄 กำลังเรียก API getUserBets", {
      userId,
      page: 1,
      limit: 10,
    });

    // เรียก API เพื่อดึงรายการบิลล่าสุด (10 รายการแรก)
    const response = await betService.getUserBets(userId, 1, 10);

    console.log("[fetchRecentBets] ✅ ได้รับ response จาก API", {
      hasResponse: !!response,
      success: response?.success,
      hasData: !!response?.data,
      hasBets: !!response?.data?.bets,
      betsCount: response?.data?.bets?.length || 0,
    });

    if (response?.success && response?.data?.bets) {
      // แปลงข้อมูลจาก API response เป็น format ที่ตารางต้องการ
      recentBets.value = response.data.bets.map((bet) => {
        // แปลง lotteryName ให้รองรับทั้ง array, object และ string
        let lottoName = "ไม่ระบุ";
        const lotteryNameRaw = bet.lotteryName || bet.lottery_name;

        if (lotteryNameRaw) {
          if (Array.isArray(lotteryNameRaw)) {
            // ถ้าเป็น array ให้หา element ที่มี .th หรือใช้ element แรก
            const nameObj =
              lotteryNameRaw.find((n) => n && (n.th || n.en)) ||
              lotteryNameRaw[0];
            lottoName = nameObj?.th || nameObj?.en || nameObj || "ไม่ระบุ";
          } else if (
            typeof lotteryNameRaw === "object" &&
            lotteryNameRaw !== null
          ) {
            // ถ้าเป็น object ให้ใช้ .th หรือ .en
            lottoName = lotteryNameRaw.th || lotteryNameRaw.en || "ไม่ระบุ";
          } else {
            // ถ้าเป็น string ให้ใช้ตรงๆ
            lottoName = lotteryNameRaw;
          }
        }

        return {
          id: bet._id || bet.id,
          time: bet.createdAt
            ? new Date(bet.createdAt).toLocaleString("th-TH", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            : new Date().toLocaleString("th-TH"),
          lotto_name: lottoName,
          reference: bet.betId || bet._id || bet.id || "N/A",
          items_count: bet.itemsCount || bet.items?.length || 0,
          total_amount: bet.totalAmount || bet.total_amount || 0,
          can_delete: bet.status === "pending" || bet.status === "active", // สามารถลบได้ถ้ายัง pending หรือ active
          status: bet.status || "unknown",
        };
      });

      console.log("[fetchRecentBets] ✅ แปลงข้อมูลสำเร็จ", {
        transformedCount: recentBets.value.length,
        sampleData: recentBets.value.slice(0, 2),
      });
      console.log("=".repeat(80));
    } else {
      console.warn("[fetchRecentBets] ⚠️ API response ไม่มีข้อมูล bets", {
        response,
        success: response?.success,
        data: response?.data,
        message: response?.message,
      });
      recentBets.value = [];
    }
  } catch (error) {
    console.error("=".repeat(80));
    console.error("[fetchRecentBets] ❌ Error:", error);
    console.error("Error details:", {
      message: error?.message,
      stack: error?.stack,
      name: error?.name,
    });
    console.error("=".repeat(80));
    // ไม่แสดง error message เพื่อไม่รบกวนผู้ใช้ แต่ให้ log ไว้สำหรับ debug
    recentBets.value = [];
  }
};

const fetchPayRates = async (providedToken = null) => {
  try {
    isLoadingPayRates.value = true;
    console.log("🔄 Fetching user pay rates...");

    // Ensure we're on client side
    if (!process.client) {
      console.warn("⚠️ fetchPayRates called on server side, skipping");
      isLoadingPayRates.value = false;
      return;
    }

    // ตรวจสอบ session และ token ก่อนเรียก API
    const userStore = useUserStore();

    // ตรวจสอบว่า token ยังใช้งานได้หรือไม่
    const isTokenValid = userStore.checkTokenBeforeApi();

    if (!isTokenValid) {
      console.warn("⚠️ Token is invalid or expired, cannot fetch pay rates");
      payRates.value = [];
      isLoadingPayRates.value = false;
      return;
    }

    // Get token - ใช้ token ที่ส่งมา หรือดึงจาก store/localStorage
    let token = providedToken;

    if (!token && process.client) {
      // ลองดึงจาก localStorage ก่อน (เพราะอาจเร็วกว่า store)
      token = localStorage.getItem("token");
    }

    // ถ้ายังไม่มี ลองดึงจาก userStore (ถ้า initialize แล้ว)
    if (!token && process.client) {
      try {
        // ใช้ setTimeout เพื่อให้แน่ใจว่า store initialize แล้ว
        await new Promise((resolve) => setTimeout(resolve, 0));
        if (userStore.isInitialized) {
          token = userStore.token;
        }
      } catch (error) {
        console.warn("⚠️ Error accessing user store:", error);
      }
    }

    // Debug: ตรวจสอบ token
    console.log("🔍 Token check:", {
      hasToken: !!token,
      tokenLength: token ? token.length : 0,
      tokenPreview: token ? `${token.substring(0, 20)}...` : "null",
      fromLocalStorage: !!localStorage.getItem("token"),
      isTokenValid: userStore.isTokenValid,
      isTokenExpired: userStore.isTokenExpired,
    });

    if (!token) {
      console.warn("⚠️ No token found, cannot fetch pay rates");
      payRates.value = [];
      return;
    }

    // ตรวจสอบ userId จาก userStore เพื่อยืนยันว่าใช้ user ที่ถูกต้อง
    const currentUserId = userStore.user?.id;
    console.log("👤 Current User Info:", {
      userId: currentUserId,
      username: userStore.user?.username,
      hasToken: !!token,
    });

    // ใช้ full URL ไปที่ backend โดยตรง (ไม่ผ่าน proxy)
    const apiUrl = `${API_BASE_URL}/api/users/payrates`;

    console.log("🚀 Calling API with token:", {
      url: apiUrl,
      hasToken: !!token,
      tokenStart: token ? token.substring(0, 20) : "null",
      currentUserId: currentUserId,
      expectedUserId: currentUserId, // ใช้เพื่อตรวจสอบว่า API ดึงข้อมูลของ user นี้จริง
    });

    const response = await $fetch(apiUrl, {
      server: false,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("📥 PayRates API Response:", response);
    console.log("📊 Response details:", {
      success: response.success,
      dataLength: response.data?.length || 0,
      payRates: response.data?.map((pr) => ({
        id: pr._id,
        name: pr.name,
        isDefault: pr.isDefault,
      })),
    });

    if (response.success) {
      payRates.value = response.data;

      // Select default pay rate - กำหนดให้ "บาทละ 95" เป็นค่าเริ่มต้น
      const rate95 = payRates.value.find(
        (rate) =>
          rate.name &&
          (rate.name.includes("บาทละ 95") || /(^|\s)95(\s|$)/.test(rate.name))
      );

      if (rate95) {
        selectedPayRate.value = rate95;
        selectedPayRateId.value = rate95._id;
      } else {
        // ถ้าไม่มีเรทจ่ายที่มี "95" ให้ใช้ isDefault หรือตัวแรก
        const defaultRate = payRates.value.find((rate) => rate.isDefault);
        if (defaultRate) {
          selectedPayRate.value = defaultRate;
          selectedPayRateId.value = defaultRate._id;
        } else if (payRates.value.length > 0) {
          selectedPayRate.value = payRates.value[0];
          selectedPayRateId.value = payRates.value[0]._id;
        }
      }

      console.log("✅ PayRates loaded:", payRates.value.length, "rates");
      console.log(
        "✅ Selected default rate:",
        selectedPayRate.value?.name || "ไม่มี"
      );
      console.log(
        "✅ PayRates loaded for user ID:",
        currentUserId,
        "- Please verify this matches the logged-in user"
      );
    } else {
      console.warn("⚠️ Failed to load pay rates:", response.message);
      payRates.value = [];

      // Fallback: สร้าง default pay rate
      console.log("🔄 Creating fallback pay rate...");
      payRates.value = [
        {
          _id: "fallback",
          name: "บาทละ 95",
          description: "เรทจ่ายเริ่มต้นสำหรับการทดสอบ",
          isDefault: true,
          isActive: true,
          rates: {
            twoDigitTop: 80,
            twoDigitBottom: 80,
            threeDigitTop: 800,
            threeDigitTod: 120,
            runningTop: 3.2,
            runningBottom: 4.2,
          },
          discounts: {
            twoDigitTop: 3,
            twoDigitBottom: 3,
            threeDigitTop: 3,
            threeDigitTod: 3,
            runTop: 3,
            runBottom: 3,
          },
        },
      ];
      selectedPayRate.value = payRates.value[0];
      selectedPayRateId.value = payRates.value[0]._id;
    }
  } catch (error) {
    console.error("❌ Error fetching pay rates:", error);

    const errorStatus =
      error?.status || error?.response?.status || error?.statusCode;
    const errorMessage =
      error?.message || error?.data?.message || "ไม่สามารถโหลดข้อมูลเรทจ่ายได้";

    console.error("❌ Error details:", {
      message: errorMessage,
      status: errorStatus,
      statusText: error?.statusText || error?.response?.statusText,
      data: error?.data || error?.response?.data,
    });

    // ถ้าเป็น 401 อาจหมายถึง token ไม่ถูกต้องหรือหมดอายุ
    if (errorStatus === 401) {
      console.warn(
        "⚠️ Authentication error (401), token may be invalid or expired"
      );

      // จัดการเมื่อ token หมดอายุ - logout และ redirect ไปหน้า login
      const userStore = useUserStore();
      userStore.handleUnauthorized();

      // แสดงข้อความแจ้งเตือนผู้ใช้
      if (process.client) {
        alert("⚠️ Session หมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่");
      }

      // ไม่ต้องสร้าง fallback pay rate เมื่อเกิด 401
      return;
    }

    // Fallback: สร้าง default pay rate เมื่อเกิด error
    console.log("🔄 Creating fallback pay rate due to error...");
    payRates.value = [
      {
        _id: "fallback",
        name: "บาทละ 95",
        description: "เรทจ่ายเริ่มต้นสำหรับการทดสอบ",
        isDefault: true,
        isActive: true,
        rates: {
          twoDigitTop: 80,
          twoDigitBottom: 80,
          threeDigitTop: 800,
          threeDigitTod: 120,
          runningTop: 3.2,
          runningBottom: 4.2,
        },
        discounts: {
          twoDigitTop: 3,
          twoDigitBottom: 3,
          threeDigitTop: 3,
          threeDigitTod: 3,
          runTop: 3,
          runBottom: 3,
        },
      },
    ];
    selectedPayRate.value = payRates.value[0];
    selectedPayRateId.value = payRates.value[0]._id;
  } finally {
    isLoadingPayRates.value = false;
  }
};

const fetchLottoGroups = async () => {
  try {
    console.log("🔄 Fetching lotto groups from database...");

    const apiUrl = `${API_BASE_URL}/api/lottery-groups`;

    const response = await $fetch(apiUrl, {
      server: false,
    });

    console.log("📥 LottoGroups API Response:", response);

    if (response.success) {
      lottoGroups.value = response.data;
      console.log("✅ LottoGroups loaded:", lottoGroups.value);
    } else {
      console.warn("⚠️ Failed to load lotto groups:", response.message);
      // ใช้ข้อมูล fallback ถ้าจำเป็น
      lottoGroups.value = [
        {
          _id: "default1",
          name: "หวยรัฐบาล",
          code: "THAI_GOV",
          primaryColor: "#F59E0B",
          backgroundColor: "#FFFBEB",
          description: "หวยรัฐบาลไทย",
        },
        {
          _id: "default2",
          name: "หวยหุ้น",
          code: "STOCK",
          primaryColor: "#10B981",
          backgroundColor: "#F0FDF4",
          description: "หวยหุ้นทั่วไป",
        },
      ];
    }
  } catch (error) {
    console.error("❌ Error fetching lotto groups:", error);
    // ใช้ข้อมูล fallback
    lottoGroups.value = [
      {
        _id: "fallback1",
        name: "หวยทั่วไป",
        code: "GENERAL",
        primaryColor: "#10B981",
        backgroundColor: "#F0FDF4",
        description: "หวยทั่วไป (Fallback)",
      },
    ];
  }
};

const fetchLottoData = async () => {
  try {
    isLoading.value = true;
    error.value = null;

    if (!props.periodId || props.periodId === "undefined") {
      throw new Error("ไม่พบรหัสรอบหวย (Period ID)");
    }

    console.log("🔄 Fetching lotto data for periodId:", props.periodId);

    const apiUrl = `${API_BASE_URL}/api/lottery/periods/${props.periodId}`;

    const response = await $fetch(apiUrl, {
      server: false,
    });

    console.log("📥 API Response:", response);

    // ตรวจสอบ error response (มี message แต่ไม่มี success)
    if (response.message && !response._id && !response.lottoId) {
      throw new Error(response.message || "ไม่พบข้อมูลรอบหวย");
    }

    // รองรับทั้ง response ที่มี wrapper { success: true, data: {...} } และ response ที่เป็น object ตรงๆ
    const periodData = response.success ? response.data : response;

    if (!periodData || !periodData._id) {
      throw new Error("ไม่พบข้อมูลรอบหวย");
    }

    lottoData.value = periodData;

    // ถ้าไม่มี lottoGroup ใน period ให้ดึงจาก lotto document
    if (!periodData.lottoGroup && periodData.lottoId) {
      try {
        console.log(
          "🔄 No lottoGroup in period, fetching from lotto document:",
          periodData.lottoId
        );
        const lottoApiUrl = `${API_BASE_URL}/api/lottery/${periodData.lottoId}`;
        const lottoResponse = await $fetch(lottoApiUrl, { server: false });

        console.log("📥 Lotto API Response:", lottoResponse);

        // รองรับทั้ง response ที่มี wrapper และ object ตรงๆ
        const lottoData = lottoResponse.success
          ? lottoResponse.data
          : lottoResponse;

        if (lottoData) {
          // ใช้ lottoGroup หรือ category จาก lotto document
          if (lottoData.lottoGroup || lottoData.category) {
            periodData.lottoGroup = lottoData.lottoGroup || lottoData.category;
            lottoData.value = periodData;
            console.log(
              "✅ Found lottoGroup from lotto document:",
              periodData.lottoGroup
            );
          }
        }
      } catch (err) {
        console.warn("⚠️ Failed to fetch lotto document:", err.message);
      }
    }

    // หา LottoGroup จาก lottoGroups collection
    await findCurrentLottoGroup();

    // Update tab title when lotto data is loaded
    nextTick(() => {
      updateTabTitleNow();
    });

    console.log("✅ Lotto data loaded:", {
      periodId: props.periodId,
      lottoName: periodData.lottoName || periodData.name,
      lottoGroup: lottoData.value?.lottoGroup,
      currentGroup: currentLottoGroup.value,
      status: periodData.status,
    });

    // Debug logging
    console.log("✅ Lotto data loaded:", {
      periodId: props.periodId,
      lottoName: periodData.lottoName || periodData.name,
      lottoGroupId: lottoData.value.lottoGroupId,
      status: periodData.status,
      statusType: typeof periodData.status,
      close_at: periodData.close_at || periodData.closeAt,
      closeTime:
        periodData.close_at || periodData.closeAt
          ? new Date(
              (periodData.close_at || periodData.closeAt) * 1000
            ).toLocaleString("th-TH")
          : "N/A",
    });
  } catch (err) {
    console.error("❌ Error fetching lotto data:", err);
    error.value = err.message || "เกิดข้อผิดพลาดในการดึงข้อมูล";

    // Fallback data
    if (props.periodId && props.periodId !== "undefined") {
      console.log("🔄 Using fallback data for periodId:", props.periodId);

      lottoData.value = {
        id: props.periodId,
        lottoName: "หวยตัวอย่าง (ไม่มี GroupId)",
        color: null, // จะใช้สีเริ่มต้น
        close_at: Math.floor(Date.now() / 1000) + 3600,
        img: "",
        status: "open",
        lottoGroupId: null, // จำลองสถานการณ์ที่ API ไม่ส่ง GroupId
      };

      console.log("📋 Fallback data created:", lottoData.value);
    }
  } finally {
    isLoading.value = false;
  }
};

const findCurrentLottoGroup = async () => {
  // วิธีที่ 1: ใช้ lottoGroup โดยตรง (ถ้ามี)
  if (lottoData.value?.lottoGroup) {
    const foundGroup = lottoGroups.value.find(
      (group) =>
        group.code === lottoData.value.lottoGroup ||
        group._id === lottoData.value.lottoGroup ||
        group.name === lottoData.value.lottoGroup
    );

    if (foundGroup) {
      currentLottoGroup.value = foundGroup;
      console.log(
        "🎨 Theme matched by lottoGroup:",
        foundGroup.name,
        foundGroup.primaryColor
      );
      return;
    }
  }

  // วิธีที่ 2: ถ้าไม่มี lottoGroup ให้ดึงข้อมูล lotto document เพื่อหา category
  if (!lottoData.value?.lottoGroup && lottoData.value?.lottoId) {
    try {
      // ใช้ period API ที่อาจมี lottery object
      const periodApiUrl = `${API_BASE_URL}/api/lottery/${props.periodId}`;
      const periodResponse = await $fetch(periodApiUrl, { server: false });

      const periodData = periodResponse.success
        ? periodResponse.data
        : periodResponse;

      // ตรวจสอบว่ามี lottery object หรือไม่
      if (periodData?.lottery) {
        const lottery = periodData.lottery;

        // ใช้ category หรือ lottoGroup จาก lottery
        if (lottery.category || lottery.lottoGroup) {
          const groupIdentifier = lottery.category || lottery.lottoGroup;
          lottoData.value.lottoGroup = groupIdentifier;

          const foundGroup = lottoGroups.value.find(
            (group) =>
              group.code === groupIdentifier ||
              group._id === groupIdentifier ||
              group.name === groupIdentifier
          );

          if (foundGroup) {
            currentLottoGroup.value = foundGroup;
            console.log(
              "🎨 Theme matched from lottery object:",
              foundGroup.name,
              foundGroup.primaryColor
            );
            return;
          }
        }
      }
    } catch (err) {
      // Silent fail - จะใช้วิธีที่ 3 แทน
    }
  }

  // วิธีที่ 3: Fallback - ใช้ชื่อหวยเพื่อ match กับ lottoGroups (ปรับปรุง logic)
  if (!currentLottoGroup.value && lottoData.value?.name) {
    const lottoName = Array.isArray(lottoData.value.name)
      ? lottoData.value.name[0]?.th || lottoData.value.name[0]?.en
      : typeof lottoData.value.name === "string"
      ? lottoData.value.name
      : lottoData.value.name?.th || lottoData.value.name?.en;

    if (lottoName) {
      const nameLower = lottoName.toLowerCase();

      // Mapping keywords ในชื่อหวยกับ group names
      const keywordMappings = [
        { keywords: ["ฮานอย", "hanoi"], groupKeywords: ["ฮานอย", "hanoi"] },
        {
          keywords: ["นิเคอิ", "nikkei", "หุ้น", "stock"],
          groupKeywords: ["หุ้น", "stock"],
        },
        {
          keywords: ["รัฐบาล", "thai", "ไทย"],
          groupKeywords: ["รัฐบาล", "thai_gov"],
        },
        {
          keywords: ["ยี่กี", "yiki", "yee-kee"],
          groupKeywords: ["ยี่กี", "yiki"],
        },
        { keywords: ["daily", "รายวัน"], groupKeywords: ["daily", "รายวัน"] },
      ];

      // หา group ที่ตรงกับ keywords
      const foundGroup = lottoGroups.value.find((group) => {
        const groupName = (group.name || "").toLowerCase();
        const groupCode = (group.code || "").toLowerCase();

        // ตรวจสอบ keyword mappings
        for (const mapping of keywordMappings) {
          const hasLottoKeyword = mapping.keywords.some((kw) =>
            nameLower.includes(kw)
          );
          const hasGroupKeyword = mapping.groupKeywords.some(
            (kw) => groupName.includes(kw) || groupCode.includes(kw)
          );

          if (hasLottoKeyword && hasGroupKeyword) {
            return true;
          }
        }

        // ตรวจสอบแบบเดิม
        return (
          nameLower.includes(groupName) ||
          groupName.includes(nameLower) ||
          (nameLower.includes("รัฐบาล") &&
            (groupName.includes("รัฐบาล") || groupCode.includes("thai_gov"))) ||
          ((nameLower.includes("หุ้น") || nameLower.includes("นิเคอิ")) &&
            (groupName.includes("หุ้น") || groupCode.includes("stock"))) ||
          (nameLower.includes("ฮานอย") &&
            (groupName.includes("ฮานอย") || groupCode.includes("hanoi"))) ||
          (nameLower.includes("ยี่กี") &&
            (groupName.includes("ยี่กี") || groupCode.includes("yiki")))
        );
      });

      if (foundGroup) {
        currentLottoGroup.value = foundGroup;
        console.log(
          "🎨 Theme matched by name:",
          lottoName,
          "→",
          foundGroup.name,
          foundGroup.primaryColor
        );
        return;
      } else {
        console.log(
          "⚠️ Theme not matched - lotto:",
          lottoName,
          "available groups:",
          lottoGroups.value.map((g) => g.name)
        );
      }
    }
  }

  // ถ้ายังไม่พบ
  currentLottoGroup.value = null;
  console.log("⚠️ No theme group found - using default color");
};

// ฟังก์ชันหาสีธีมตาม Lotto Group (ใช้ข้อมูลจริงจากฐานข้อมูล) - ไม่ใช้แล้ว แต่เก็บไว้เพื่อความเข้ากันได้
const getLottoThemeColor = (type = "primary") => {
  // 1. ลำดับความสำคัญแรก: ใช้ข้อมูลจาก LottoGroups collection
  if (currentLottoGroup.value) {
    const resultColor =
      type === "primary"
        ? ensureHexColor(currentLottoGroup.value.primaryColor || "#10B981")
        : ensureHexColor(currentLottoGroup.value.backgroundColor || "#F0FDF4");
    return resultColor;
  }

  // 2. ลำดับความสำคัญที่สอง: สีจาก API (ถ้ามี)
  if (lottoData.value?.color) {
    const cleanColor = ensureHexColor(lottoData.value.color);
    if (type === "primary") return cleanColor;
    if (type === "background") return adjustBrightness(cleanColor, 1.3);
  }

  // 3. Fallback: ใช้สีเริ่มต้น (เขียว)
  const fallbackColor = type === "primary" ? "#10B981" : "#F0FDF4";
  return fallbackColor;
};

// Color utilities
const ensureHexColor = (color) => {
  if (!color) return "#10B981"; // default green
  return color.startsWith("#") ? color : `#${color}`;
};

const hexToRgb = (hex) => {
  const cleanHex = ensureHexColor(hex);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(cleanHex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
};

const adjustBrightness = (hex, factor) => {
  const cleanHex = ensureHexColor(hex);
  const rgb = hexToRgb(cleanHex);
  if (!rgb) return cleanHex;

  const adjust = (color) => {
    const adjusted = Math.round(color * factor);
    return Math.max(0, Math.min(255, adjusted));
  };

  const r = adjust(rgb.r).toString(16).padStart(2, "0");
  const g = adjust(rgb.g).toString(16).padStart(2, "0");
  const b = adjust(rgb.b).toString(16).padStart(2, "0");

  return `#${r}${g}${b}`;
};

// Computed properties - ทำให้ reactive กับ currentLottoGroup โดยตรง
const lottoColor = computed(() => {
  // Track currentLottoGroup เพื่อให้ reactive
  const group = currentLottoGroup.value;
  const data = lottoData.value;

  if (group) {
    return ensureHexColor(group.primaryColor || "#10B981");
  }

  if (data?.color) {
    return ensureHexColor(data.color);
  }

  return "#10B981"; // default green
});

const primaryColor = computed(() => lottoColor.value);
const secondaryColor = computed(() => adjustBrightness(lottoColor.value, 0.8));
const lightColor = computed(() => {
  // Track currentLottoGroup เพื่อให้ reactive
  const group = currentLottoGroup.value;
  const data = lottoData.value;

  if (group) {
    return ensureHexColor(
      group.backgroundColor || adjustBrightness(lottoColor.value, 1.2)
    );
  }

  if (data?.color) {
    return adjustBrightness(ensureHexColor(data.color), 1.3);
  }

  return adjustBrightness(lottoColor.value, 1.2);
});
const darkColor = computed(() => adjustBrightness(lottoColor.value, 0.6));

// Helper computed: แปลง name object/array เป็น string
const lottoNameDisplay = computed(() => {
  if (!lottoData.value) return "หวย";

  // ถ้ามี lottoName ให้ใช้เลย
  if (lottoData.value.lottoName) {
    return lottoData.value.lottoName;
  }

  // ถ้ามี name object/array ให้แปลง
  if (lottoData.value.name) {
    if (typeof lottoData.value.name === "string") {
      return lottoData.value.name;
    }
    if (
      Array.isArray(lottoData.value.name) &&
      lottoData.value.name.length > 0
    ) {
      const nameObj = lottoData.value.name[0];
      return (
        nameObj?.th || nameObj?.en || nameObj || String(lottoData.value.name)
      );
    }
    if (lottoData.value.name.th) {
      return lottoData.value.name.th;
    }
    if (lottoData.value.name.en) {
      return lottoData.value.name.en;
    }
  }

  return "หวย";
});

// Helper computed: ดึง closeAt timestamp (รองรับทั้ง close_at และ closeAt)
const closeAtTimestamp = computed(() => {
  if (!lottoData.value) return null;

  // ถ้ามี close_at (Unix timestamp ในวินาที)
  if (lottoData.value.close_at) {
    return typeof lottoData.value.close_at === "number"
      ? lottoData.value.close_at
      : parseInt(lottoData.value.close_at);
  }

  // ถ้ามี closeAt (Date object)
  if (lottoData.value.closeAt) {
    if (typeof lottoData.value.closeAt === "number") {
      // ถ้าเป็น number อาจเป็น timestamp ใน milliseconds หรือ seconds
      return lottoData.value.closeAt > 10000000000
        ? Math.floor(lottoData.value.closeAt / 1000) // milliseconds -> seconds
        : lottoData.value.closeAt; // already in seconds
    }
    if (lottoData.value.closeAt instanceof Date) {
      return Math.floor(lottoData.value.closeAt.getTime() / 1000);
    }
    // ถ้าเป็น string
    const date = new Date(lottoData.value.closeAt);
    if (!isNaN(date.getTime())) {
      return Math.floor(date.getTime() / 1000);
    }
  }

  return null;
});

const formatDateDisplay = computed(() => {
  const timestamp = closeAtTimestamp.value;
  if (!timestamp) return "08-01-2025";

  try {
    const date = new Date(timestamp * 1000);
    const days = [
      "วันอาทิตย์",
      "วันจันทร์",
      "วันอังคาร",
      "วันพุธ",
      "วันพฤหัสบดี",
      "วันศุกร์",
      "วันเสาร์",
    ];
    const dayName = days[date.getDay()];
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${dayName} ${day}/${month}/${year}`;
  } catch (error) {
    return "08-01-2025";
  }
});

const remainingTime = computed(() => {
  const timestamp = closeAtTimestamp.value;
  if (!timestamp) return "เหลือเวลาอีก 00:55:44";

  try {
    const now = currentTime.value;
    const closeTime = new Date(timestamp * 1000);
    const timeDiff = closeTime.getTime() - now.getTime();

    if (timeDiff <= 0) {
      return "หมดเวลา";
    }

    const hours = Math.floor(timeDiff / (1000 * 60 * 60));
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

    return `เหลือเวลาอีก ${String(hours).padStart(2, "0")}:${String(
      minutes
    ).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  } catch (error) {
    return "เหลือเวลาอีก 00:55:44";
  }
});

const totalBetAmount = computed(() => {
  return currentBills.value.reduce((sum, bill) => sum + bill.totalAmount, 0);
});

// Computed properties for preview mode
const totalPreviewAmount = computed(() => {
  let total = 0;

  // Quick betting bills
  total += currentBills.value.reduce((sum, bill) => sum + bill.totalAmount, 0);

  // 2ตัว/3ตัว bills
  total += table23Numbers.value.reduce((sum, row) => {
    return (
      sum +
      (parseInt(row.topAmount) || 0) +
      (parseInt(row.bottomAmount) || 0) +
      (parseInt(row.tosAmount) || 0)
    );
  }, 0);

  // วางโพย bills
  total += poyBills.value.reduce((sum, bill) => sum + bill.totalAmount, 0);

  return total;
});

const totalPreviewBills = computed(() => {
  let count = 0;

  // Quick betting bills
  count += currentBills.value.length;

  // 2ตัว/3ตัว bills (count as 1 bill)
  if (table23Numbers.value.length > 0) count += 1;

  // วางโพย bills
  count += poyBills.value.length;

  return count;
});

const totalPreviewDiscount = computed(() => {
  let totalDiscount = 0;

  console.log("🔍 Calculating totalPreviewDiscount...");
  console.log("🔍 Current PayRate:", selectedPayRate.value);
  console.log("🔍 currentBills.value:", currentBills.value);
  console.log("🔍 currentBills.value.length:", currentBills.value.length);

  // Quick Betting Bills - คำนวณตามจำนวนหมายเลขในแต่ละ bill
  currentBills.value.forEach((bill, billIndex) => {
    console.log(`🔍 Processing bill ${billIndex}:`, bill);
    console.log(`🔍 Bill has ${bill.numbers.length} numbers:`, bill.numbers);

    // วนลูปตามจำนวนหมายเลขในแต่ละ bill
    bill.numbers.forEach((number, numberIndex) => {
      if (bill.topAmount > 0) {
        const discount = bill.topAmount * getDiscountPercent("2digit");
        totalDiscount += discount;
        console.log(
          `🔍 Quick 2digit top ${number}: ${
            bill.topAmount
          } × ${getDiscountPercent("2digit")} = ${discount}`
        );
      }
      if (bill.bottomAmount > 0) {
        const discount = bill.bottomAmount * getDiscountPercent("2digit");
        totalDiscount += discount;
        console.log(
          `🔍 Quick 2digit bottom ${number}: ${
            bill.bottomAmount
          } × ${getDiscountPercent("2digit")} = ${discount}`
        );
      }
      if (bill.straightAmount > 0) {
        const discount = bill.straightAmount * getDiscountPercent("3digit");
        totalDiscount += discount;
        console.log(
          `🔍 Quick 3digit straight ${number}: ${
            bill.straightAmount
          } × ${getDiscountPercent("3digit")} = ${discount}`
        );
      }
      if (bill.todAmount > 0) {
        const discount = bill.todAmount * getDiscountPercent("3digit");
        totalDiscount += discount;
        console.log(
          `🔍 Quick 3digit tod ${number}: ${
            bill.todAmount
          } × ${getDiscountPercent("3digit")} = ${discount}`
        );
      }
      if (bill.runAmount > 0) {
        const discount = bill.runAmount * getDiscountPercent("running");
        totalDiscount += discount;
        console.log(
          `🔍 Quick running ${number}: ${bill.runAmount} × ${getDiscountPercent(
            "running"
          )} = ${discount}`
        );
      }
    });
  });

  // 2ตัว/3ตัว Bills
  table23Numbers.value.forEach((row) => {
    if (row.topAmount > 0) {
      const discount = row.topAmount * getDiscountPercent("2digit");
      totalDiscount += discount;
      console.log(
        `🔍 Table 2digit top: ${row.topAmount} × ${getDiscountPercent(
          "2digit"
        )} = ${discount}`
      );
    }
    if (row.bottomAmount > 0) {
      const discount = row.bottomAmount * getDiscountPercent("2digit");
      totalDiscount += discount;
      console.log(
        `🔍 Table 2digit bottom: ${row.bottomAmount} × ${getDiscountPercent(
          "2digit"
        )} = ${discount}`
      );
    }
    if (row.tosAmount > 0) {
      const discount = row.tosAmount * getDiscountPercent("3digit");
      totalDiscount += discount;
      console.log(
        `🔍 Table 3digit tos: ${row.tosAmount} × ${getDiscountPercent(
          "3digit"
        )} = ${discount}`
      );
    }
  });

  // วางโพย Bills - คำนวณตามจำนวนหมายเลขในแต่ละ bill
  poyBills.value.forEach((bill, billIndex) => {
    console.log(`🔍 Processing poy bill ${billIndex}:`, bill);
    console.log(
      `🔍 Poy bill has ${bill.numbers.length} numbers:`,
      bill.numbers
    );

    // วนลูปตามจำนวนหมายเลขในแต่ละ bill
    bill.numbers.forEach((number, numberIndex) => {
      if (bill.topAmount > 0) {
        const discount = bill.topAmount * getDiscountPercent("2digit");
        totalDiscount += discount;
        console.log(
          `🔍 Poy 2digit top ${number}: ${
            bill.topAmount
          } × ${getDiscountPercent("2digit")} = ${discount}`
        );
      }
      if (bill.bottomAmount > 0) {
        const discount = bill.bottomAmount * getDiscountPercent("2digit");
        totalDiscount += discount;
        console.log(
          `🔍 Poy 2digit bottom ${number}: ${
            bill.bottomAmount
          } × ${getDiscountPercent("2digit")} = ${discount}`
        );
      }
      if (bill.straightAmount > 0) {
        const discount = bill.straightAmount * getDiscountPercent("3digit");
        totalDiscount += discount;
        console.log(
          `🔍 Poy 3digit straight ${number}: ${
            bill.straightAmount
          } × ${getDiscountPercent("3digit")} = ${discount}`
        );
      }
      if (bill.todAmount > 0) {
        const discount = bill.todAmount * getDiscountPercent("3digit");
        totalDiscount += discount;
        console.log(
          `🔍 Poy 3digit tod ${number}: ${
            bill.todAmount
          } × ${getDiscountPercent("3digit")} = ${discount}`
        );
      }
      if (bill.runAmount > 0) {
        const discount = bill.runAmount * getDiscountPercent("running");
        totalDiscount += discount;
        console.log(
          `🔍 Poy running ${number}: ${bill.runAmount} × ${getDiscountPercent(
            "running"
          )} = ${discount}`
        );
      }
    });
  });

  console.log("🔍 Total Discount Calculated:", totalDiscount);
  return totalDiscount;
});

// Market status computed
const isMarketOpen = computed(() => {
  // ตรวจสอบสถานะหวย
  if (!lottoData.value) {
    console.log("🔍 No lotto data available");
    return false;
  }

  // ตรวจสอบว่าสถานะเป็น 'open' (รองรับทั้ง string "open", number 1, และ string "1")
  const status = lottoData.value.status;
  const statusCheck =
    status === "open" || status === 1 || status === "1" || status === true;

  // ตรวจสอบเวลาปิด
  const timeCheck = timeDifference.value > 0;

  // console.log("🔍 Market Status Check:", {
  //   status: lottoData.value.status,
  //   statusType: typeof lottoData.value.status,
  //   statusCheck,
  //   closeAt: lottoData.value.close_at,
  //   closeAtTimestamp: closeAtTimestamp.value,
  //   timeCheck,
  //   timeDiff: timeDifference.value,
  //   finalResult: statusCheck && timeCheck,
  // });

  return statusCheck && timeCheck;
});

const timeDifference = computed(() => {
  if (!lottoData.value) return -1;

  const timestamp = closeAtTimestamp.value;
  if (!timestamp) {
    console.warn("⚠️ No closeAt timestamp available");
    return -1;
  }

  try {
    const now = currentTime.value;
    const closeTime = new Date(timestamp * 1000);
    const timeDiff = closeTime.getTime() - now.getTime();

    return Math.floor(timeDiff / 1000); // return in seconds
  } catch (error) {
    console.error("Error calculating time difference:", error);
    return -1;
  }
});

const formatCloseAtForDebug = computed(() => {
  const timestamp = closeAtTimestamp.value;
  if (!timestamp) return "ไม่มีข้อมูล";

  try {
    const closeTime = new Date(timestamp * 1000);
    return closeTime.toLocaleString("th-TH", {
      timeZone: "Asia/Bangkok",
      dateStyle: "short",
      timeStyle: "medium",
    });
  } catch (error) {
    return "รูปแบบไม่ถูกต้อง";
  }
});

const tableTotal = computed(() => {
  return tableNumbers.value.reduce((sum, row) => {
    return (
      sum +
      (row.topAmount || 0) +
      (row.bottomAmount || 0) +
      (row.todAmount || 0)
    );
  }, 0);
});

const runTotal = computed(() => {
  return runningNumbers.value.reduce((sum, row) => {
    return sum + (row.topAmount || 0) + (row.bottomAmount || 0);
  }, 0);
});

// Methods for 2 ตัว betting
const handleNumberInput = (event) => {
  const value = manualNumber.value;

  // หากกด Space bar ให้ทำงานเหมือนกับปุ่ม flipNumbers
  if (event.keyCode === 32 || event.key === " ") {
    console.log("กด space bar - เรียกใช้ flipNumbers");
    event.preventDefault(); // ป้องกันการเพิ่ม space ใน input
    flipNumbers();
    return;
  }

  // ตรวจสอบว่าค่าที่ป้อนเป็นตัวเลขเท่านั้น
  if (event.type === "keydown") {
    // อนุญาตเฉพาะตัวเลข (0-9), backspace, delete, arrow keys, enter, tab
    const allowedKeys = [8, 9, 13, 37, 38, 39, 40, 46]; // backspace, tab, enter, arrows, delete
    // รองรับทั้งแถวบน (48-57) และ numeric keypad (96-105)
    const isNumberTopRow = event.keyCode >= 48 && event.keyCode <= 57; // 0-9 แถวบน
    const isNumberPad = event.keyCode >= 96 && event.keyCode <= 105; // 0-9 numeric keypad
    const isNumberKey = /^\d$/.test(event.key); // ตรวจสอบด้วย event.key (รองรับทุกประเภท)
    const isNumber = isNumberTopRow || isNumberPad || isNumberKey;
    const isAllowedKey = allowedKeys.includes(event.keyCode);

    if (!isNumber && !isAllowedKey) {
      event.preventDefault();
      return;
    }
  }

  // ตรวจสอบว่าค่าที่มีอยู่ใน input เป็นตัวเลขเท่านั้น
  if (value && !/^\d*$/.test(value)) {
    // ถ้ามีตัวอักษรที่ไม่ใช่ตัวเลข ให้ลบออก
    manualNumber.value = value.replace(/\D/g, "");
    return;
  }

  if (value.length >= 2) {
    addNumberToSelection(value.padStart(2, "0"));
    manualNumber.value = "";
  }
  if (event.keyCode === 13 || event.key === "Enter") {
    focusTopAmount();
  }
};

const handlePaste = (event) => {
  const pastedText = (event.clipboardData || window.clipboardData).getData(
    "text"
  );

  // ตรวจสอบว่าข้อมูลที่ paste เป็นตัวเลขเท่านั้น
  if (!/^\d*$/.test(pastedText)) {
    event.preventDefault();
    showMessage("กรุณา paste เฉพาะตัวเลขเท่านั้น", "error");
    return;
  }

  const numbers = pastedText.match(/\d{2}/g) || [];
  numbers.forEach((num) => addNumberToSelection(num));
  manualNumber.value = "";
};

// ฟังก์ชันตรวจสอบการป้อนข้อมูลตัวเลข
const validateNumberInput = () => {
  if (manualNumber.value && !/^\d*$/.test(manualNumber.value)) {
    // ถ้ามีตัวอักษรที่ไม่ใช่ตัวเลข ให้ลบออก
    manualNumber.value = manualNumber.value.replace(/\D/g, "");
    showMessage("กรุณาป้อนเฉพาะตัวเลขเท่านั้น", "warning");
  }
};

const addNumberToSelection = (number) => {
  const exists = selectedNumbers.value.find((n) => n.value === number);
  if (!exists) {
    selectedNumbers.value.push({
      value: number,
      selected: true,
      type: "manual",
    });
  }
};

const toggleNumber = (index) => {
  selectedNumbers.value[index].selected =
    !selectedNumbers.value[index].selected;
};

const addDoubleNumbers = () => {
  const doubles = ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"];
  doubles.forEach((num) => {
    const exists = selectedNumbers.value.find((n) => n.value === num);
    if (!exists) {
      selectedNumbers.value.push({
        value: num,
        selected: true,
        type: "double",
      });
    }
  });
};

const addBrotherNumbers = () => {
  const brothers = ["01", "12", "23", "34", "45", "56", "67", "78", "89", "90"];
  brothers.forEach((num) => {
    const exists = selectedNumbers.value.find((n) => n.value === num);
    if (!exists) {
      selectedNumbers.value.push({
        value: num,
        selected: true,
        type: "brother",
      });
    }
  });
};

const addSetNumbers = () => {
  // This would implement the "ปักหลัก" functionality
  showMessage("ฟีเจอร์ปักหลักจะพัฒนาในเร็วๆ นี้", "info");
};

const flipNumbers = () => {
  const selectedNums = selectedNumbers.value.filter(
    (n) => n.selected && n.type === "manual"
  );
  selectedNums.forEach((num) => {
    const digits = num.value.split("");
    if (digits[0] !== digits[1]) {
      const flipped = digits[1] + digits[0];
      const exists = selectedNumbers.value.find((n) => n.value === flipped);
      if (!exists) {
        selectedNumbers.value.push({
          value: flipped,
          selected: true,
          type: "flip",
        });
      }
    }
  });
};

const focusTopAmount = () => {
  // Focus on top amount input
  document.querySelector('input[type="number"]')?.focus();
};

const focusBottomAmount = () => {
  // Focus on bottom amount input
  const inputs = document.querySelectorAll('input[type="number"]');
  if (inputs.length > 1) inputs[1].focus();
};

const addToBill = () => {
  const selectedNums = selectedNumbers.value.filter((n) => n.selected);
  const top = parseInt(topAmount.value) || 0;
  const bottom = parseInt(bottomAmount.value) || 0;

  if (selectedNums.length === 0) {
    showMessage("กรุณาเลือกเลขที่จะแทง", "error");
    return;
  }

  if (top === 0 && bottom === 0) {
    showMessage("กรุณาใส่จำนวนเงินที่จะแทง", "error");
    return;
  }

  const totalTop = selectedNums.length * top;
  const totalBottom = selectedNums.length * bottom;
  const totalAmount = totalTop + totalBottom;

  const bill = {
    type: "2 ตัว",
    priceDisplay: `${top} x ${bottom}`,
    numbersDisplay: selectedNums.map((n) => n.value).join(", "),
    numbers: selectedNums.map((n) => n.value),
    topAmount: top,
    bottomAmount: bottom,
    totalAmount: totalAmount,
    betType: "2number",
  };

  currentBills.value.push(bill);

  // Clear selections
  selectedNumbers.value = [];
  topAmount.value = null;
  bottomAmount.value = null;
  manualNumber.value = "";

  showMessage("เพิ่มบิลแล้ว", "success");
};

// Methods for 3 ตัว betting
const handle3NumberInput = (event) => {
  const value = manual3Number.value;
  if (value.length >= 3) {
    add3NumberToSelection(value.padStart(3, "0"));
    manual3Number.value = "";
  }
  if (event.keyCode === 13) {
    focusStraight3Amount();
  }
};

const handle3Paste = (event) => {
  const pastedText = (event.clipboardData || window.clipboardData).getData(
    "text"
  );
  const numbers = pastedText.match(/\d{3}/g) || [];
  numbers.forEach((num) => add3NumberToSelection(num));
  manual3Number.value = "";
};

const add3NumberToSelection = (number) => {
  const exists = selected3Numbers.value.find((n) => n.value === number);
  if (!exists) {
    selected3Numbers.value.push({
      value: number,
      selected: true,
      type: "manual",
    });
  }
};

const toggle3Number = (index) => {
  selected3Numbers.value[index].selected =
    !selected3Numbers.value[index].selected;
};

const add3DoubleNumbers = () => {
  const triples = [
    "000",
    "111",
    "222",
    "333",
    "444",
    "555",
    "666",
    "777",
    "888",
    "999",
  ];
  triples.forEach((num) => {
    const exists = selected3Numbers.value.find((n) => n.value === num);
    if (!exists) {
      selected3Numbers.value.push({
        value: num,
        selected: true,
        type: "triple",
      });
    }
  });
};

const add3DoubleFront = () => {
  // เบิ้ลหน้า - เลขที่มีตัวแรกและตัวที่สองเหมือนกัน (AAB)
  const doubleFrontNumbers = [
    // 00X (9 ตัว)
    "001",
    "002",
    "003",
    "004",
    "005",
    "006",
    "007",
    "008",
    "009",
    // 11X (9 ตัว)
    "110",
    "112",
    "113",
    "114",
    "115",
    "116",
    "117",
    "118",
    "119",
    // 22X (9 ตัว)
    "220",
    "221",
    "223",
    "224",
    "225",
    "226",
    "227",
    "228",
    "229",
    // 33X (9 ตัว)
    "330",
    "331",
    "332",
    "334",
    "335",
    "336",
    "337",
    "338",
    "339",
    // 44X (9 ตัว)
    "440",
    "441",
    "442",
    "443",
    "445",
    "446",
    "447",
    "448",
    "449",
    // 55X (9 ตัว)
    "550",
    "551",
    "552",
    "553",
    "554",
    "556",
    "557",
    "558",
    "559",
    // 66X (9 ตัว)
    "660",
    "661",
    "662",
    "663",
    "664",
    "665",
    "667",
    "668",
    "669",
    // 77X (9 ตัว)
    "770",
    "771",
    "772",
    "773",
    "774",
    "775",
    "776",
    "778",
    "779",
    // 88X (9 ตัว)
    "880",
    "881",
    "882",
    "883",
    "884",
    "885",
    "886",
    "887",
    "889",
    // 99X (9 ตัว)
    "990",
    "991",
    "992",
    "993",
    "994",
    "995",
    "996",
    "997",
    "998",
  ];

  console.log(`🔢 Adding ${doubleFrontNumbers.length} เบิ้ลหน้า numbers`);

  doubleFrontNumbers.forEach((num) => {
    const exists = selected3Numbers.value.find((n) => n.value === num);
    if (!exists) {
      selected3Numbers.value.push({
        value: num,
        selected: true,
        type: "doublefront",
      });
    }
  });

  showMessage(
    `เพิ่มเลขเบิ้ลหน้า ${doubleFrontNumbers.length} ตัวแล้ว`,
    "success"
  );
};

const add3DoubleMiddle = () => {
  // ชุดหาม (เบิ้ลกลาง) - เลขที่มีตัวแรกและตัวสุดท้ายเหมือนกัน
  const doubleMiddleNumbers = [
    "121",
    "212",
    "131",
    "313",
    "141",
    "414",
    "151",
    "515",
    "161",
    "616",
    "171",
    "717",
    "181",
    "818",
    "191",
    "919",
    "101",
    "010",
    "232",
    "323",
    "242",
    "424",
    "252",
    "525",
    "262",
    "626",
    "272",
    "727",
    "282",
    "828",
    "292",
    "929",
    "202",
    "020",
    "343",
    "434",
    "353",
    "535",
    "363",
    "636",
    "373",
    "737",
    "383",
    "838",
    "393",
    "939",
    "303",
    "030",
    "454",
    "545",
    "464",
    "646",
    "474",
    "747",
    "484",
    "848",
    "494",
    "949",
    "404",
    "040",
    "565",
    "656",
    "575",
    "757",
    "585",
    "858",
    "595",
    "959",
    "505",
    "050",
    "676",
    "767",
    "686",
    "868",
    "696",
    "969",
    "606",
    "060",
    "787",
    "878",
    "797",
    "979",
    "707",
    "070",
    "898",
    "989",
    "808",
    "080",
    "909",
    "090",
  ];

  console.log(`🔢 Adding ${doubleMiddleNumbers.length} ชุดหาม numbers`);

  doubleMiddleNumbers.forEach((num) => {
    const exists = selected3Numbers.value.find((n) => n.value === num);
    if (!exists) {
      selected3Numbers.value.push({
        value: num,
        selected: true,
        type: "doublemiddle",
      });
    }
  });

  showMessage(
    `เพิ่มเลขชุดหาม ${doubleMiddleNumbers.length} ตัวแล้ว`,
    "success"
  );
};

const add3DoubleBack = () => {
  // เบิ้ลหลัง - เลขที่มีตัวที่สองและตัวสุดท้ายเหมือนกัน
  const doubleBackNumbers = [
    "211",
    "122",
    "311",
    "133",
    "411",
    "144",
    "511",
    "155",
    "611",
    "166",
    "711",
    "177",
    "811",
    "188",
    "911",
    "199",
    "011",
    "100",
    "322",
    "233",
    "422",
    "244",
    "522",
    "255",
    "622",
    "266",
    "722",
    "277",
    "822",
    "288",
    "922",
    "299",
    "022",
    "200",
    "433",
    "344",
    "533",
    "355",
    "633",
    "366",
    "733",
    "377",
    "833",
    "388",
    "933",
    "399",
    "033",
    "300",
    "544",
    "455",
    "644",
    "466",
    "744",
    "477",
    "844",
    "488",
    "944",
    "499",
    "044",
    "400",
    "655",
    "566",
    "755",
    "577",
    "855",
    "588",
    "955",
    "599",
    "055",
    "500",
    "766",
    "677",
    "866",
    "688",
    "966",
    "699",
    "066",
    "600",
    "877",
    "788",
    "977",
    "799",
    "077",
    "700",
    "988",
    "899",
    "088",
    "800",
    "099",
    "900",
  ];

  console.log(`🔢 Adding ${doubleBackNumbers.length} เบิ้ลหลัง numbers`);

  doubleBackNumbers.forEach((num) => {
    const exists = selected3Numbers.value.find((n) => n.value === num);
    if (!exists) {
      selected3Numbers.value.push({
        value: num,
        selected: true,
        type: "doubleback",
      });
    }
  });

  showMessage(
    `เพิ่มเลขเบิ้ลหลัง ${doubleBackNumbers.length} ตัวแล้ว`,
    "success"
  );
};

const flip3Numbers = () => {
  const selectedNums = selected3Numbers.value.filter(
    (n) => n.selected && n.type === "manual"
  );
  selectedNums.forEach((num) => {
    // Generate all permutations of 3 digits
    const digits = num.value.split("");
    const permutations = [
      digits[0] + digits[1] + digits[2],
      digits[0] + digits[2] + digits[1],
      digits[1] + digits[0] + digits[2],
      digits[1] + digits[2] + digits[0],
      digits[2] + digits[0] + digits[1],
      digits[2] + digits[1] + digits[0],
    ];

    // Remove duplicates and add to selection
    const uniquePermutations = [...new Set(permutations)];
    uniquePermutations.forEach((perm) => {
      if (perm !== num.value) {
        const exists = selected3Numbers.value.find((n) => n.value === perm);
        if (!exists) {
          selected3Numbers.value.push({
            value: perm,
            selected: true,
            type: "flip",
          });
        }
      }
    });
  });
};

const focusStraight3Amount = () => {
  // Focus on straight 3 amount input
};

const focusTod3Amount = () => {
  // Focus on tod 3 amount input
};

const add3ToBill = () => {
  const selectedNums = selected3Numbers.value.filter((n) => n.selected);
  const straight = parseInt(straight3Amount.value) || 0;
  const tod = parseInt(tod3Amount.value) || 0;

  if (selectedNums.length === 0) {
    showMessage("กรุณาเลือกเลขที่จะแทง", "error");
    return;
  }

  if (straight === 0 && tod === 0) {
    showMessage("กรุณาใส่จำนวนเงินที่จะแทง", "error");
    return;
  }

  const totalStraight = selectedNums.length * straight;
  const totalTod = selectedNums.length * tod;
  const totalAmount = totalStraight + totalTod;

  const bill = {
    type: "3 ตัว",
    priceDisplay: `${straight} x ${tod}`,
    numbersDisplay: selectedNums.map((n) => n.value).join(", "),
    numbers: selectedNums.map((n) => n.value),
    straightAmount: straight,
    todAmount: tod,
    totalAmount: totalAmount,
    betType: "3number",
  };

  currentBills.value.push(bill);

  // Clear selections
  selected3Numbers.value = [];
  straight3Amount.value = null;
  tod3Amount.value = null;
  manual3Number.value = "";

  showMessage("เพิ่มบิลแล้ว", "success");
};

// Methods for 6 กลับ betting
const handle6FlipNumberInput = (event) => {
  const value = manual6FlipNumber.value;
  if (value.length >= 3) {
    const number = value.padStart(3, "0");
    // เพิ่มเลขเดิมก่อน
    add6FlipNumberToSelection(number);
    // จากนั้นสร้างเลขกลับทันที
    generate6FlipNumbers(number);
    manual6FlipNumber.value = "";
  }
  if (event.keyCode === 13) {
    focusFlip6Amount();
  }
};

const handle6FlipPaste = (event) => {
  const pastedText = (event.clipboardData || window.clipboardData).getData(
    "text"
  );
  const numbers = pastedText.match(/\d{3}/g) || [];
  numbers.forEach((num) => {
    // เพิ่มเลขเดิมก่อน
    add6FlipNumberToSelection(num);
    // จากนั้นสร้างเลขกลับทันที
    generate6FlipNumbers(num);
  });
  manual6FlipNumber.value = "";
};

const add6FlipNumberToSelection = (number) => {
  const exists = selected6FlipNumbers.value.find((n) => n.value === number);
  if (!exists) {
    selected6FlipNumbers.value.push({
      value: number,
      selected: true,
      type: "manual",
    });
  }
};

const toggle6FlipNumber = (index) => {
  selected6FlipNumbers.value[index].selected =
    !selected6FlipNumbers.value[index].selected;
};

const generate6FlipNumbers = (originalNumber) => {
  // Generate all permutations of 3 digits (6 กลับ = 6 permutations)
  const digits = originalNumber.split("");
  const permutations = [
    digits[0] + digits[1] + digits[2], // Original
    digits[0] + digits[2] + digits[1], // Swap 2nd and 3rd
    digits[1] + digits[0] + digits[2], // Swap 1st and 2nd
    digits[1] + digits[2] + digits[0], // Rotate left
    digits[2] + digits[0] + digits[1], // Rotate right
    digits[2] + digits[1] + digits[0], // Reverse
  ];

  // Remove duplicates and add to selection (except original which is already added)
  const uniquePermutations = [...new Set(permutations)];
  uniquePermutations.forEach((perm) => {
    if (perm !== originalNumber) {
      const exists = selected6FlipNumbers.value.find((n) => n.value === perm);
      if (!exists) {
        selected6FlipNumbers.value.push({
          value: perm,
          selected: true,
          type: "flip",
        });
      }
    }
  });
};

const focusFlip6Amount = () => {
  // Focus on flip 6 amount input
};

const add6FlipToBill = () => {
  const selectedNums = selected6FlipNumbers.value.filter((n) => n.selected);
  const amount = parseInt(flip6Amount.value) || 0;

  if (selectedNums.length === 0) {
    showMessage("กรุณาเลือกเลขที่จะแทง", "error");
    return;
  }

  if (amount === 0) {
    showMessage("กรุณาใส่จำนวนเงินที่จะแทง", "error");
    return;
  }

  const totalAmount = selectedNums.length * amount;

  const bill = {
    type: "6 กลับ",
    priceDisplay: `${amount}`,
    numbersDisplay: selectedNums.map((n) => n.value).join(", "),
    numbers: selectedNums.map((n) => n.value),
    flipAmount: amount,
    totalAmount: totalAmount,
    betType: "6flip",
  };

  currentBills.value.push(bill);

  // Clear selections
  selected6FlipNumbers.value = [];
  flip6Amount.value = null;
  manual6FlipNumber.value = "";

  showMessage("เพิ่มบิลแล้ว", "success");
};

// Bill management methods
const editBill = (index) => {
  const bill = currentBills.value[index];
  if (!bill) return;

  // เปลี่ยนไปยัง tab แทงเร็ว
  selectedMainTab.value = "quick";

  // ตั้งค่าตามประเภทของบิล
  switch (bill.betType) {
    case "2number":
      // 2 ตัว
      selectedQuickBetType.value = "2tua";

      // ล้างข้อมูลเดิม
      selectedNumbers.value = [];
      topAmount.value = bill.topAmount;
      bottomAmount.value = bill.bottomAmount;
      manualNumber.value = "";

      // เลือกเลขตาม bill
      if (bill.numbers && Array.isArray(bill.numbers)) {
        bill.numbers.forEach((number) => {
          const exists = selectedNumbers.value.find((n) => n.value === number);
          if (!exists) {
            selectedNumbers.value.push({
              value: number,
              selected: true,
              type: "manual",
            });
          }
        });
      }
      break;

    case "3number":
      // 3 ตัว
      selectedQuickBetType.value = "3tua";

      // ล้างข้อมูลเดิม
      selected3Numbers.value = [];
      straight3Amount.value = bill.straightAmount;
      tod3Amount.value = bill.todAmount;
      manual3Number.value = "";

      // เลือกเลขตาม bill
      if (bill.numbers && Array.isArray(bill.numbers)) {
        bill.numbers.forEach((number) => {
          const exists = selected3Numbers.value.find((n) => n.value === number);
          if (!exists) {
            selected3Numbers.value.push({
              value: number,
              selected: true,
              type: "manual",
            });
          }
        });
      }
      break;

    case "6flip":
      // 6 กลับ
      selectedQuickBetType.value = "6flip";

      // ล้างข้อมูลเดิม
      selected6FlipNumbers.value = [];
      flip6Amount.value = bill.flipAmount;
      manual6FlipNumber.value = "";

      // เลือกเลขตาม bill
      if (bill.numbers && Array.isArray(bill.numbers)) {
        bill.numbers.forEach((number) => {
          const exists = selected6FlipNumbers.value.find(
            (n) => n.value === number
          );
          if (!exists) {
            selected6FlipNumbers.value.push({
              value: number,
              selected: true,
              type: "manual",
            });
          }
        });
      }
      break;

    case "19door":
      // รูด-19 ประตู
      selectedQuickBetType.value = "19door";

      // ล้างข้อมูลเดิม
      selected19DoorNumbers.value = [];
      door19TopAmount.value = bill.topAmount;
      door19BottomAmount.value = bill.bottomAmount;
      manual19DoorNumber.value = "";
      door19Type.value = bill.doorType || "door19";

      // เลือกเลขตาม bill
      if (bill.numbers && Array.isArray(bill.numbers)) {
        bill.numbers.forEach((number) => {
          const exists = selected19DoorNumbers.value.find(
            (n) => n.value === number
          );
          if (!exists) {
            selected19DoorNumbers.value.push({
              value: number,
              selected: true,
              type: "manual",
            });
          }
        });
      }
      break;

    case "3down":
      // 3 ล่าง
      selectedQuickBetType.value = "3down";

      // ล้างข้อมูลเดิม
      selected3DownNumbers.value = [];
      down3Amount.value = bill.downAmount;
      manual3DownNumber.value = "";

      // เลือกเลขตาม bill
      if (bill.numbers && Array.isArray(bill.numbers)) {
        bill.numbers.forEach((number) => {
          const exists = selected3DownNumbers.value.find(
            (n) => n.value === number
          );
          if (!exists) {
            selected3DownNumbers.value.push({
              value: number,
              selected: true,
              type: "manual",
            });
          }
        });
      }
      break;

    case "running":
      // เลขวิ่ง
      selectedQuickBetType.value = "running";

      // ล้างข้อมูลเดิม
      runningNumbers.value = [];
      runTopAmount.value = bill.topAmount;
      runBottomAmount.value = bill.bottomAmount;
      runInputNumber.value = "";

      // เลือกเลขตาม bill
      if (bill.numbers && Array.isArray(bill.numbers)) {
        bill.numbers.forEach((number) => {
          const exists = runningNumbers.value.find((n) => n.value === number);
          if (!exists) {
            runningNumbers.value.push({
              value: number,
              selected: true,
              type: "manual",
            });
          }
        });
      }
      break;

    default:
      showMessage("ไม่สามารถแก้ไขบิลประเภทนี้ได้", "error");
      return;
  }

  // ลบบิลเดิมออก
  currentBills.value.splice(index, 1);

  showMessage("นำข้อมูลมาแก้ไขแล้ว กรุณาตรวจสอบและบันทึกใหม่", "success");
};

const removeBill = (index) => {
  currentBills.value.splice(index, 1);
  showMessage("ลบบิลแล้ว", "info");
};

const clearAllBets = () => {
  currentBills.value = [];
  selectedNumbers.value = [];
  selected3Numbers.value = [];
  selected6FlipNumbers.value = [];
  selected19DoorNumbers.value = [];
  selected3DownNumbers.value = [];
  manualNumber.value = "";
  manual3Number.value = "";
  manual6FlipNumber.value = "";
  manual19DoorNumber.value = "";
  manual3DownNumber.value = "";
  topAmount.value = null;
  bottomAmount.value = null;
  straight3Amount.value = null;
  tod3Amount.value = null;
  flip6Amount.value = null;
  door19TopAmount.value = null;
  door19BottomAmount.value = null;
  down3Amount.value = null;
  betNote.value = "";
  tableNumbers.value = [];
  runningNumbers.value = [];
  // รีเซ็ตข้อมูลลูกค้า LINE OA
  selectedCustomer.value = null;
  selectedCustomerUsername.value = null;
  showMessage("ล้างข้อมูลทั้งหมดแล้ว", "info");
};

// Helper functions for preview table
const getBetTypeLabel = (betType) => {
  const typeLabels = {
    "2number": "2 ตัวบน",
    "3number": "3 ตัวบน",
    "6flip": "6 กลับ",
    "19door": "รูด-19 ประตู",
    "3down": "3 ล่าง",
    running: "เลขวิ่ง",
    win2number: "จับวิน 2 ตัว",
    win3number: "จับวิน 3 ตัว",
    win3tail: "จับวิน 3 ตัวจับสองหาง",
    "poy-2digit": "วางโพย (2 ตัว)",
    "poy-3digit": "วางโพย (3 ตัว)",
  };
  return typeLabels[betType] || betType;
};

const getBetAmount = (bill, betType) => {
  if (betType === "2number") {
    return (bill.topAmount || 0) + (bill.bottomAmount || 0);
  } else if (betType === "3number") {
    return (bill.straightAmount || 0) + (bill.todAmount || 0);
  } else if (betType === "6flip") {
    return bill.flipAmount || 0;
  } else if (betType === "19door") {
    return (bill.topAmount || 0) + (bill.bottomAmount || 0);
  } else if (betType === "3down") {
    return bill.downAmount || 0;
  } else if (betType === "running") {
    return (bill.topAmount || 0) + (bill.bottomAmount || 0);
  } else if (betType === "poy-2digit" || betType === "poy-3digit") {
    return (
      (bill.topAmount || 0) + (bill.bottomAmount || 0) + (bill.todAmount || 0)
    );
  }
  return bill.totalAmount || 0;
};

// Handler สำหรับเมื่อเปลี่ยนเรทจ่าย
const handlePayRateChange = (event) => {
  const selectedId = event.target.value || selectedPayRateId.value;
  console.log("🔄 Select changed, ID:", selectedId);

  // หา payRate ที่ถูกเลือกจาก payRates array โดยใช้ ID
  const selectedRate = payRates.value.find((rate) => rate._id === selectedId);

  if (selectedRate) {
    // อัพเดท selectedPayRate และ selectedPayRateId
    selectedPayRate.value = { ...selectedRate }; // สร้าง object ใหม่เพื่อ force reactivity
    selectedPayRateId.value = selectedId;
    payRateUpdateKey.value += 1; // เพิ่ม counter เพื่อ force re-render ตาราง
    console.log("🔄 Pay rate changed to:", selectedRate.name);
    console.log("📊 New rates:", selectedRate.rates);
    console.log("📊 New discounts:", selectedRate.discounts);
    console.log("📊 New limits:", selectedRate.limits);
  } else {
    console.warn("⚠️ Pay rate not found for ID:", selectedId);
  }

  // Force Vue to re-render
  nextTick(() => {
    console.log("✅ Pay rate updated, current:", selectedPayRate.value?.name);
  });
};

const getPayRate = (betType) => {
  if (!selectedPayRate.value) return "0.00";

  const rates = selectedPayRate.value.rates;
  const discounts = selectedPayRate.value.discounts;

  if (betType === "2digit" || betType === "2number") {
    return (rates?.twoDigitTop || 0).toFixed(2);
  } else if (betType === "3digit" || betType === "3number") {
    return (rates?.threeDigitTop || 0).toFixed(2);
  } else if (betType === "running") {
    return (rates?.runTop || 0).toFixed(2);
  }

  return "0.00";
};

const getDiscount = (betType) => {
  if (!selectedPayRate.value) return "0.00";

  const discounts = selectedPayRate.value.discounts;

  if (betType === "2digit" || betType === "2number") {
    return (discounts?.twoDigitTop || 0).toFixed(2);
  } else if (betType === "3digit" || betType === "3number") {
    return (discounts?.threeDigitTop || 0).toFixed(2);
  } else if (betType === "running") {
    return (discounts?.runTop || 0).toFixed(2);
  }

  return "0.00";
};

const getDiscountPercent = (betType) => {
  if (!selectedPayRate.value) return 0;

  const discounts = selectedPayRate.value.discounts;

  let discountValue = 0;

  // ใช้ค่าส่วนลดตามประเภทการแทงโดยตรง (ไม่ใช้ค่าเฉลี่ย)
  if (betType === "2digit" || betType === "2number") {
    // สำหรับ 2 ตัว ใช้ค่าส่วนลดของ 2 ตัวบน
    discountValue = discounts?.twoDigitTop || 0;
  } else if (betType === "3digit" || betType === "3number") {
    // สำหรับ 3 ตัว ใช้ค่าส่วนลดของ 3 ตัวบน
    discountValue = discounts?.threeDigitTop || 0;
  } else if (betType === "running") {
    // สำหรับวิ่ง ใช้ค่าส่วนลดของวิ่งบน
    discountValue = discounts?.runTop || 0;
  }

  // Debug: ตรวจสอบค่าที่ได้จากฐานข้อมูล
  console.log(`🔍 Discount for ${betType}:`, {
    rawValue: discountValue,
    type: typeof discountValue,
    discounts: discounts,
  });

  // แปลงให้เป็นทศนิยมเสมอสำหรับการคำนวณ
  // ถ้าค่าที่ได้ >= 1 แสดงว่าเป็นเปอร์เซ็นต์ (3) ต้องหาร 100
  // ถ้าค่าที่ได้ < 1 แสดงว่าเป็นทศนิยมแล้ว (0.03)
  if (discountValue >= 1) {
    return discountValue / 100; // 3 -> 0.03
  } else {
    return discountValue; // 0.03 -> 0.03
  }
};

const getDiscountPercentDisplay = (betType) => {
  if (!selectedPayRate.value) return "0";

  const discounts = selectedPayRate.value.discounts;
  let discountValue = 0;

  // ใช้ค่าส่วนลดตามประเภทการแทงโดยตรง (เหมือนกับ getDiscountPercent)
  if (betType === "2digit" || betType === "2number") {
    // สำหรับ 2 ตัว ใช้ค่าส่วนลดของ 2 ตัวบน
    discountValue = discounts?.twoDigitTop || 0;
  } else if (betType === "3digit" || betType === "3number") {
    // สำหรับ 3 ตัว ใช้ค่าส่วนลดของ 3 ตัวบน
    discountValue = discounts?.threeDigitTop || 0;
  } else if (betType === "running") {
    // สำหรับวิ่ง ใช้ค่าส่วนลดของวิ่งบน
    discountValue = discounts?.runTop || 0;
  }

  // Debug: ตรวจสอบค่าที่ได้จากฐานข้อมูล
  console.log(`🔍 getDiscountPercentDisplay for ${betType}:`, {
    rawValue: discountValue,
    type: typeof discountValue,
    discounts: discounts,
  });

  // ค่าที่ได้เป็นเปอร์เซ็นต์แล้ว (เช่น 3, 18)
  return discountValue.toFixed(2);
};

const getDiscountAmount = (betType, betAmount) => {
  if (!selectedPayRate.value || !betAmount) return "0.00";

  const discountPercent = getDiscountPercent(betType);
  // ถ้า discountPercent เป็น 0.03 (3%) จะได้ 0.03 * 200 = 6 บาท
  const discountAmount = betAmount * discountPercent;

  return discountAmount.toFixed(2);
};

// Methods for preview mode
const showBettingPreview = () => {
  // ตรวจสอบว่ามีข้อมูลที่จะแสดงหรือไม่
  if (totalPreviewAmount.value === 0) {
    showMessage("ไม่มีรายการที่เลือก กรุณาเลือกเลขและราคาก่อน", "error");
    return;
  }

  // เก็บหมายเหตุจากทุก tab
  previewNote.value = "";
  if (betNote.value) {
    previewNote.value += `แทงเร็ว: ${betNote.value}`;
  }
  if (table23Note.value) {
    if (previewNote.value) previewNote.value += " | ";
    previewNote.value += `2ตัว/3ตัว: ${table23Note.value}`;
  }

  // แสดงหน้า preview
  showPreview.value = true;

  // อัพเดต tab title
  updateTabTitleNow();
};

const goBackToEdit = () => {
  showPreview.value = false;
  showMessage("กลับไปหน้าแก้ไขแล้ว", "info");
};

const confirmSubmitBets = async () => {
  if (isSubmitting.value) return;

  isSubmitting.value = true;

  try {
    // เรียกใช้ฟังก์ชัน submit ที่มีอยู่แล้ว
    const response = await submitAllBets();

    // อัพเดท balance จาก API response (ถ้ามี)
    const userStore = useUserStore();
    if (response?.data?.newBalance !== undefined) {
      await userStore.updateBalance(response.data.newBalance);
      console.log(
        "✅ [confirmSubmitBets] Balance updated from response:",
        response.data.newBalance
      );
    } else if (response?.currentBalance !== undefined) {
      await userStore.updateBalance(response.currentBalance);
      console.log(
        "✅ [confirmSubmitBets] Balance updated from currentBalance:",
        response.currentBalance
      );
    } else {
      // ถ้า response ไม่มี balance ให้ดึงใหม่จาก API
      console.log("🔄 [confirmSubmitBets] Refreshing balance from API...");
      await userStore.refreshBalance();
    }

    // หลังบันทึกสำเร็จ
    showMessage("บันทึกการแทงสำเร็จ!", "success");

    // รีเฟรชรายการบิลล่าสุด
    console.log(
      "🔄 [confirmSubmitBets] กำลังเรียก fetchRecentBets() หลังจาก submit สำเร็จ"
    );
    await fetchRecentBets();
    console.log("✅ [confirmSubmitBets] fetchRecentBets() เสร็จสิ้น");

    // ล้างข้อมูลทั้งหมด
    clearAllBets();
    clear23Table();
    clearAllPoyBills();

    // กลับไปหน้าแก้ไข
    showPreview.value = false;
  } catch (error) {
    // แสดงข้อความ error จาก backend ถ้ามี
    const serverMsg =
      error?.data?.message ||
      error?.message ||
      "เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่";
    const detail = error?.data?.detail;
    console.error("Error submitting bets:", error?.data || error);
    if (detail && typeof detail === "object") {
      console.error("Detail:", detail);
      // ถ้ามีข้อมูลเครดิต ให้แจ้งเตือนแบบอ่านง่าย
      if (
        typeof detail.remainCredit !== "undefined" &&
        typeof detail.required !== "undefined"
      ) {
        showMessage(
          `${serverMsg} (เครดิตคงเหลือ: ${detail.remainCredit}, ต้องใช้: ${detail.required})`,
          "error"
        );
      } else {
        showMessage(serverMsg, "error");
      }
    } else {
      showMessage(serverMsg, "error");
    }
  } finally {
    isSubmitting.value = false;
  }
};

// ฟังก์ชันช่วย: คำนวณส่วนลดตามประเภทบิลที่ backend รองรับ
const computeDiscountFor = (betTypeLabel, amount) => {
  if (!amount || amount <= 0) return 0;
  let key = "2digit";
  if (betTypeLabel === "3บน" || betTypeLabel === "3ล่าง") key = "3digit";
  if (betTypeLabel === "วิ่งบน" || betTypeLabel === "วิ่งล่าง") key = "running";
  const percent = getDiscountPercent(key);
  return Math.max(0, amount * percent);
};

// ฟังก์ชันช่วย: แปลงบิลทั้งหมดเป็นรายการย่อยแบบปกติที่ backend ต้องการ
const buildBillsPayload = () => {
  const bills = [];

  // 1) From currentBills (แทงเร็วทั้งหมด)
  currentBills.value.forEach((bill) => {
    const numbers =
      Array.isArray(bill.numbers) && bill.numbers.length > 0
        ? bill.numbers
        : bill.number
        ? [bill.number]
        : [];

    // 2 ตัว
    if (bill.betType === "2number") {
      numbers.forEach((num) => {
        if (bill.topAmount > 0) {
          const discount = computeDiscountFor("2บน", bill.topAmount);
          bills.push({
            betType: "2บน",
            number: num,
            amount: bill.topAmount,
            discount,
            netAmount: bill.topAmount - discount,
          });
        }
        if (bill.bottomAmount > 0) {
          const discount = computeDiscountFor("2ล่าง", bill.bottomAmount);
          bills.push({
            betType: "2ล่าง",
            number: num,
            amount: bill.bottomAmount,
            discount,
            netAmount: bill.bottomAmount - discount,
          });
        }
      });
    }

    // 3 ตัว (รับเฉพาะตรงบนใน backend ปัจจุบัน)
    if (bill.betType === "3number") {
      numbers.forEach((num) => {
        if (bill.straightAmount > 0) {
          const discount = computeDiscountFor("3บน", bill.straightAmount);
          bills.push({
            betType: "3บน",
            number: num,
            amount: bill.straightAmount,
            discount,
            netAmount: bill.straightAmount - discount,
          });
        }
        // หมายเหตุ: โต๊ดยังไม่รองรับใน backend schema ปัจจุบัน จึงยังไม่ส่ง
      });
    }

    // 6 กลับ (นับเป็น 3 บน)
    if (bill.betType === "6flip") {
      numbers.forEach((num) => {
        if (bill.flipAmount > 0) {
          const discount = computeDiscountFor("3บน", bill.flipAmount);
          bills.push({
            betType: "3บน",
            number: num,
            amount: bill.flipAmount,
            discount,
            netAmount: bill.flipAmount - discount,
          });
        }
      });
    }

    // รูด/19 ประตู -> 2 บน/2 ล่าง
    if (bill.betType === "19door") {
      numbers.forEach((num) => {
        if (bill.topAmount > 0) {
          const discount = computeDiscountFor("2บน", bill.topAmount);
          bills.push({
            betType: "2บน",
            number: num,
            amount: bill.topAmount,
            discount,
            netAmount: bill.topAmount - discount,
          });
        }
        if (bill.bottomAmount > 0) {
          const discount = computeDiscountFor("2ล่าง", bill.bottomAmount);
          bills.push({
            betType: "2ล่าง",
            number: num,
            amount: bill.bottomAmount,
            discount,
            netAmount: bill.bottomAmount - discount,
          });
        }
      });
    }

    // 3 ล่าง
    if (bill.betType === "3down") {
      numbers.forEach((num) => {
        if (bill.downAmount > 0) {
          const discount = computeDiscountFor("3ล่าง", bill.downAmount);
          bills.push({
            betType: "3ล่าง",
            number: num,
            amount: bill.downAmount,
            discount,
            netAmount: bill.downAmount - discount,
          });
        }
      });
    }

    // เลขวิ่ง (แยกบน/ล่าง)
    if (bill.betType === "running") {
      const tel =
        Array.isArray(numbers) && numbers.length > 0
          ? numbers
          : bill.number
          ? [bill.number]
          : [];
      tel.forEach((num) => {
        if (bill.topAmount > 0) {
          const discount = computeDiscountFor("วิ่งบน", bill.topAmount);
          bills.push({
            betType: "วิ่งบน",
            number: num,
            amount: bill.topAmount,
            discount,
            netAmount: bill.topAmount - discount,
          });
        }
        if (bill.bottomAmount > 0) {
          const discount = computeDiscountFor("วิ่งล่าง", bill.bottomAmount);
          bills.push({
            betType: "วิ่งล่าง",
            number: num,
            amount: bill.bottomAmount,
            discount,
            netAmount: bill.bottomAmount - discount,
          });
        }
      });
    }
  });

  // 2) From table23Numbers (ตาราง 2/3 ตัว)
  table23Numbers.value.forEach((row) => {
    const num = row.number;
    if (!num) return;
    if (num.length === 2) {
      const top = parseInt(row.topAmount) || 0;
      const bottom = parseInt(row.bottomAmount) || 0;
      if (top > 0) {
        const discount = computeDiscountFor("2บน", top);
        bills.push({
          betType: "2บน",
          number: num,
          amount: top,
          discount,
          netAmount: top - discount,
        });
      }
      if (bottom > 0) {
        const discount = computeDiscountFor("2ล่าง", bottom);
        bills.push({
          betType: "2ล่าง",
          number: num,
          amount: bottom,
          discount,
          netAmount: bottom - discount,
        });
      }
    } else if (num.length === 3) {
      const straight = parseInt(row.topAmount) || 0; // ใช้ช่องบนเป็น 3 บน
      if (straight > 0) {
        const discount = computeDiscountFor("3บน", straight);
        bills.push({
          betType: "3บน",
          number: num,
          amount: straight,
          discount,
          netAmount: straight - discount,
        });
      }
      // หมายเหตุ: tosAmount (โต๊ด) ยังไม่ส่ง เพราะ backend ยังไม่รองรับ
    }
  });

  // 3) From poyBills (วางโพย)
  poyBills.value.forEach((bill) => {
    const numbers = Array.isArray(bill.numbers) ? bill.numbers : [];
    numbers.forEach((num) => {
      if (bill.type.includes("3 ตัว")) {
        // 3 ตัว: ใช้ topAmount เป็น 3 บน (โต๊ดยังไม่ส่ง)
        if (bill.topAmount > 0) {
          const discount = computeDiscountFor("3บน", bill.topAmount);
          bills.push({
            betType: "3บน",
            number: num,
            amount: bill.topAmount,
            discount,
            netAmount: bill.topAmount - discount,
          });
        }
      } else {
        // 2 ตัว: บน/ล่าง
        if (bill.topAmount > 0) {
          const discount = computeDiscountFor("2บน", bill.topAmount);
          bills.push({
            betType: "2บน",
            number: num,
            amount: bill.topAmount,
            discount,
            netAmount: bill.topAmount - discount,
          });
        }
        if (bill.bottomAmount > 0) {
          const discount = computeDiscountFor("2ล่าง", bill.bottomAmount);
          bills.push({
            betType: "2ล่าง",
            number: num,
            amount: bill.bottomAmount,
            discount,
            netAmount: bill.bottomAmount - discount,
          });
        }
      }
    });
  });

  return bills;
};

// ฟังก์ชันช่วย: แปลง betType จาก format เดิมเป็น format ที่ใช้ใน page.tsx
const convertBetTypeToPageFormat = (betType) => {
  const typeMap = {
    "2บน": "2-digit-top",
    "2ล่าง": "2-digit-under",
    "3บน": "3-digit-top",
    "3ล่าง": "3-digit-tod", // ใช้ 3-digit-tod สำหรับ 3 ล่าง
    วิ่งบน: "run-top",
    วิ่งล่าง: "run-under",
  };
  return typeMap[betType] || betType;
};

// ฟังก์ชันช่วย: แปลง betType เป็น category
const getCategoryFromBetType = (betType) => {
  if (betType.includes("2")) return "2-digit";
  if (betType.includes("3")) return "3-digit";
  if (betType.includes("วิ่ง") || betType.includes("run")) return "run";
  return "2-digit"; // default
};

// ฟังก์ชันช่วย: แปลง betType เป็น label ภาษาไทย
const getLabelFromBetType = (betType) => {
  const labelMap = {
    "2บน": "2 ตัวบน",
    "2ล่าง": "2 ตัวล่าง",
    "3บน": "3 ตัวตรง",
    "3ล่าง": "3 ตัวโต๊ด",
    วิ่งบน: "วิ่งบน",
    วิ่งล่าง: "วิ่งล่าง",
  };
  return labelMap[betType] || betType;
};

// ฟังก์ชันช่วย: ดึงอัตราจ่าย (rate) ตามประเภทการแทง
const getRateForBetType = (betType) => {
  // ค่า default rates (ควรดึงจาก API หรือ payRate ในภายหลัง)
  const defaultRates = {
    "2บน": 90,
    "2ล่าง": 90,
    "3บน": 900,
    "3ล่าง": 120,
    วิ่งบน: 3.2,
    วิ่งล่าง: 4.2,
  };
  return defaultRates[betType] || 90;
};

// ฟังก์ชันช่วย: แปลงวันที่สำหรับ API (format: YYYY-MM-DD)
const formatDrawDateForAPI = () => {
  // ถ้ามี lottoData.closeAt ให้ใช้วันที่นั้น
  if (lottoData.value?.closeAt) {
    try {
      const date = new Date(lottoData.value.closeAt);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split("T")[0];
      }
    } catch {}
  }

  // ถ้ามี drawDate
  if (lottoData.value?.drawDate) {
    try {
      const date = new Date(lottoData.value.drawDate);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split("T")[0];
      }
    } catch {}
  }

  // fallback ไปใช้วันที่ปัจจุบัน
  return new Date().toISOString().split("T")[0];
};

// ฟังก์ชันรวมการ submit ทั้งหมด (เรียก API จริง)
// ใช้ format เดียวกับ page.tsx (betService.createBet)
const submitAllBets = async () => {
  const bills = buildBillsPayload();

  if (!bills || bills.length === 0) {
    throw new Error("ไม่มีรายการสำหรับบันทึก");
  }

  // ดึงข้อมูลผู้ใช้
  const userStore = useUserStore();
  const userId = userStore.user?.id;
  if (!userId) {
    throw new Error("ไม่พบข้อมูลผู้ใช้ กรุณาเข้าสู่ระบบใหม่");
  }

  // ดึงข้อมูลหวย
  const lotteryId = lottoData.value?.id || props.periodId;
  const lotteryName = lottoData.value?.lottoName || "หวยไม่ทราบชื่อ";
  const drawDate = formatDrawDateForAPI();

  // แปลง bills เป็น items format (ตรงกับ page.tsx)
  const items = bills.map((bill) => {
    const type = convertBetTypeToPageFormat(bill.betType);
    const category = getCategoryFromBetType(bill.betType);
    const label = getLabelFromBetType(bill.betType);
    const rate = getRateForBetType(bill.betType);
    const amount = bill.amount || 0; // ใช้ amount โดยตรง (จำนวนเต็มที่กรอก)
    const potentialWinning = amount * rate;

    return {
      type,
      number: bill.number,
      amount,
      category,
      label,
      potentialWinning,
      rate,
    };
  });

  // คำนวณยอดรวม
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
  const potentialWinnings = items.reduce(
    (sum, item) => sum + item.potentialWinning,
    0
  );

  // สร้าง payload ตาม format ของ page.tsx
  const payload = {
    userId,
    lotteryId: lotteryId.toString(),
    lotteryName,
    drawDate,
    items,
    totalAmount,
    potentialWinnings,
    // เพิ่ม username ของลูกค้า LINE OA (ถ้ามี)
    customerUsername: selectedCustomerUsername.value || null,
    // เพิ่ม note (หมายเหตุ) จาก betNote
    note: betNote.value || "",
  };

  console.log("🚀 ส่งข้อมูลการแทงหวยไปยัง backend:", payload);
  console.log("🔍 Debug customerUsername:", {
    selectedCustomerUsername: selectedCustomerUsername.value,
    hasSelectedCustomer: !!selectedCustomer.value,
    selectedCustomerData: selectedCustomer.value
      ? {
          username: selectedCustomer.value.username,
          name: selectedCustomer.value.name,
          id: selectedCustomer.value.id,
        }
      : null,
  });

  // เรียก API ผ่าน betService (format เดียวกับ page.tsx)
  const response = await betService.createBet(payload);

  if (!response?.success) {
    throw new Error(response?.message || "บันทึกไม่สำเร็จ");
  }

  return response;
};

const submitBets = () => {
  showBettingPreview();
};

// Table betting methods
const addToTable = () => {
  if (!tableInputNumber.value) return;

  const newRow = {
    number: tableInputNumber.value,
    topAmount: parseInt(tableTopAmount.value) || 0,
    bottomAmount: parseInt(tableBottomAmount.value) || 0,
    todAmount: parseInt(tableTodAmount.value) || 0,
  };

  tableNumbers.value.push(newRow);

  // Clear inputs
  tableInputNumber.value = "";
  tableTopAmount.value = null;
  tableBottomAmount.value = null;
  tableTodAmount.value = null;
};

const flipTableNumbers = () => {
  tableNumbers.value.forEach((row) => {
    if (row.number.length === 2) {
      const digits = row.number.split("");
      if (digits[0] !== digits[1]) {
        const flipped = digits[1] + digits[0];
        const exists = tableNumbers.value.find((r) => r.number === flipped);
        if (!exists) {
          tableNumbers.value.push({
            number: flipped,
            topAmount: row.topAmount,
            bottomAmount: row.bottomAmount,
            todAmount: row.todAmount,
          });
        }
      }
    }
  });
};

const copyTopAmount = () => {
  if (tableNumbers.value.length > 0) {
    const amount = tableNumbers.value[tableNumbers.value.length - 1].topAmount;
    tableTopAmount.value = amount;
  }
};

const copyBottomAmount = () => {
  if (tableNumbers.value.length > 0) {
    const amount =
      tableNumbers.value[tableNumbers.value.length - 1].bottomAmount;
    tableBottomAmount.value = amount;
  }
};

const copyTodAmount = () => {
  if (tableNumbers.value.length > 0) {
    const amount = tableNumbers.value[tableNumbers.value.length - 1].todAmount;
    tableTodAmount.value = amount;
  }
};

const clearTable = () => {
  tableNumbers.value = [];
  tableInputNumber.value = "";
  tableTopAmount.value = null;
  tableBottomAmount.value = null;
  tableTodAmount.value = null;
};

const submitTable = () => {
  showMessage("บันทึกตารางสำเร็จ!", "success");
  clearTable();
};

// Running numbers methods (moved to avoid duplication)

// Modal methods
const showBetDetail = (betId) => {
  betDetailContent.value = `<div class="p-4"><p>รายละเอียดบิล ID: ${betId}</p><p>ฟีเจอร์นี้จะพัฒนาในเร็วๆ นี้</p></div>`;
  showBetDetailModal.value = true;
};

const closeBetDetailModal = () => {
  showBetDetailModal.value = false;
  betDetailContent.value = "";
};

const printBill = () => {
  window.print();
};

const deleteBet = (betId) => {
  deletingBetId.value = betId;
  showDeleteModal.value = true;
};

const closeDeleteModal = () => {
  showDeleteModal.value = false;
  deletingBetId.value = null;
};

const confirmDeleteBet = () => {
  // Simulate bet deletion
  showMessage("ลบบิลสำเร็จ!", "success");
  closeDeleteModal();
};

// Line OA Customers Modal methods
const openLineOACustomersPopup = async () => {
  // รีเซ็ตการเลือกลูกค้าเมื่อเปิด modal ใหม่
  selectedCustomer.value = null;
  selectedCustomerUsername.value = null;
  showLineOACustomersModal.value = true;
  await fetchLineOACustomers();
};

const closeLineOACustomersModal = () => {
  showLineOACustomersModal.value = false;
  lineOACustomers.value = [];
  selectedCustomer.value = null; // รีเซ็ตการเลือกเมื่อปิด modal
  // ไม่รีเซ็ต selectedCustomerUsername เพราะอาจจะมีการเลือก customer แล้ว
  // selectedCustomerUsername จะถูกรีเซ็ตเมื่อ clearAllBets หรือเมื่อเปิด modal ใหม่
};

// เลือกลูกค้า
const selectCustomer = (customer) => {
  selectedCustomer.value = customer;
  selectedCustomerUsername.value = customer.username; // เก็บ username สำหรับบันทึกใน lotto_bills
  console.log("🔍 Debug selectCustomer:", {
    customer: customer,
    username: customer.username,
    selectedCustomerUsername: selectedCustomerUsername.value,
  });
};

// เลือกลูกค้าและปิด modal
const selectCustomerAndClose = () => {
  if (!selectedCustomer.value) {
    showMessage("กรุณาเลือกลูกค้าก่อน", "error");
    return;
  }

  // เก็บ username ไว้ก่อนปิด modal (สำคัญมาก!)
  const savedUsername =
    selectedCustomerUsername.value || selectedCustomer.value.username;

  // แสดงชื่อลูกค้าใน input field
  betNote.value =
    selectedCustomer.value.name || selectedCustomer.value.username || "";

  showMessage(
    `เลือกลูกค้า: ${
      selectedCustomer.value.name || selectedCustomer.value.username
    } แล้ว`,
    "success"
  );

  // ปิด modal (จะรีเซ็ต selectedCustomer แต่ไม่รีเซ็ต selectedCustomerUsername)
  showLineOACustomersModal.value = false;
  lineOACustomers.value = [];
  selectedCustomer.value = null; // รีเซ็ตการเลือกเมื่อปิด modal

  // เก็บ username ไว้ (ไม่รีเซ็ต)
  selectedCustomerUsername.value = savedUsername;
};

const fetchLineOACustomers = async () => {
  try {
    isLoadingLineOACustomers.value = true;
    lineOACustomers.value = [];

    const userStore = useUserStore();
    const currentUser = userStore.user;

    if (!currentUser || !currentUser.id) {
      showMessage("ไม่พบข้อมูลผู้ใช้ กรุณาเข้าสู่ระบบใหม่", "error");
      closeLineOACustomersModal();
      return;
    }

    const token =
      userStore.token ||
      (process.client ? localStorage.getItem("token") : null);
    if (!token) {
      showMessage("ไม่พบ token กรุณาเข้าสู่ระบบใหม่", "error");
      closeLineOACustomersModal();
      return;
    }

    // 1. ดึงข้อมูล user ปัจจุบันเพื่อหา parent
    let currentUserData;
    try {
      const currentUserResponse = await $fetch(
        `${API_BASE_URL}/api/users/${currentUser.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // จัดการ response format ที่แตกต่างกัน
      if (currentUserResponse && currentUserResponse._id) {
        currentUserData = currentUserResponse;
      } else if (currentUserResponse && currentUserResponse.data) {
        currentUserData = currentUserResponse.data;
      } else if (currentUserResponse && currentUserResponse.user) {
        currentUserData = currentUserResponse.user;
      } else {
        currentUserData = currentUserResponse;
      }
    } catch (error) {
      console.error("Error fetching current user:", error);
      // ถ้าไม่สามารถดึงข้อมูลได้ ให้ใช้ข้อมูลจาก store
      currentUserData = currentUser;
    }

    const parentIdRaw = currentUserData?.parent || currentUserData?.parentId;

    if (!parentIdRaw) {
      showMessage("ไม่พบ parent ของผู้ใช้", "info");
      return;
    }

    // แปลง parentId เป็น string (ถ้าเป็น object ให้ดึง _id หรือ id)
    let parentId = parentIdRaw;
    if (typeof parentIdRaw === "object" && parentIdRaw !== null) {
      parentId = parentIdRaw._id || parentIdRaw.id || String(parentIdRaw);
    } else {
      parentId = String(parentIdRaw);
    }

    // 2. ใช้ API ใหม่ที่รองรับ parent parameter เพื่อดึง users ที่มี parent เดียวกัน
    // และสนทนาไม่เกิน 2 ชั่วโมงที่ผ่านมา พร้อมกรองเฉพาะที่มี credit
    try {
      const chatMessagesResponse = await $fetch(
        `${API_BASE_URL}/api/chat-messages?parent=${encodeURIComponent(
          parentId
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // ตรวจสอบ response format
      if (chatMessagesResponse && chatMessagesResponse.success) {
        const customers = chatMessagesResponse.data || [];

        // จัดเรียงตาม credit (มากไปน้อย)
        customers.sort((a, b) => {
          return (b.credit || 0) - (a.credit || 0);
        });

        // แปลงข้อมูลเป็น format ที่ต้องการ
        lineOACustomers.value = customers.map((customer) => ({
          id: customer.lineUserId || customer.userName,
          username: customer.lineUserId || customer.userName,
          name: customer.Name || customer.userName || customer.lineUserId,
          imageUrl: customer.imageUrl || null,
          remainCredit: customer.credit || 0,
        }));
      } else {
        lineOACustomers.value = [];
      }
    } catch (error) {
      console.error("Error fetching line OA customers:", error);
      // ถ้า API ใหม่ไม่ทำงาน ให้ลองใช้วิธีเดิม
      try {
        // Fallback: ใช้วิธีเดิม
        const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

        const chatMessagesResponse = await $fetch(
          `${API_BASE_URL}/api/chat-messages?startDate=${twoHoursAgo.toISOString()}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ).catch(() => null);

        const usersResponse = await $fetch(
          `${API_BASE_URL}/api/users?parent=${encodeURIComponent(parentId)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ).catch(() => null);

        // ประมวลผลแบบเดิม (fallback)
        let activeUserIds = new Set();
        if (chatMessagesResponse && chatMessagesResponse.messages) {
          chatMessagesResponse.messages.forEach((msg) => {
            if (msg.userId) activeUserIds.add(msg.userId.toString());
            if (msg.lineUserId) activeUserIds.add(msg.lineUserId);
          });
        }

        let users = [];
        if (usersResponse && usersResponse.success && usersResponse.users) {
          users = usersResponse.users;
        } else if (Array.isArray(usersResponse)) {
          users = usersResponse;
        }

        const filteredCustomers = users
          .filter((user) => {
            const userId = (user.id || user._id || "").toString();
            const username = user.username || "";
            const hasActiveChat =
              activeUserIds.has(userId) || activeUserIds.has(username);
            const hasCredit =
              (user.remainCredit && user.remainCredit > 0) ||
              (user.totalCredit && user.totalCredit > 0);
            return hasActiveChat && hasCredit;
          })
          .sort((a, b) => (b.remainCredit || 0) - (a.remainCredit || 0));

        lineOACustomers.value = filteredCustomers.map((user) => ({
          id: user.id || user._id,
          username: user.username,
          name: user.name || user.username,
          remainCredit: user.remainCredit || 0,
        }));
      } catch (fallbackError) {
        console.error("Fallback method also failed:", fallbackError);
        showMessage("ไม่สามารถดึงข้อมูลลูกค้าได้", "error");
        lineOACustomers.value = [];
      }
    }

    if (lineOACustomers.value.length === 0) {
      showMessage(
        "ไม่พบลูกค้าที่มีประวัติการสนทนาในช่วง 2 ชั่วโมงที่ผ่านมา",
        "info"
      );
    }
  } catch (error) {
    console.error("Error fetching line OA customers:", error);
    showMessage(
      "เกิดข้อผิดพลาดในการดึงข้อมูลลูกค้า: " +
        (error.message || "Unknown error"),
      "error"
    );
  } finally {
    isLoadingLineOACustomers.value = false;
  }
};

const handleShowAllBets = () => {
  console.log('🖱️ ปุ่ม "แสดงรายการทั้งหมด" ถูกคลิก!');
  showAllBets();
};

const showAllBets = async () => {
  // Log ทันทีเมื่อฟังก์ชันถูกเรียก (เพื่อยืนยันว่าฟังก์ชันทำงาน)
  console.log("=".repeat(80));
  console.log(
    "🔥 showAllBets() ถูกเรียกแล้ว!",
    new Date().toLocaleString("th-TH")
  );
  console.log("=".repeat(80));

  const functionName = "showAllBets";
  const startTime = performance.now();

  console.log(`[${functionName}] 🚀 เริ่มต้นฟังก์ชัน`, {
    timestamp: new Date().toISOString(),
    functionName,
    startTime,
  });

  try {
    showMessage("กำลังโหลดรายการทั้งหมด...", "info");

    // ดึงรายการทั้งหมด (เพิ่ม limit)
    const userStore = useUserStore();
    const userId = userStore.user?.id;

    console.log(`[${functionName}] 📊 ตรวจสอบ userId`, {
      hasUserStore: !!userStore,
      userId: userId,
      hasUser: !!userStore.user,
    });

    if (!userId) {
      console.warn(`[${functionName}] ⚠️ ไม่พบ userId`, {
        userStore: userStore,
        user: userStore.user,
      });
      showMessage("ไม่พบข้อมูลผู้ใช้", "error");
      return;
    }

    const apiUrl = `https://api.ultra7.uk/api/bets/user/${userId}?page=1&limit=100`;
    console.log(`[${functionName}] 📡 กำลังเรียก API getUserBets`, {
      userId,
      page: 1,
      limit: 100,
      apiUrl,
    });

    // ดึงรายการทั้งหมด (100 รายการ)
    const response = await betService.getUserBets(userId, 1, 100);

    const apiCallTime = performance.now() - startTime;
    console.log(`[${functionName}] ✅ รับ response จาก API แล้ว`, {
      responseTime: `${apiCallTime.toFixed(2)}ms`,
      hasResponse: !!response,
      hasSuccess: response?.success,
      hasData: !!response?.data,
      hasBets: !!response?.data?.bets,
      betsCount: response?.data?.bets?.length || 0,
      fullResponse: response,
    });

    if (response?.success && response?.data?.bets) {
      console.log(
        `[${functionName}] 🔄 เริ่มแปลงข้อมูล bets เป็น format ของตาราง`,
        {
          betsCount: response.data.bets.length,
          firstBet: response.data.bets[0],
        }
      );

      // แปลงข้อมูลเหมือนกับ fetchRecentBets
      const transformedBets = response.data.bets.map((bet, index) => {
        const transformed = {
          id: bet._id || bet.id,
          time: bet.createdAt
            ? new Date(bet.createdAt).toLocaleString("th-TH", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            : new Date().toLocaleString("th-TH"),
          lotto_name: (() => {
            const lotteryNameRaw = bet.lotteryName || bet.lottery_name;
            if (!lotteryNameRaw) return "ไม่ระบุ";

            if (Array.isArray(lotteryNameRaw)) {
              const nameObj =
                lotteryNameRaw.find((n) => n && (n.th || n.en)) ||
                lotteryNameRaw[0];
              return nameObj?.th || nameObj?.en || nameObj || "ไม่ระบุ";
            } else if (
              typeof lotteryNameRaw === "object" &&
              lotteryNameRaw !== null
            ) {
              return lotteryNameRaw.th || lotteryNameRaw.en || "ไม่ระบุ";
            } else {
              return lotteryNameRaw;
            }
          })(),
          reference: bet.betId || bet._id || bet.id || "N/A",
          items_count: bet.itemsCount || bet.items?.length || 0,
          total_amount: bet.totalAmount || bet.total_amount || 0,
          can_delete: bet.status === "pending" || bet.status === "active",
          status: bet.status || "unknown",
        };

        // Log แต่ละ bet ที่แปลง (เฉพาะ 3 ตัวแรกเพื่อไม่ให้ log เยอะเกินไป)
        if (index < 3) {
          console.debug(`[${functionName}] 📝 แปลง bet #${index + 1}`, {
            originalBet: bet,
            transformedBet: transformed,
          });
        }

        return transformed;
      });

      console.log(`[${functionName}] ✅ แปลงข้อมูลสำเร็จ`, {
        transformedCount: transformedBets.length,
        sampleTransformed: transformedBets.slice(0, 3),
      });

      recentBets.value = transformedBets;

      const totalTime = performance.now() - startTime;
      console.log(`[${functionName}] 🎉 ส่งมอบข้อมูลให้ตารางสำเร็จ`, {
        totalTime: `${totalTime.toFixed(2)}ms`,
        finalCount: recentBets.value.length,
      });

      showMessage(
        `แสดงรายการทั้งหมด ${recentBets.value.length} รายการ`,
        "success"
      );
    } else {
      console.warn(`[${functionName}] ⚠️ Response ไม่มีข้อมูล bets`, {
        response,
        success: response?.success,
        data: response?.data,
        message: response?.message,
      });
      showMessage("ไม่พบรายการบิล", "info");
    }
  } catch (error) {
    const userStore = useUserStore();
    const totalTime = performance.now() - startTime;
    console.error(`[${functionName}] ❌ เกิดข้อผิดพลาด`, {
      error: {
        message: error?.message,
        stack: error?.stack,
        name: error?.name,
        response: error?.response,
        data: error?.data,
      },
      totalTime: `${totalTime.toFixed(2)}ms`,
      userId: userStore?.user?.id,
    });

    showMessage("เกิดข้อผิดพลาดในการดึงข้อมูล", "error");
  }
};

const showMessage = (text, type) => {
  message.value = { text, type };
  setTimeout(() => {
    message.value = { text: "", type: "" };
  }, 3000);
};

// Debug functions
const toggleDebug = () => {
  showDebugInfo.value = !showDebugInfo.value;
  console.log("🔧 Debug mode toggled:", showDebugInfo.value);
};

// ฟังก์ชันดู logs
const viewLogs = () => {
  const logs = getLogsFromStorage();
  console.log("📋 Logs ทั้งหมด:", logs);
  console.log(`📊 จำนวน logs: ${logs.length}`);

  // แสดง logs ใน console แยกตาม level
  logs.forEach((log, index) => {
    const time = new Date(log.timestamp).toLocaleString("th-TH");
    const levelColor =
      log.level === "error"
        ? "🔴"
        : log.level === "warn"
        ? "🟡"
        : log.level === "debug"
        ? "🔵"
        : "⚪";

    console.log(
      `${levelColor} [${index + 1}] ${time} [${log.level.toUpperCase()}] ${
        log.functionName || ""
      }: ${log.message}`,
      log.data || ""
    );
  });

  showMessage(`แสดง logs ทั้งหมด ${logs.length} รายการ ใน console`, "info");
};

// ฟังก์ชัน export logs เป็นไฟล์
const exportLogs = () => {
  exportLogsToFile();
  showMessage("Export logs เรียบร้อย ตรวจสอบไฟล์ที่ดาวน์โหลด", "success");
};

// ฟังก์ชันล้าง logs
const clearAllLogs = () => {
  if (confirm("คุณต้องการล้าง logs ทั้งหมดหรือไม่?")) {
    clearLogs();
    showMessage("ล้าง logs เรียบร้อยแล้ว", "success");
  }
};

// Lifecycle
let timeUpdateInterval;
let sessionCheckInterval;

onMounted(async () => {
  // console.log("=".repeat(100));
  // console.log("🎬 BettingInterface Component กำลัง mount!");
  // console.log("=".repeat(100));

  // Initialize user store
  const userStore = useUserStore();
  userStore.initializeAuth();

  // console.log("🔐 User store initialized:", {
  //   isLoggedIn: userStore.isLoggedIn,
  //   hasToken: !!userStore.token,
  //   hasUser: !!userStore.user,
  //   userId: userStore.user?.id,
  // });

  // ดึง token จาก store หรือ localStorage
  const token =
    userStore.token || (process.client ? localStorage.getItem("token") : null);

  // โหลดข้อมูล PayRates และ LottoGroups แบบ parallel
  // ส่ง token ไปให้ fetchPayRates เพื่อหลีกเลี่ยงปัญหา initialization
  await Promise.all([fetchPayRates(token), fetchLottoGroups()]);

  // จากนั้นโหลดข้อมูล Lotto
  await fetchLottoData();

  // โหลดรายการบิลล่าสุด
  // console.log("🚀 [onMounted] กำลังเรียก fetchRecentBets()");
  await fetchRecentBets();
  // console.log("✅ [onMounted] fetchRecentBets() เสร็จสิ้น");

  // Update current time every second for real-time countdown
  timeUpdateInterval = setInterval(() => {
    currentTime.value = new Date();
  }, 1000);

  // ตรวจสอบ session เป็นระยะทุก 5 นาที
  if (process.client) {
    sessionCheckInterval = setInterval(() => {
      if (!document.hidden) {
        const userStore = useUserStore();
        // ตรวจสอบ token validity
        if (!userStore.checkTokenBeforeApi()) {
          console.warn("⚠️ Session expired during periodic check");
          // handleUnauthorized จะทำการ logout และ redirect ให้
          userStore.handleUnauthorized();
          if (process.client) {
            alert("⚠️ Session หมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่");
          }
        }
      }
    }, 5 * 60 * 1000); // ทุก 5 นาที
  }

  console.log("✅ [onMounted] Component mounted เสร็จสิ้น");
});

onUnmounted(() => {
  if (timeUpdateInterval) {
    clearInterval(timeUpdateInterval);
  }
  // Cleanup session check interval if exists
  if (sessionCheckInterval) {
    clearInterval(sessionCheckInterval);
  }
});

// Watch for periodId changes
watch(
  () => props.periodId,
  async (newPeriodId) => {
    if (newPeriodId) {
      await fetchLottoData();
    }
  }
);

// Function to update tab title
const updateTabTitleNow = () => {
  if (props.updateTabTitle && lottoData.value?.lottoName) {
    const baseTitle = `🎯 ${lottoData.value.lottoName}`;
    const fullTitle = betNote.value
      ? `${baseTitle} -- ${betNote.value}`
      : baseTitle;
    console.log(`📝 Updating tab title immediately: ${fullTitle}`);
    props.updateTabTitle(props.tabId, fullTitle);
  }
};

// Watch for betNote changes to update tab title immediately
watch(
  () => betNote.value,
  (newNote, oldNote) => {
    console.log(`📝 betNote changed: "${oldNote}" → "${newNote}"`);
    updateTabTitleNow();
  },
  { immediate: false }
);

// Watch for lottoGroup changes to update theme
watch(
  () => lottoData.value?.lottoGroup,
  async (newGroup, oldGroup) => {
    if (newGroup !== oldGroup && newGroup && lottoGroups.value.length > 0) {
      console.log(`🎨 lottoGroup changed: "${oldGroup}" → "${newGroup}"`);
      await findCurrentLottoGroup();
    }
  },
  { immediate: false }
);

// Watch for lottoGroups changes to update theme (only when lottoGroups are loaded and lottoData exists)
watch(
  () => lottoGroups.value.length,
  async (newLength, oldLength) => {
    if (
      newLength > 0 &&
      newLength !== oldLength &&
      lottoData.value?.lottoGroup
    ) {
      console.log(
        `🎨 lottoGroups loaded/changed (${newLength} groups), updating theme`
      );
      await findCurrentLottoGroup();
    }
  },
  { immediate: false }
);

// --- State Management ---
// Get the state manager from our new composable
const { getTabState } = useBettingState();

// Get the reactive state for THIS specific tab instance using tabId as the unique key
const {
  selectedMainTab,
  selectedQuickBetType,
  selectedNumbers,
  manualNumber,
  topAmount,
  bottomAmount,
  selected3Numbers,
  manual3Number,
  straight3Amount,
  tod3Amount,
  selected6FlipNumbers,
  manual6FlipNumber,
  flip6Amount,
  currentBills,
  betNote,
  tableNumbers,
  tableInputNumber,
  tableTopAmount,
  tableBottomAmount,
  tableTodAmount,
  runningNumbers,
  runInputNumber,
  runTopAmount,
  runBottomAmount,
  selected19DoorNumbers,
  manual19DoorNumber,
  door19Type,
  door19TopAmount,
  door19BottomAmount,
  // 3 Down variables
  selected3DownNumbers,
  manual3DownNumber,
  down3Amount,
} = getTabState(props.tabId);

// Methods for รูด-19 ประตู betting
const handle19DoorNumberInput = (event) => {
  const value = manual19DoorNumber.value;
  if (value && value.length >= 1) {
    generate19DoorNumbers(value);
    manual19DoorNumber.value = "";
  }
  if (event.keyCode === 13) {
    focusDoor19TopAmount();
  }
};

const handle19DoorPaste = (event) => {
  const pastedText = (event.clipboardData || window.clipboardData).getData(
    "text"
  );
  const numbers = pastedText.match(/\d/g) || [];
  numbers.forEach((num) => {
    if (num.length === 1) {
      generate19DoorNumbers(num);
    }
  });
  manual19DoorNumber.value = "";
};

const generate19DoorNumbers = (inputNumber) => {
  console.log(
    "🎯 Generating numbers for:",
    inputNumber,
    "Mode:",
    door19Type.value
  );

  let generatedNumbers = [];

  if (door19Type.value === "door19") {
    // 19 ประตู: หาเลขทั้งหมดที่มีตัวเลขนี้อยู่
    for (let i = 0; i < 100; i++) {
      const num = i.toString().padStart(2, "0");
      if (num.indexOf(inputNumber) >= 0) {
        generatedNumbers.push(num);
      }
    }
  } else if (door19Type.value === "frontrun") {
    // รูดหน้า: เลขที่ขึ้นต้นด้วยตัวเลขนี้
    for (let i = 0; i < 10; i++) {
      const num = inputNumber + i.toString();
      generatedNumbers.push(num);
    }
  } else if (door19Type.value === "backrun") {
    // รูดหลัง: เลขที่ลงท้ายด้วยตัวเลขนี้
    for (let i = 0; i < 10; i++) {
      const num = i.toString() + inputNumber;
      generatedNumbers.push(num);
    }
  }

  console.log("🔢 Generated numbers:", generatedNumbers);

  // เพิ่มเลขที่สร้างได้เข้าไปใน selected19DoorNumbers
  generatedNumbers.forEach((num) => {
    const exists = selected19DoorNumbers.value.find((n) => n.value === num);
    if (!exists) {
      selected19DoorNumbers.value.push({
        value: num,
        selected: true,
        type: door19Type.value,
      });
    }
  });

  showMessage(
    `เพิ่มเลข ${door19Type.value} ${generatedNumbers.length} ตัวแล้ว`,
    "success"
  );
};

const toggle19DoorNumber = (index) => {
  selected19DoorNumbers.value[index].selected =
    !selected19DoorNumbers.value[index].selected;
};

const focusDoor19TopAmount = () => {
  // Focus on door19 top amount input
  const inputs = document.querySelectorAll('input[type="number"]');
  const door19Inputs = Array.from(inputs).filter(
    (input) => input.getAttribute("v-model") === "door19TopAmount"
  );
  if (door19Inputs.length > 0) door19Inputs[0].focus();
};

const focusDoor19BottomAmount = () => {
  // Focus on door19 bottom amount input
  const inputs = document.querySelectorAll('input[type="number"]');
  const door19Inputs = Array.from(inputs).filter(
    (input) => input.getAttribute("v-model") === "door19BottomAmount"
  );
  if (door19Inputs.length > 0) door19Inputs[0].focus();
};

const add19DoorToBill = () => {
  const selectedNums = selected19DoorNumbers.value.filter((n) => n.selected);
  const top = parseInt(door19TopAmount.value) || 0;
  const bottom = parseInt(door19BottomAmount.value) || 0;

  if (selectedNums.length === 0) {
    showMessage("กรุณาเลือกเลขที่จะแทง", "error");
    return;
  }

  if (top === 0 && bottom === 0) {
    showMessage("กรุณาใส่จำนวนเงินที่จะแทง", "error");
    return;
  }

  const totalTop = selectedNums.length * top;
  const totalBottom = selectedNums.length * bottom;
  const totalAmount = totalTop + totalBottom;

  // แสดงประเภทการแทงให้ชัดเจน
  let typeLabel = "2 ตัว";
  if (door19Type.value === "door19") {
    typeLabel = "รูด-19 ประตู";
  } else if (door19Type.value === "frontrun") {
    typeLabel = "รูดหน้า";
  } else if (door19Type.value === "backrun") {
    typeLabel = "รูดหลัง";
  }

  const bill = {
    type: typeLabel,
    priceDisplay: `${top} x ${bottom}`,
    numbersDisplay: selectedNums.map((n) => n.value).join(", "),
    numbers: selectedNums.map((n) => n.value),
    topAmount: top,
    bottomAmount: bottom,
    totalAmount: totalAmount,
    betType: "19door",
    door19Type: door19Type.value,
  };

  currentBills.value.push(bill);

  // Clear selections
  selected19DoorNumbers.value = [];
  door19TopAmount.value = null;
  door19BottomAmount.value = null;
  manual19DoorNumber.value = "";

  showMessage("เพิ่มบิลแล้ว", "success");
};

// Methods for 3 ล่าง betting
const handle3DownNumberInput = (event) => {
  const value = manual3DownNumber.value;
  if (value.length >= 3) {
    add3DownNumberToSelection(value.padStart(3, "0"));
    manual3DownNumber.value = "";
  }
  if (event.keyCode === 13) {
    focusDown3Amount();
  }
};

const handle3DownPaste = (event) => {
  const pastedText = (event.clipboardData || window.clipboardData).getData(
    "text"
  );
  const numbers = pastedText.match(/\d{3}/g) || [];
  numbers.forEach((num) => add3DownNumberToSelection(num));
  manual3DownNumber.value = "";
};

const add3DownNumberToSelection = (number) => {
  const exists = selected3DownNumbers.value.find((n) => n.value === number);
  if (!exists) {
    selected3DownNumbers.value.push({
      value: number,
      selected: true,
      type: "manual",
    });
  }
};

const toggle3DownNumber = (index) => {
  selected3DownNumbers.value[index].selected =
    !selected3DownNumbers.value[index].selected;
};

const add3DownDoubleNumbers = () => {
  const triples = [
    "000",
    "111",
    "222",
    "333",
    "444",
    "555",
    "666",
    "777",
    "888",
    "999",
  ];
  triples.forEach((num) => {
    const exists = selected3DownNumbers.value.find((n) => n.value === num);
    if (!exists) {
      selected3DownNumbers.value.push({
        value: num,
        selected: true,
        type: "triple",
      });
    }
  });
};

const add3DownDoubleFront = () => {
  // เบิ้ลหน้า - เลขที่มีตัวแรกและตัวที่สองเหมือนกัน (AAB)
  const doubleFrontNumbers = [
    // 00X (9 ตัว)
    "001",
    "002",
    "003",
    "004",
    "005",
    "006",
    "007",
    "008",
    "009",
    // 11X (9 ตัว)
    "110",
    "112",
    "113",
    "114",
    "115",
    "116",
    "117",
    "118",
    "119",
    // 22X (9 ตัว)
    "220",
    "221",
    "223",
    "224",
    "225",
    "226",
    "227",
    "228",
    "229",
    // 33X (9 ตัว)
    "330",
    "331",
    "332",
    "334",
    "335",
    "336",
    "337",
    "338",
    "339",
    // 44X (9 ตัว)
    "440",
    "441",
    "442",
    "443",
    "445",
    "446",
    "447",
    "448",
    "449",
    // 55X (9 ตัว)
    "550",
    "551",
    "552",
    "553",
    "554",
    "556",
    "557",
    "558",
    "559",
    // 66X (9 ตัว)
    "660",
    "661",
    "662",
    "663",
    "664",
    "665",
    "667",
    "668",
    "669",
    // 77X (9 ตัว)
    "770",
    "771",
    "772",
    "773",
    "774",
    "775",
    "776",
    "778",
    "779",
    // 88X (9 ตัว)
    "880",
    "881",
    "882",
    "883",
    "884",
    "885",
    "886",
    "887",
    "889",
    // 99X (9 ตัว)
    "990",
    "991",
    "992",
    "993",
    "994",
    "995",
    "996",
    "997",
    "998",
  ];

  doubleFrontNumbers.forEach((num) => {
    const exists = selected3DownNumbers.value.find((n) => n.value === num);
    if (!exists) {
      selected3DownNumbers.value.push({
        value: num,
        selected: true,
        type: "doublefront",
      });
    }
  });

  showMessage(
    `เพิ่มเลขเบิ้ลหน้า ${doubleFrontNumbers.length} ตัวแล้ว`,
    "success"
  );
};

const add3DownDoubleMiddle = () => {
  // ชุดหาม (เบิ้ลกลาง) - เลขที่มีตัวแรกและตัวสุดท้ายเหมือนกัน
  const doubleMiddleNumbers = [
    "121",
    "212",
    "131",
    "313",
    "141",
    "414",
    "151",
    "515",
    "161",
    "616",
    "171",
    "717",
    "181",
    "818",
    "191",
    "919",
    "101",
    "010",
    "232",
    "323",
    "242",
    "424",
    "252",
    "525",
    "262",
    "626",
    "272",
    "727",
    "282",
    "828",
    "292",
    "929",
    "202",
    "020",
    "343",
    "434",
    "353",
    "535",
    "363",
    "636",
    "373",
    "737",
    "383",
    "838",
    "393",
    "939",
    "303",
    "030",
    "454",
    "545",
    "464",
    "646",
    "474",
    "747",
    "484",
    "848",
    "494",
    "949",
    "404",
    "040",
    "565",
    "656",
    "575",
    "757",
    "585",
    "858",
    "595",
    "959",
    "505",
    "050",
    "676",
    "767",
    "686",
    "868",
    "696",
    "969",
    "606",
    "060",
    "787",
    "878",
    "797",
    "979",
    "707",
    "070",
    "898",
    "989",
    "808",
    "080",
    "909",
    "090",
  ];

  doubleMiddleNumbers.forEach((num) => {
    const exists = selected3DownNumbers.value.find((n) => n.value === num);
    if (!exists) {
      selected3DownNumbers.value.push({
        value: num,
        selected: true,
        type: "doublemiddle",
      });
    }
  });

  showMessage(
    `เพิ่มเลขชุดหาม ${doubleMiddleNumbers.length} ตัวแล้ว`,
    "success"
  );
};

const add3DownDoubleBack = () => {
  // เบิ้ลหลัง - เลขที่มีตัวที่สองและตัวสุดท้ายเหมือนกัน
  const doubleBackNumbers = [
    "211",
    "122",
    "311",
    "133",
    "411",
    "144",
    "511",
    "155",
    "611",
    "166",
    "711",
    "177",
    "811",
    "188",
    "911",
    "199",
    "011",
    "100",
    "322",
    "233",
    "422",
    "244",
    "522",
    "255",
    "622",
    "266",
    "722",
    "277",
    "822",
    "288",
    "922",
    "299",
    "022",
    "200",
    "433",
    "344",
    "533",
    "355",
    "633",
    "366",
    "733",
    "377",
    "833",
    "388",
    "933",
    "399",
    "033",
    "300",
    "544",
    "455",
    "644",
    "466",
    "744",
    "477",
    "844",
    "488",
    "944",
    "499",
    "044",
    "400",
    "655",
    "566",
    "755",
    "577",
    "855",
    "588",
    "955",
    "599",
    "055",
    "500",
    "766",
    "677",
    "866",
    "688",
    "966",
    "699",
    "066",
    "600",
    "877",
    "788",
    "977",
    "799",
    "077",
    "700",
    "988",
    "899",
    "088",
    "800",
    "099",
    "900",
  ];

  doubleBackNumbers.forEach((num) => {
    const exists = selected3DownNumbers.value.find((n) => n.value === num);
    if (!exists) {
      selected3DownNumbers.value.push({
        value: num,
        selected: true,
        type: "doubleback",
      });
    }
  });

  showMessage(
    `เพิ่มเลขเบิ้ลหลัง ${doubleBackNumbers.length} ตัวแล้ว`,
    "success"
  );
};

const flip3DownNumbers = () => {
  const selectedNums = selected3DownNumbers.value.filter(
    (n) => n.selected && n.type === "manual"
  );
  selectedNums.forEach((num) => {
    // Generate all permutations of 3 digits
    const digits = num.value.split("");
    const permutations = [
      digits[0] + digits[1] + digits[2],
      digits[0] + digits[2] + digits[1],
      digits[1] + digits[0] + digits[2],
      digits[1] + digits[2] + digits[0],
      digits[2] + digits[0] + digits[1],
      digits[2] + digits[1] + digits[0],
    ];

    // Remove duplicates and add to selection
    const uniquePermutations = [...new Set(permutations)];
    uniquePermutations.forEach((perm) => {
      if (perm !== num.value) {
        const exists = selected3DownNumbers.value.find((n) => n.value === perm);
        if (!exists) {
          selected3DownNumbers.value.push({
            value: perm,
            selected: true,
            type: "flip",
          });
        }
      }
    });
  });
};

const focusDown3Amount = () => {
  // Focus on down 3 amount input
};

const add3DownToBill = () => {
  const selectedNums = selected3DownNumbers.value.filter((n) => n.selected);
  const down = parseInt(down3Amount.value) || 0;

  if (selectedNums.length === 0) {
    showMessage("กรุณาเลือกเลขที่จะแทง", "error");
    return;
  }

  if (down === 0) {
    showMessage("กรุณาใส่จำนวนเงินที่จะแทง", "error");
    return;
  }

  const totalDown = selectedNums.length * down;

  const bill = {
    type: "3 ล่าง",
    priceDisplay: `${down}`,
    numbersDisplay: selectedNums.map((n) => n.value).join(", "),
    numbers: selectedNums.map((n) => n.value),
    downAmount: down,
    totalAmount: totalDown,
    betType: "3down",
  };

  currentBills.value.push(bill);

  // Clear selections
  selected3DownNumbers.value = [];
  down3Amount.value = null;
  manual3DownNumber.value = "";

  showMessage("เพิ่มบิลแล้ว", "success");
};

// เพิ่มตัวแปรสำหรับวางโพยในส่วน Quick Tab
const selectedRunNumbers = ref([]);
const runNote = ref("");

// ================================================================================
// วางโพย State (ระบบใหม่ตามรูป)
// ================================================================================
const poyTextArea = ref("");
const poyTopAmount = ref(null);
const poyBottomAmount = ref(null);
const poyTodAmount = ref(null);
const poyNumbers = ref([]); // เลขที่ตรวจจับได้จาก TextArea
const poyBills = ref([]); // บิลสำหรับ Tab วางโพย เฉพาะ

// Running numbers state - using existing variables

// เพิ่ม methods สำหรับวางโพย
const handleRunNumberChange = () => {
  if (manualRunNumber.value !== "") {
    addRunNumberToSelection(manualRunNumber.value);
    manualRunNumber.value = "";
  }
};

const addRunNumberToSelection = (number) => {
  const exists = selectedRunNumbers.value.find((n) => n.value === number);
  if (!exists) {
    selectedRunNumbers.value.push({
      value: number,
      selected: true,
      type: "manual",
    });
  }
};

const toggleRunNumber = (index) => {
  selectedRunNumbers.value[index].selected =
    !selectedRunNumbers.value[index].selected;
};

const focusRunBottomAmount = () => {
  // Focus on bottom amount input
};

const addRunToBill = () => {
  const selectedNums = selectedRunNumbers.value.filter((n) => n.selected);
  const top = parseInt(runTopAmount.value) || 0;
  const bottom = parseInt(runBottomAmount.value) || 0;

  if (selectedNums.length === 0) {
    showMessage("กรุณาเลือกเลขที่จะแทง", "error");
    return;
  }

  if (top === 0 && bottom === 0) {
    showMessage("กรุณาใส่จำนวนเงินที่จะแทง", "error");
    return;
  }

  selectedNums.forEach((num) => {
    const totalTop = top;
    const totalBottom = bottom;
    const totalAmount = totalTop + totalBottom;

    const bill = {
      type: "วางโพย",
      priceDisplay: `บน: ${top}, ล่าง: ${bottom}`,
      numbersDisplay: `วิ่ง ${num.value}`,
      number: num.value,
      topAmount: top,
      bottomAmount: bottom,
      totalAmount: totalAmount,
      betType: "running",
    };

    currentBills.value.push(bill);
  });

  // Clear selections
  selectedRunNumbers.value = [];
  runTopAmount.value = null;
  runBottomAmount.value = null;

  showMessage("เพิ่มบิลแล้ว", "success");
};

// Methods สำหรับ Running Table Tab
// Removed duplicate running functions - kept the implementation below

// ===================================================================================
// 2ตัว/3ตัว Computed Properties
// ===================================================================================

// คำนวณยอดรวมของ 2ตัว/3ตัว แบบ PHP
const table23Total = computed(() => {
  return table23Numbers.value.reduce((total, row) => {
    const top = parseInt(row.topAmount) || 0;
    const bottom = parseInt(row.bottomAmount) || 0;
    const tos = parseInt(row.tosAmount) || 0;
    return total + top + bottom + tos;
  }, 0);
});

// ===================================================================================
// 2ตัว/3ตัว Methods (เหมือนใน PHP)
// ===================================================================================

// Utility function เหมือน PHP shuffle
const shuffle23Number = (num) => {
  const digits = num.toString().split("");
  for (let i = digits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  return digits.join("");
};

// จัดการการป้อนเลข (เหมือน PHP keyup event)
const handle23NumberInput = (event) => {
  const value = table23InputNumber.value;

  // จำกัดความยาวสูงสุด 3 ตัว
  if (value.length > 3) {
    table23InputNumber.value = value.substring(0, 3);
  }

  // อัพเดต disable states แบบ real-time ตามความยาวของเลข
  const currentLength = table23InputNumber.value.length;
  if (currentLength === 3) {
    // เลข 3 ตัว: disable "ตัวล่าง"
    isBottomDisabled.value = true;
    isTosDisabled.value = false;
    table23BottomAmount.value = null; // ล้างค่าเมื่อ disable
  } else if (currentLength === 1 || currentLength === 2) {
    // เลข 1-2 ตัว: disable "ตัวโต๊ด"
    isBottomDisabled.value = false;
    isTosDisabled.value = true;
    table23TosAmount.value = null; // ล้างค่าเมื่อ disable
  } else {
    // ไม่มีเลข: enable ทั้งหมด
    isBottomDisabled.value = false;
    isTosDisabled.value = false;
  }

  // ถ้ากด Enter ให้ทำงาน (รองรับเลข 1-3 ตัว)
  if (event.keyCode === 13 && value.length >= 1) {
    add23ToTable();
  }
};

// เพิ่มเลขลงตาราง (เหมือน PHP logic)
const add23ToTable = () => {
  const number = table23InputNumber.value;

  if (!number || number.length < 1) {
    showMessage("กรุณาป้อนเลข 1-3 ตัว", "error");
    return;
  }

  // ตรวจสอบว่ามีเลขนี้แล้วหรือไม่
  const exists = table23Numbers.value.find((row) => row.number === number);
  if (exists) {
    showMessage("เลขนี้มีในตารางแล้ว", "error");
    return;
  }

  // เงื่อนไขการ disable input fields ตามความยาวของเลข
  const numberLength = number.length;
  if (numberLength === 3) {
    // เลข 3 ตัว: disable "ตัวล่าง"
    isBottomDisabled.value = true;
    isTosDisabled.value = false;
    table23BottomAmount.value = 0; // ตั้งเป็น 0 เพราะไม่ใช้
  } else if (numberLength === 1 || numberLength === 2) {
    // เลข 1-2 ตัว: disable "ตัวโต๊ด"
    isBottomDisabled.value = false;
    isTosDisabled.value = true;
    table23TosAmount.value = 0; // ตั้งเป็น 0 เพราะไม่ใช้
  }

  // เพิ่มแถวใหม่ (เหมือน PHP inp23_count++)
  const newRow = {
    id: table23Counter.value,
    number: number,
    topAmount: table23TopAmount.value || 0,
    bottomAmount: table23BottomAmount.value || 0,
    tosAmount: table23TosAmount.value || 0,
  };

  table23Numbers.value.push(newRow);
  table23Counter.value++;

  // ล้าง input (เหมือน PHP)
  table23InputNumber.value = "";
  table23TopAmount.value = null;
  table23BottomAmount.value = null;
  table23TosAmount.value = null;

  // โฟกัสกลับไปที่ช่องเลข
  nextTick(() => {
    const inputs = document.querySelectorAll('input[type="text"]');
    if (inputs.length > 0) inputs[0].focus();
  });
};

// สร้าง permutations ครบถ้วนสำหรับการกลับเลข (ตามหลักการทางคณิตศาสตร์)
const generateAllPermutations = (str) => {
  if (str.length <= 1) return [str];

  const result = [];
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const remaining = str.slice(0, i) + str.slice(i + 1);
    const perms = generateAllPermutations(remaining);

    perms.forEach((perm) => {
      result.push(char + perm);
    });
  }

  return result;
};

// กลับเลข (ตามเงื่อนไข: 2 ตัว = 1 ครั้ง, 3 ตัว = 6 ครั้งครบ)
const flip23Numbers = () => {
  const originalNumbers = [...table23Numbers.value.map((row) => row.number)];
  const allExistingNumbers = new Set(originalNumbers);
  const flippedNumbers = [];

  originalNumbers.forEach((num) => {
    if (num.length === 1) {
      // เลข 1 ตัว: ไม่สามารถกลับได้ (ข้ามไป)
      // ไม่ทำอะไร
    } else if (num.length === 2) {
      // เลข 2 ตัว: กลับ 1 ครั้ง (12 -> 21)
      const flipped = num[1] + num[0];

      if (
        !allExistingNumbers.has(flipped) &&
        !flippedNumbers.includes(flipped)
      ) {
        flippedNumbers.push(flipped);
        allExistingNumbers.add(flipped);
      }
    } else if (num.length === 3) {
      // เลข 3 ตัว: กลับครบ 6 ครั้ง (123 -> 132, 213, 231, 312, 321)
      const permutations = generateAllPermutations(num);

      permutations.forEach((perm) => {
        // ไม่เอาเลขเดิมและไม่ซ้ำกัน
        if (
          perm !== num &&
          !allExistingNumbers.has(perm) &&
          !flippedNumbers.includes(perm)
        ) {
          flippedNumbers.push(perm);
          allExistingNumbers.add(perm);
        }
      });
    }
  });

  // เพิ่มเลขกลับลงตาราง
  flippedNumbers.forEach((num) => {
    table23Numbers.value.push({
      id: table23Counter.value,
      number: num,
      topAmount: 0,
      bottomAmount: 0,
      tosAmount: 0,
    });
    table23Counter.value++;
  });

  // แสดงข้อความยืนยัน
  if (flippedNumbers.length > 0) {
    showMessage(`เพิ่มเลขกลับ ${flippedNumbers.length} ตัว`, "success");
  } else {
    const hasOneDigit = originalNumbers.some((num) => num.length === 1);
    if (hasOneDigit) {
      showMessage(
        "เลข 1 ตัวไม่สามารถกลับได้ และเลขอื่นไม่มีเลขกลับที่เพิ่มได้",
        "info"
      );
    } else {
      showMessage("ไม่มีเลขกลับที่สามารถเพิ่มได้", "info");
    }
  }

  update23Total();
};

// คัดลอกยอดบน (เหมือน PHP copyup)
const copy23TopAmount = () => {
  if (table23Numbers.value.length === 0) return;

  const firstAmount = table23Numbers.value[0].topAmount || 0;
  table23Numbers.value.forEach((row) => {
    row.topAmount = firstAmount;
  });
  update23Total();
};

// คัดลอกยอดล่าง (เหมือน PHP copydown)
const copy23BottomAmount = () => {
  if (table23Numbers.value.length === 0) return;

  const firstAmount = table23Numbers.value[0].bottomAmount || 0;
  table23Numbers.value.forEach((row) => {
    row.bottomAmount = firstAmount;
  });
  update23Total();
};

// คัดลอกยอดโต๊ด (เหมือน PHP copytos)
const copy23TosAmount = () => {
  if (table23Numbers.value.length === 0) return;

  const firstAmount = table23Numbers.value[0].tosAmount || 0;
  table23Numbers.value.forEach((row) => {
    // ตรวจสอบว่าเป็น 3 ตัวหรือไม่ (เหมือน PHP)
    if (row.number.length === 3) {
      row.tosAmount = firstAmount;
    } else {
      row.tosAmount = 0; // เลข 1-2 ตัวไม่มีโต๊ด
    }
  });
  update23Total();
};

// ล้างตาราง (เหมือน PHP cleartable2up3up)
const clear23Table = () => {
  table23Numbers.value = [];
  table23Counter.value = 0;
  table23InputNumber.value = "";
  table23TopAmount.value = null;
  table23BottomAmount.value = null;
  table23TosAmount.value = null;
  table23Note.value = "";

  // รีเซ็ต disable states
  isBottomDisabled.value = false;
  isTosDisabled.value = false;

  update23Total();
};

// คำนวณยอดรวม (เหมือน PHP totalcount23)
const update23Total = () => {
  // ใช้ computed property แทน
};

// โฟกัสไปช่องถัดไป (เหมือน PHP navigation)
const focusNext23Input = (index, type) => {
  nextTick(() => {
    if (type === "top") {
      document.getElementById(`table23-top-${index}`)?.focus();
    } else if (type === "bottom") {
      document.getElementById(`table23-bottom-${index}`)?.focus();
    } else if (type === "tos") {
      document.getElementById(`table23-tos-${index}`)?.focus();
    } else if (type === "next") {
      // โฟกัสไปแถวถัดไป หรือช่องเลขใหม่
      const nextIndex = index + 1;
      if (nextIndex < table23Numbers.value.length) {
        document.getElementById(`table23-top-${nextIndex}`)?.focus();
      } else {
        // โฟกัสกลับไปช่องเลขใหม่
        const inputs = document.querySelectorAll('input[type="text"]');
        if (inputs.length > 0) inputs[0].focus();
      }
    }
  });
};

// ตรวจสอบเลข (validation)
const validate23Number = (index) => {
  const row = table23Numbers.value[index];
  if (row.number.length > 3) {
    row.number = row.number.substring(0, 3);
  }
};

// บันทึกข้อมูล (เหมือน PHP submit23)
const submit23Table = () => {
  showBettingPreview();
};

// ===================================================================================
// วางโพย Methods (ระบบใหม่ตามรูป)
// ===================================================================================

// ฟังก์ชันตรวจจับตัวเลข 2-3 ตัวจากข้อความ
const extractNumbersFromText = (text) => {
  // RegExp หาตัวเลข 2-3 ตัวติดกัน
  const regex = /\b\d{2,3}\b/g;
  const matches = text.match(regex) || [];

  // กรองเฉพาะเลข 2-3 ตัว (เก็บลำดับเดิม รวมทั้งเลขซ้ำ)
  const validNumbers = matches.filter(
    (num) => num.length >= 2 && num.length <= 3
  );

  return validNumbers;
};

// ประมวลผลข้อมูลจาก TextArea
const processPoyInput = () => {
  const textData = poyTextArea.value;
  poyNumbers.value = extractNumbersFromText(textData);
};

// จัดการการ paste
const handlePoyPaste = (event) => {
  // รอให้ข้อมูลถูก paste เข้าไปก่อน แล้วค่อยประมวลผล
  nextTick(() => {
    processPoyInput();
  });
};

// เพิ่มบิลวางโพย (ระบบใหม่ - รวมรายการตามจำนวนหลัก)
const addPoyToBill = () => {
  const topAmount = parseInt(poyTopAmount.value) || 0;
  const bottomAmount = parseInt(poyBottomAmount.value) || 0;
  const todAmount = parseInt(poyTodAmount.value) || 0;

  // ตรวจสอบว่ามีเลขที่ตรวจจับได้
  if (poyNumbers.value.length === 0) {
    showMessage("ไม่พบเลข 2-3 ตัวในข้อความ กรุณาตรวจสอบข้อมูล", "error");
    return;
  }

  if (topAmount === 0 && bottomAmount === 0 && todAmount === 0) {
    showMessage("กรุณาใส่จำนวนเงินอย่างน้อยหนึ่งช่อง", "error");
    return;
  }

  const numbersToProcess = [...poyNumbers.value];

  // จัดกลุ่มเลขตามจำนวนหลัก
  const twoDigitNumbers = numbersToProcess.filter((num) => num.length === 2);
  const threeDigitNumbers = numbersToProcess.filter((num) => num.length === 3);

  // สร้างบิลสำหรับเลข 2 ตัว
  if (twoDigitNumbers.length > 0) {
    const actualTopAmount = topAmount;
    const actualBottomAmount = bottomAmount;
    const actualTodAmount = 0; // เลข 2 ตัว: ไม่มีโต๊ด
    const totalAmountPer2Digit = actualTopAmount + actualBottomAmount;
    const totalAmount = totalAmountPer2Digit * twoDigitNumbers.length;

    const bill2Digit = {
      type: "วางโพย (2 ตัว)",
      priceDisplay: `${actualTopAmount} x ${actualBottomAmount}`,
      numbersDisplay: twoDigitNumbers.join(", "),
      numbers: twoDigitNumbers,
      topAmount: actualTopAmount,
      bottomAmount: actualBottomAmount,
      todAmount: actualTodAmount,
      totalAmount: totalAmount,
      count: twoDigitNumbers.length,
      betType: "poy-2digit",
    };

    poyBills.value.push(bill2Digit);
  }

  // สร้างบิลสำหรับเลข 3 ตัว
  if (threeDigitNumbers.length > 0) {
    const actualTopAmount = topAmount;
    const actualBottomAmount = 0; // เลข 3 ตัว: ไม่มีล่าง
    const actualTodAmount = todAmount;
    const totalAmountPer3Digit = actualTopAmount + actualTodAmount;
    const totalAmount = totalAmountPer3Digit * threeDigitNumbers.length;

    const bill3Digit = {
      type: "วางโพย (3 ตัว)",
      priceDisplay: `${actualTopAmount} x ${actualTodAmount}`,
      numbersDisplay: threeDigitNumbers.join(", "),
      numbers: threeDigitNumbers,
      topAmount: actualTopAmount,
      bottomAmount: actualBottomAmount,
      todAmount: actualTodAmount,
      totalAmount: totalAmount,
      count: threeDigitNumbers.length,
      betType: "poy-3digit",
    };

    poyBills.value.push(bill3Digit);
  }

  // ล้างข้อมูลหลังเพิ่มบิล
  poyTextArea.value = "";
  poyNumbers.value = [];
  poyTopAmount.value = null;
  poyBottomAmount.value = null;
  poyTodAmount.value = null;

  const total2Digit = twoDigitNumbers.length;
  const total3Digit = threeDigitNumbers.length;
  let message = "เพิ่มบิลวางโพยแล้ว";

  if (total2Digit > 0 && total3Digit > 0) {
    message += ` (2ตัว: ${total2Digit} ตัว, 3ตัว: ${total3Digit} ตัว)`;
  } else if (total2Digit > 0) {
    message += ` (2ตัว: ${total2Digit} ตัว)`;
  } else if (total3Digit > 0) {
    message += ` (3ตัว: ${total3Digit} ตัว)`;
  }

  showMessage(message, "success");
};

// ลบบิลวางโพย
const removePoyBill = (index) => {
  poyBills.value.splice(index, 1);
  showMessage("ลบบิลแล้ว", "success");
};

// ล้างบิลทั้งหมด
const clearAllPoyBills = () => {
  poyBills.value = [];
  showMessage("ล้างบิลทั้งหมดแล้ว", "success");
};

// ส่งบิลวางโพย
const submitPoyBills = () => {
  showBettingPreview();
};

// Computed property สำหรับยอดรวมบิลวางโพย
const poyBillsTotal = computed(() => {
  return poyBills.value.reduce((sum, bill) => sum + bill.totalAmount, 0);
});

// ===================================================================================
// จับวิน Methods
// ===================================================================================

// Win Number Management
const toggleWinNumber = (index) => {
  selectedWinNumbers.value[index].selected =
    !selectedWinNumbers.value[index].selected;
};

const addWinNumberToSelection = (number) => {
  const exists = selectedWinNumbers.value.find((n) => n.value === number);
  if (!exists) {
    selectedWinNumbers.value.push({
      value: number,
      selected: true,
      type: "manual",
    });
  }
};

// Utility function to shuffle numbers (like in PHP)
const shuffleString = (str) => {
  const chars = str.split("");
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
};

// Generate permutations of a string
const generatePermutations = (str, maxPermutations = 35) => {
  const result = new Set();
  let attempts = 0;

  while (result.size < maxPermutations && attempts < maxPermutations * 2) {
    const shuffled = shuffleString(str);
    result.add(shuffled);
    attempts++;
  }

  return Array.from(result);
};

// Generate combinations from selected numbers
const generateCombinations = (numbers, length) => {
  const result = [];

  const combine = (current, start) => {
    if (current.length === length) {
      result.push(current.join(""));
      return;
    }

    for (let i = start; i < numbers.length; i++) {
      current.push(numbers[i]);
      combine(current, i + 1);
      current.pop();
    }
  };

  combine([], 0);
  return result;
};

// 2 Numbers Win Input Handlers
const handleWin2NumberInput = (event) => {
  const value = manualWin2Number.value;
  if (value.length >= 1) {
    addWinNumberToSelection(value);
    manualWin2Number.value = "";
  }
  if (event.keyCode === 13) {
    focusWin2TopAmount();
  }
};

const handleWin2Paste = (event) => {
  const pastedText = (event.clipboardData || window.clipboardData).getData(
    "text"
  );
  const numbers = pastedText.split("").filter((char) => /\d/.test(char));
  numbers.forEach((num) => addWinNumberToSelection(num));
  manualWin2Number.value = "";
};

const focusWin2TopAmount = () => {
  document.querySelector('input[v-model="win2TopAmount"]')?.focus();
};

const focusWin2BottomAmount = () => {
  document.querySelector('input[v-model="win2BottomAmount"]')?.focus();
};

// 3 Numbers Win Input Handlers
const handleWin3NumberInput = (event) => {
  const value = manualWin3Number.value;
  if (value.length >= 1) {
    addWinNumberToSelection(value);
    manualWin3Number.value = "";
  }
  if (event.keyCode === 13) {
    focusWin3TopAmount();
  }
};

const handleWin3Paste = (event) => {
  const pastedText = (event.clipboardData || window.clipboardData).getData(
    "text"
  );
  const numbers = pastedText.split("").filter((char) => /\d/.test(char));
  numbers.forEach((num) => addWinNumberToSelection(num));
  manualWin3Number.value = "";
};

const focusWin3TopAmount = () => {
  document.querySelector('input[v-model="win3TopAmount"]')?.focus();
};

const focusWin3TosAmount = () => {
  document.querySelector('input[v-model="win3TosAmount"]')?.focus();
};

// 3 Tail Win Input Handlers
const handleWin3TailNumberInput = (event) => {
  const value = manualWin3TailNumber.value;
  if (value.length >= 1) {
    addWinNumberToSelection(value);
    manualWin3TailNumber.value = "";
  }
  if (event.keyCode === 13) {
    focusWin3TailTopAmount();
  }
};

const handleWin3TailPaste = (event) => {
  const pastedText = (event.clipboardData || window.clipboardData).getData(
    "text"
  );
  const numbers = pastedText.split("").filter((char) => /\d/.test(char));
  numbers.forEach((num) => addWinNumberToSelection(num));
  manualWin3TailNumber.value = "";
};

const focusWin3TailTopAmount = () => {
  document.querySelector('input[v-model="win3TailTopAmount"]')?.focus();
};

const focusWin3TailTosAmount = () => {
  document.querySelector('input[v-model="win3TailTosAmount"]')?.focus();
};

// Generate Win Numbers Based on Type and Options
const generateWinNumbers = (selectedNums, winType, options) => {
  const numbers = [];
  const selectedValues = selectedNums
    .filter((n) => n.selected)
    .map((n) => n.value);

  if (selectedValues.length === 0) return numbers;

  if (winType === "2win") {
    if (selectedValues.length === 2) {
      const combined = selectedValues.join("");

      if (!options.flip && !options.double) {
        numbers.push(combined);
      } else {
        if (options.flip) {
          const perms = generatePermutations(combined, 10);
          numbers.push(...perms);
        }
        if (options.double) {
          selectedValues.forEach((digit) => {
            numbers.push(digit + digit);
          });
        }
      }
    } else if (selectedValues.length > 2) {
      // Generate all 2-digit combinations
      const combinations = generateCombinations(selectedValues, 2);
      numbers.push(...combinations);

      if (options.flip) {
        const flipped = [];
        combinations.forEach((combo) => {
          const perms = generatePermutations(combo, 10);
          flipped.push(...perms);
        });
        numbers.push(...flipped);
      }

      if (options.double) {
        selectedValues.forEach((digit) => {
          numbers.push(digit + digit);
        });
      }
    }
  } else if (winType === "3win") {
    if (selectedValues.length === 3) {
      const combined = selectedValues.join("");

      if (!options.flip && !options.double) {
        numbers.push(combined);
      } else {
        if (options.flip) {
          const perms = generatePermutations(combined, 35);
          numbers.push(...perms);
        }
        if (options.double) {
          selectedValues.forEach((digit) => {
            numbers.push(digit + digit + digit);
          });
        }
      }
    } else if (selectedValues.length > 3) {
      // Generate all 3-digit combinations
      const combinations = generateCombinations(selectedValues, 3);
      numbers.push(...combinations);

      if (options.flip) {
        const flipped = [];
        combinations.forEach((combo) => {
          const perms = generatePermutations(combo, 35);
          flipped.push(...perms);
        });
        numbers.push(...flipped);
      }

      if (options.double) {
        selectedValues.forEach((digit) => {
          numbers.push(digit + digit + digit);
        });
      }
    }
  } else if (winType === "3tail") {
    // 3 ตัวจับสองหาง logic
    for (let i = 0; i < selectedValues.length - 1; i++) {
      for (let j = i + 1; j < selectedValues.length; j++) {
        const digit1 = selectedValues[i];
        const digit2 = selectedValues[j];

        // เบิลหน้า (AAB)
        if (!options.noDoubleFront) {
          numbers.push(digit1 + digit1 + digit2);
        }

        // เลขถ่าง (ABA)
        if (!options.noStretch) {
          numbers.push(digit1 + digit2 + digit1);
        }

        // เบิลท้าย (BAA)
        if (!options.noDoubleEnd) {
          numbers.push(digit2 + digit1 + digit1);
        }
      }
    }

    if (options.double) {
      selectedValues.forEach((digit) => {
        numbers.push(digit + digit + digit);
      });
    }

    if (options.flip) {
      const originalLength = numbers.length;
      for (let i = 0; i < originalLength; i++) {
        selectedValues.forEach((digit) => {
          if (digit !== numbers[i][0]) {
            if (!options.noDoubleFront) {
              numbers.push(digit + digit + numbers[i][2]);
            }
            if (!options.noStretch) {
              numbers.push(digit + numbers[i][1] + digit);
            }
            if (!options.noDoubleEnd) {
              numbers.push(numbers[i][0] + digit + digit);
            }
          }
        });
      }
    }
  }

  // Remove duplicates and sort
  return [...new Set(numbers)].sort();
};

// Add Win Bills
const addWin2ToBill = () => {
  const selectedNums = selectedWinNumbers.value.filter((n) => n.selected);
  const top = parseInt(win2TopAmount.value) || 0;
  const bottom = parseInt(win2BottomAmount.value) || 0;

  if (selectedNums.length < 2) {
    showMessage("กรุณาเลือกเลขอย่างน้อย 2 ตัว", "error");
    return;
  }

  if (top === 0 && bottom === 0) {
    showMessage("กรุณาใส่จำนวนเงินที่จะแทง", "error");
    return;
  }

  const winNumbers = generateWinNumbers(
    selectedWinNumbers.value,
    "2win",
    win2Options.value
  );
  generatedWinNumbers.value = winNumbers;

  if (winNumbers.length === 0) {
    showMessage("ไม่สามารถสร้างเลขจับวิน 2 ตัวได้", "error");
    return;
  }

  const totalTop = winNumbers.length * top;
  const totalBottom = winNumbers.length * bottom;
  const totalAmount = totalTop + totalBottom;

  const bill = {
    type: "จับวิน 2 ตัว",
    priceDisplay: `${top} x ${bottom}`,
    numbersDisplay: winNumbers.join(", "),
    numbers: winNumbers,
    topAmount: top,
    bottomAmount: bottom,
    totalAmount: totalAmount,
    betType: "win2number",
  };

  currentBills.value.push(bill);

  // Clear selections
  selectedWinNumbers.value = [];
  generatedWinNumbers.value = [];
  win2TopAmount.value = null;
  win2BottomAmount.value = null;
  manualWin2Number.value = "";

  showMessage("เพิ่มบิลจับวิน 2 ตัวแล้ว", "success");
};

const addWin3ToBill = () => {
  const selectedNums = selectedWinNumbers.value.filter((n) => n.selected);
  const top = parseInt(win3TopAmount.value) || 0;
  const tos = parseInt(win3TosAmount.value) || 0;

  if (selectedNums.length < 3) {
    showMessage("กรุณาเลือกเลขอย่างน้อย 3 ตัว", "error");
    return;
  }

  if (top === 0 && tos === 0) {
    showMessage("กรุณาใส่จำนวนเงินที่จะแทง", "error");
    return;
  }

  const winNumbers = generateWinNumbers(
    selectedWinNumbers.value,
    "3win",
    win3Options.value
  );
  generatedWinNumbers.value = winNumbers;

  if (winNumbers.length === 0) {
    showMessage("ไม่สามารถสร้างเลขจับวิน 3 ตัวได้", "error");
    return;
  }

  const totalTop = winNumbers.length * top;
  const totalTos = winNumbers.length * tos;
  const totalAmount = totalTop + totalTos;

  const bill = {
    type: "จับวิน 3 ตัว",
    priceDisplay: `${top} x ${tos}`,
    numbersDisplay: winNumbers.join(", "),
    numbers: winNumbers,
    topAmount: top,
    tosAmount: tos,
    totalAmount: totalAmount,
    betType: "win3number",
  };

  currentBills.value.push(bill);

  // Clear selections
  selectedWinNumbers.value = [];
  generatedWinNumbers.value = [];
  win3TopAmount.value = null;
  win3TosAmount.value = null;
  manualWin3Number.value = "";

  showMessage("เพิ่มบิลจับวิน 3 ตัวแล้ว", "success");
};

const addWin3TailToBill = () => {
  const selectedNums = selectedWinNumbers.value.filter((n) => n.selected);
  const top = parseInt(win3TailTopAmount.value) || 0;
  const tos = parseInt(win3TailTosAmount.value) || 0;

  if (selectedNums.length < 2) {
    showMessage("กรุณาเลือกเลขอย่างน้อย 2 ตัว", "error");
    return;
  }

  if (top === 0 && tos === 0) {
    showMessage("กรุณาใส่จำนวนเงินที่จะแทง", "error");
    return;
  }

  const winNumbers = generateWinNumbers(
    selectedWinNumbers.value,
    "3tail",
    win3TailOptions.value
  );
  generatedWinNumbers.value = winNumbers;

  if (winNumbers.length === 0) {
    showMessage("ไม่สามารถสร้างเลขจับวิน 3 ตัวจับสองหางได้", "error");
    return;
  }

  const totalTop = winNumbers.length * top;
  const totalTos = winNumbers.length * tos;
  const totalAmount = totalTop + totalTos;

  const bill = {
    type: "จับวิน 3 ตัวจับสองหาง",
    priceDisplay: `${top} x ${tos}`,
    numbersDisplay: winNumbers.join(", "),
    numbers: winNumbers,
    topAmount: top,
    tosAmount: tos,
    totalAmount: totalAmount,
    betType: "win3tail",
  };

  currentBills.value.push(bill);

  // Clear selections
  selectedWinNumbers.value = [];
  generatedWinNumbers.value = [];
  win3TailTopAmount.value = null;
  win3TailTosAmount.value = null;
  manualWin3TailNumber.value = "";

  showMessage("เพิ่มบิลจับวิน 3 ตัวจับสองหางแล้ว", "success");
};
</script>

<style scoped>
/* Apply Prompt font */
.font-prompt {
  font-family: "Prompt", "Inter", sans-serif;
}

/* Custom card styles */
.card {
  @apply bg-white rounded-lg shadow-md border;
}

.card-header {
  @apply relative;
}

.card-title {
  @apply text-white font-bold text-lg;
}

.card-body {
  @apply p-4;
}

/* Ribbon styles */
.ribbon {
  @apply relative;
}

.ribbon-end {
  @apply pr-12;
}

.ribbon-clip::after {
  content: "";
  @apply absolute top-0 right-0 w-0 h-0;
  border-left: 20px solid transparent;
  border-top: 20px solid;
  border-bottom: 20px solid;
}

.ribbon-label {
  @apply absolute top-0 right-0 px-3 py-2 text-sm font-bold;
}

.ribbon-inner {
  @apply absolute top-0 right-0 w-full h-full;
}

/* Button styles */
.btn {
  @apply font-bold text-center cursor-pointer transition-colors;
}

.btn-sm {
  @apply px-2 py-1 text-sm;
}

/* Table styles */
.table {
  @apply border-collapse;
}

.table th,
.table td {
  @apply border border-gray-300;
}

/* Custom scrollbar */
.overflow-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.overflow-auto::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.overflow-auto::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* Loading animation */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

/* Betting section styles */
.betting-section {
  @apply mb-6 p-4 border border-gray-200 rounded-lg;
}

.selected-numbers {
  @apply min-h-20 p-3 border border-gray-200 rounded bg-gray-50;
}

.bill-item {
  @apply bg-gray-50;
}

.bill-info > div:first-child {
  @apply text-lg font-bold;
}

.bill-info > div:nth-child(2) {
  @apply text-sm;
}

.bill-info > div:last-child {
  @apply text-sm mt-2 p-2;
}

/* Tab content */
.tab-content {
  @apply min-h-96;
}

/* Grid utilities for older browsers */
.grid-cols-10 {
  grid-template-columns: repeat(10, minmax(0, 1fr));
}

.grid-cols-12 {
  grid-template-columns: repeat(12, minmax(0, 1fr));
}

.col-span-2 {
  grid-column: span 2 / span 2;
}

.col-span-3 {
  grid-column: span 3 / span 3;
}

.col-span-4 {
  grid-column: span 4 / span 4;
}

.col-span-7 {
  grid-column: span 7 / span 7;
}

.col-span-8 {
  grid-column: span 8 / span 8;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .grid-cols-3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .grid-cols-7 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .lg\:grid-cols-7 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
