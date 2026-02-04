<script setup lang="ts">
import DeleteIcon from '@/components/Icons/DeleteIcon.vue'

interface SelectOption {
  value: string;
  label: string;
}

const emits = defineEmits(['delete']);
const model = defineModel();

const selectOptions: SelectOption[] = [
  {
    label: 'Локальная',
    value: 'local',
  },
  {
    label: 'LDAP',
    value: 'ldap',
  }
]
</script>

<template>
  <div
    class="grid gap-2"
    :class="model.type === 'ldap' ? 'grid-cols-[180px_150px_368px_32px]' : 'grid-cols-[180px_150px_180px_180px_32px]'"
  >
    <el-input v-model="model.marks" />
    <el-select v-model="model.type">
      <el-option v-for="{label, value} in selectOptions" :key="label" :label="label" :value="value" />
    </el-select>
    <el-input v-model="model.login" />
    <el-input v-if="model.type !== 'ldap'" v-model="model.password" />
    <el-button @click="emits('delete')" :icon="DeleteIcon" class="!p-[8px]">

    </el-button>
  </div>
</template>

<style scoped>

</style>
