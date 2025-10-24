<template>
  <div class="flex flex-col gap-3">
    <MemberUserForm />

    <Card>
      <template #title>
        <div class="cursor-pointer select-none">
          <i :class="`fa-solid fa-angles-down`" />
          {{ $t('shareRate.title') }}
        </div>
      </template>
    </Card>

    <Card>
      <template #title>
        <div class="cursor-pointer select-none">
          <i :class="`fa-solid fa-angles-down`" />
          {{ $t('payRate.title') }}
        </div>
      </template>
    </Card>

    <Card>
      <template #title>
        <div class="cursor-pointer select-none">
          <i :class="`fa-solid fa-angles-down`" />
          {{ $t('minMaxRate.title') }}
        </div>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts"></script>
