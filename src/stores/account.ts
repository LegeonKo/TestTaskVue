import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Account } from '@/types'

const STORAGE_KEY = 'accounts'

const loadAccountsFromStorage = (): Account[] | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null

    const parsed = JSON.parse(stored)

    if (!Array.isArray(parsed)) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }

    const isValid = parsed.every((account: any) => {
      return (
        account &&
        Array.isArray(account.marks) &&
        typeof account.type === 'string' &&
        typeof account.login === 'string' &&
        (account.password === undefined || account.password === null || typeof account.password === 'string')
      )
    })

    if (!isValid) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }

    return parsed as Account[]
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

const saveAccountsToStorage = (data: Account[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Ошибка при сохранении в localStorage:', error)
  }
}

export const useAccountStore = defineStore('account', () => {
  const loadedAccounts = loadAccountsFromStorage()
  const accounts = ref<Account[]>(
    loadedAccounts || [{
      marks: [''],
      type: 'local',
      login: '',
      password: '',
    }]
  );

  const handleSaveAccounts = (data: Account[]) => {
    accounts.value = data;
    const validAccounts = data.filter(account => {
      if (!account.login || account.login.trim() === '') return false
      return !(account.type === 'local' && (!account.password || account.password.trim() === ''));

    })
    if (validAccounts.length > 0) {
      saveAccountsToStorage(validAccounts)
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  const handleDeleteAccountNote = (index: number) => {
    if (accounts.value.length > 1) {
      accounts.value.splice(index, 1);
    } else {
      accounts.value[0] = {
        marks: [''],
        type: 'local',
        login: '',
        password: '',
      }
    }
    handleSaveAccounts(accounts.value)
  }

  const handleAddAccountNote = () => {
    accounts.value.push({
      marks: [''],
      type: 'local',
      login: '',
      password: '',
    });
  }

  return {
    accounts,
    handleAddAccountNote,
    handleDeleteAccountNote,
    handleSaveAccounts
  }
})
