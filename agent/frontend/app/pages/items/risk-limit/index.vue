<template>
  <div>
    <div class="p-4 rounded border border-gray-300">
      กรุณาใส่จำนวนเงินที่ท่านต้องการถือสู้ต่อตัวของแต่ละประเภทลงในช่องด้านล่าง
      เพื่อเปิดรับของ หากไม่ต้องการถือสู้ในประเภทใด ๆ ให้ใส่ 0
    </div>

    <RiskLimitItem
      v-for="category in lottoStore.categories"
      :key="category.id"
      :category="category"
    />
  </div>
</template>

<script setup lang="ts">
const lottoStore = useLottoStore()
const limitStore = useLimitStore()

lottoStore.fetchCategories()
limitStore.fetchLotto()
</script>
