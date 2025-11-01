<template>
  <Card>
    <template #title>
      <div class="flex items-center justify-between">
        <span>{{ $t('assistant.title') }}</span>

        <Button
          icon="fa fa-plus"
          :label="$t('assistant.create')"
          :disabled="creating"
          @click="createAssistant"
        />
      </div>
    </template>
    <template #content>
      <DataTable
        :value="assistantStore.assistants"
        :loading="assistantStore.loading"
        show-gridlines
        table-style="min-width: 50rem"
      >
        <ColumnGroup type="header">
          <Row>
            <Column
              :rowspan="2"
              header="#"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :rowspan="2"
              :header="$t('userform.username')"
              class="justify-center"
            />
            <Column
              :rowspan="2"
              :header="$t('userform.name')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :colspan="2"
              :header="$t('assistant.bet_manage')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :colspan="2"
              :header="$t('assistant.user_manage')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :colspan="2"
              :header="$t('assistant.winlose_manage')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :colspan="2"
              :header="$t('assistant.finance')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :rowspan="2"
              :header="$t('userform.password')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :rowspan="2"
              :header="$t('agent.list.status')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :rowspan="2"
              :header="$t('agent.list.change_status')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
          </Row>

          <Row>
            <Column
              :header="$t('assistant.view')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :header="$t('assistant.edit')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :header="$t('assistant.view')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :header="$t('assistant.edit')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :header="$t('assistant.view')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :header="$t('assistant.edit')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :header="$t('assistant.view')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
            <Column
              :header="$t('assistant.edit')"
              :pt="{ columnHeaderContent: { class: 'justify-center' } }"
            />
          </Row>
        </ColumnGroup>

        <Column field="index">
          <template #body="{ index }">{{ index + 1 }}</template>
        </Column>
        <Column field="username" />
        <Column field="name">
          <template #body="{ data }">
            <AssistantNameChange :user="data" />
          </template>
        </Column>
        <Column field="assistantPermission.bet.view">
          <template #body="{ data }">
            <ToggleSwitch
              :model-value="data.assistantPermission.bet.view"
              @update:model-value="
                (v) => updateAssistantPermission(data, 'bet', 'view', v)
              "
            />
          </template>
        </Column>
        <Column field="assistantPermission.bet.edit">
          <template #body="{ data }">
            <ToggleSwitch
              :model-value="data.assistantPermission.bet.edit"
              @update:model-value="
                (v) => updateAssistantPermission(data, 'bet', 'edit', v)
              "
            />
          </template>
        </Column>
        <Column field="assistantPermission.user.view">
          <template #body="{ data }">
            <ToggleSwitch
              :model-value="data.assistantPermission.user.view"
              @update:model-value="
                (v) => updateAssistantPermission(data, 'user', 'view', v)
              "
            />
          </template>
        </Column>
        <Column field="assistantPermission.user.edit">
          <template #body="{ data }">
            <ToggleSwitch
              :model-value="data.assistantPermission.user.edit"
              @update:model-value="
                (v) => updateAssistantPermission(data, 'user', 'edit', v)
              "
            />
          </template>
        </Column>
        <Column field="assistantPermission.winlose.view">
          <template #body="{ data }">
            <ToggleSwitch
              :model-value="data.assistantPermission.winlose.view"
              @update:model-value="
                (v) => updateAssistantPermission(data, 'winlose', 'view', v)
              "
            />
          </template>
        </Column>
        <Column field="assistantPermission.winlose.edit">
          <template #body="{ data }">
            <ToggleSwitch
              :model-value="data.assistantPermission.winlose.edit"
              @update:model-value="
                (v) => updateAssistantPermission(data, 'winlose', 'edit', v)
              "
            />
          </template>
        </Column>
        <Column field="assistantPermission.finance.view">
          <template #body="{ data }">
            <ToggleSwitch
              :model-value="data.assistantPermission.finance.view"
              @update:model-value="
                (v) => updateAssistantPermission(data, 'finance', 'view', v)
              "
            />
          </template>
        </Column>
        <Column field="assistantPermission.finance.edit">
          <template #body="{ data }">
            <ToggleSwitch
              :model-value="data.assistantPermission.finance.edit"
              @update:model-value="
                (v) => updateAssistantPermission(data, 'finance', 'edit', v)
              "
            />
          </template>
        </Column>
        <Column field="password">
          <template #body="{ data }">
            <AssistantPasswordChange :user="data" />
          </template>
        </Column>
        <Column field="status">
          <template #body="{ data }">
            <Badge :value="$t(`agent.status.${data.status}`)" />
          </template>
        </Column>
        <Column field="change_status">
          <template #body="{ data }">
            <AssistantChangeStatusColumn :user="data" />
          </template>
        </Column>

        <template #empty>
          <div class="text-center">{{ $t('assistant.empty') }}</div>
        </template>
      </DataTable>
    </template>
  </Card>
</template>

<script setup lang="ts">
definePageMeta({
  toolbar: 'menu.2_9',
})

const { t } = useI18n()
const assistantStore = useAssistantStore()

const title = computed(() => t('menu.2_9'))
const creating = ref(false)

function createAssistant() {
  creating.value = true
  nextTick(() => {
    assistantStore.create().then(() => {
      creating.value = false
    })
  })
}

function updateAssistantPermission(
  user: IAssistant,
  permission: keyof IAssistant['assistantPermission'],
  type: keyof IAssistant['assistantPermission']['bet'],
  value: boolean,
) {
  const assistant = assistantStore.assistants.find(
    (assist) => assist.id === user.id,
  )
  if (!assistant) return

  const permissions = assistant.assistantPermission

  permissions[permission][type] = value
  assistantStore.updatePermission(assistant.id, permissions)
}

useHead({
  title,
})

onMounted(() => {
  Promise.all([assistantStore.fetchAssistants()])
})
</script>
