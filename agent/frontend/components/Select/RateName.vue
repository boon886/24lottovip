<template>
  <Select
    v-model="modelValue"
    option-label="label"
    option-value="value"
    :default-value
    :options="options"
    :placeholder
    :disabled
    :readonly
  />
</template>

<script setup lang="ts">
defineOptions({
  name: 'SelectRateName',
})

const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    placeholder?: string
    defaultValue?: string | null
    disabled?: boolean
    readonly?: boolean
    all?: boolean
  }>(),
  {
    defaultValue: null,
    all: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void
}>()

const { t } = useI18n()

const modelValue = useVModel(props, 'modelValue', emit, {
  defaultValue: props.defaultValue,
})

const options = computed(() => {
  const options = enableRateNames.map((rateName) => ({
    label: t(`lotto.name.${rateName}`),
    value: rateName,
  }))

  if (!props.all) return options
  return [
    {
      label: t('all'),
      value: props.defaultValue,
    },
    ...options,
  ]
})
</script>
