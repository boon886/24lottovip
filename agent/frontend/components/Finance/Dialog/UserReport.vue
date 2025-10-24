<template>
  <Dialog v-model:visible="showDialog" modal>
    <DataTable>
      <Column header="วันที่" />
      <Column header="ตลาด" />
      <Column header="งวด" />
      <Column header="ได้/เสีย" />
      <Column header="เคลียร์ยอด" />
      <Column header="งบดุล" />
    </DataTable>

    <table>
      <thead>
        <tr>
          <th>สรุปบัญชีการเงิน</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>เครดิตจำกัด</td>
          <td>0.0</td>
        </tr>
        <tr>
          <td>งบดุลบัญชี</td>
          <td>0.0</td>
        </tr>
      </tbody>
    </table>
  </Dialog>
</template>

<script setup lang="ts">
const showDialog = ref(false)

function show(userId: string) {
  showDialog.value = true
}

function hide() {
  showDialog.value = false
}

defineExpose({ show, hide })
</script>
