<script setup lang="ts">
import { ref } from 'vue';
import UserAccount from '@/components/UserAccount.vue'
import type { Account } from '@/types'
import AddIcon from '@/components/Icons/AddIcon.vue'

const accountData = ref<Account[]>([{
  marks: '',
  type: 'local',
  login: '',
  password: '',
}]);

const handleAddAccountNote = () => {
  accountData.value.push({
    marks: '',
    type: 'local',
    login: '',
    password: '',
  });
}

const handleDeleteAccountNote = (index: number) => {
  if (accountData.value.length > 1) {
    accountData.value.splice(index, 1);
    return
  }

  accountData.value[0] = {
    marks: '',
    type: 'local',
    login: '',
    password: '',
  }
}
</script>

<template>
  <div class="w-full flex flex-col items-center">
    <div>
      <div class="flex gap-4 mb-2 items-center">
        <div class="text-black text-2xl">Учетные записи</div>
        <div>
          <el-button class="!size-[48px]" :icon="AddIcon" @click="handleAddAccountNote" />
        </div>
      </div>
      <div class="mb-2">
        <el-alert class="!text-gray-900" :closable="false" type="info" title="Для указания нескольких меток одной пары логин/пароль используйте разделитель ;" show-icon />
      </div>
        <div
        class="grid gap-2 grid-cols-[180px_150px_180px_180px_32px] mb-2 text-gray-400"
      >
        <div>Метки</div>
        <div>Тип записи</div>
        <div>Логин</div>
        <div>Пароль</div>
      </div>
      <div class="flex flex-col gap-2">
        <UserAccount v-for="(account, index) in accountData" :key="index" v-model="accountData[index]" @delete="handleDeleteAccountNote(index)" />
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>
