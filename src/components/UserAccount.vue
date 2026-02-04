<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { Account } from '@/types'
import { useAccountStore } from '@/stores/account.ts'
import { storeToRefs } from 'pinia'
import DeleteIcon from '@/components/Icons/DeleteIcon.vue'
import EyeIcon from '@/components/Icons/EyeIcon.vue'
import EyeDisabledIcon from '@/components/Icons/EyeDisabledIcon.vue'

interface SelectOption {
  value: string;
  label: string;
}

const emits = defineEmits(['delete']);
const model = defineModel<Account>();
const isShowPassword = ref<boolean>(false);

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

const marks = ref(model.value!.marks.join('; '))
const formRef = ref<FormInstance>()

watch(() => model.value?.marks, (newMarks) => {
  if (newMarks) {
    const marksString = newMarks.join('; ')
    if (marks.value !== marksString) {
      marks.value = marksString
    }
  }
}, { deep: true })

watch(() => model.value?.type, (newType) => {
  if (model.value && newType === 'ldap') {
    model.value.password = null
  }
})

const togglePassword = () => {
  isShowPassword.value = !isShowPassword.value;
}

const rules = computed<FormRules>(() => {
  const currentModel = model.value
  if (!currentModel) {
    return {}
  }

  return {
    marks: [
      {
        max: 50,
        message: 'Максимум 50 символов',
        trigger: 'blur'
      }
    ],
    login: [
      {
        required: true,
        message: 'Логин обязателен к заполнению',
        trigger: 'blur'
      },
      {
        max: 100,
        message: 'Максимум 100 символов',
        trigger: 'blur'
      }
    ],
    password: [
      {
        required: currentModel.type === 'local',
        message: 'Пароль обязателен к заполнению',
        trigger: 'blur',
        validator: (rule, value, callback) => {
          if (currentModel.type === 'local' && (!value || value.trim() === '')) {
            callback(new Error('Пароль обязателен к заполнению'))
          } else if (value && value.length > 100) {
            callback(new Error('Максимум 100 символов'))
          } else {
            callback()
          }
        }
      },
      {
        max: 100,
        message: 'Максимум 100 символов',
        trigger: 'blur'
      }
    ]
  }
})

const formModel = computed(() => ({
  marks: marks.value,
  login: model.value?.login ?? '',
  password: model.value?.password ?? ''
}))

const isLdap = computed(() => model.value?.type === 'ldap')

const accountStore = useAccountStore()
const { handleSaveAccounts } = accountStore
const { accounts } = storeToRefs(accountStore)

const handleBlur = async () => {
  await nextTick()

  if (!formRef.value || !model.value) return

  if (marks.value) {
    const processedMarks = marks.value.split(';').map(m => m.trim()).filter(m => m !== '')
    model.value.marks = processedMarks.length > 0 ? processedMarks : ['']
  } else {
    model.value.marks = ['']
  }

  try {
    await formRef.value.validate()
    handleSaveAccounts(accounts.value)
  } catch (err: any) {
    console.error(err)
  }
}
</script>

<template>
  <el-form
    v-if="model"
    ref="formRef"
    :model="formModel"
    :rules="rules"
    @submit.prevent
    class="grid gap-2"
    :class="isLdap ? 'grid-cols-[180px_150px_368px_32px]' : 'grid-cols-[180px_150px_180px_180px_32px]'"
  >
    <el-form-item prop="marks">
      <el-input v-model="marks" :maxlength="50" @blur="handleBlur" />
    </el-form-item>

    <el-form-item>
      <el-select v-model="model.type" @change="handleBlur">
        <el-option v-for="{label, value} in selectOptions" :key="label" :label="label" :value="value" />
      </el-select>
    </el-form-item>

    <el-form-item prop="login">
      <el-input v-model="model.login" :maxlength="100" @blur="handleBlur" />
    </el-form-item>

    <el-form-item v-if="!isLdap" prop="password">
      <el-input
        v-model="model.password"
        :type="isShowPassword ? 'text' : 'password'"
        :maxlength="100"
        @blur="handleBlur"
      >
        <template #suffix>
          <EyeIcon class="cursor-pointer" v-if="!isShowPassword" @click="togglePassword" />
          <EyeDisabledIcon class="cursor-pointer" v-else @click="togglePassword" />
        </template>
      </el-input>
    </el-form-item>

    <el-form-item>
      <el-button @click="emits('delete')" :icon="DeleteIcon" class="!p-[8px]" />
    </el-form-item>

  </el-form>
</template>

<style scoped>

</style>
