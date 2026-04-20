import { defineStore } from 'pinia'
import { ref } from 'vue'
import { db } from '@/db'
import { encrypt, decrypt } from '@/utils/crypto'
import { memoryManager } from '@/utils/memory'
import type { Password, DecryptedPassword } from '@/types'

export const usePasswordStore = defineStore('passwords', () => {
  const passwords = ref<Password[]>([])
  const decryptedPasswords = ref<DecryptedPassword[]>([])
  const loading = ref(false)

  async function loadPasswords() {
    loading.value = true
    try {
      passwords.value = await db.passwords.orderBy('createdAt').reverse().toArray()
      decryptAll()
    } finally {
      loading.value = false
    }
  }

  function decryptAll() {
    const key = memoryManager.getKey()
    if (!key) return

    decryptedPasswords.value = passwords.value.map((p) => ({
      ...p,
      password: p.password ? decrypt(p.password, key) : undefined,
      notes: p.notes ? decrypt(p.notes, key) : undefined
    }))
  }

  function decryptOne(id: string): DecryptedPassword | null {
    const key = memoryManager.getKey()
    if (!key) return null

    const p = passwords.value.find((p) => p.id === id)
    if (!p) return null

    return {
      ...p,
      password: p.password ? decrypt(p.password, key) : undefined,
      notes: p.notes ? decrypt(p.notes, key) : undefined
    }
  }

  async function addPassword(data: Omit<Password, 'id' | 'createdAt' | 'updatedAt'>) {
    console.log('[PasswordStore] addPassword called')
    console.log('[PasswordStore] memoryManager state:', {
      key: memoryManager.getKey(),
      unlocked: memoryManager.isUnlocked()
    })
    
    const key = memoryManager.getKey()
    if (!key) {
      console.error('[PasswordStore] Key is null - user not unlocked!')
      console.error('[PasswordStore] Current state:', {
        key: memoryManager.getKey(),
        isUnlocked: memoryManager.isUnlocked()
      })
      throw new Error('请先解锁应用')
    }

    // 将响应式对象转换为普通对象
    const plainData = JSON.parse(JSON.stringify(data))

    const id = crypto.randomUUID()
    const now = Date.now()

    const password: Password = {
      ...plainData,
      id,
      password: plainData.password ? encrypt(plainData.password, key) : '',
      notes: plainData.notes ? encrypt(plainData.notes, key) : '',
      createdAt: now,
      updatedAt: now
    } as Password

    await db.passwords.put(password)
    passwords.value.unshift(password)
    decryptAll()

    return id
  }

  async function updatePassword(id: string, data: Partial<Password>) {
    const key = memoryManager.getKey()
    if (!key) throw new Error('请先解锁应用')

    const existing = passwords.value.find((p) => p.id === id)
    if (!existing) throw new Error('Not found')

    // 将响应式对象转换为普通对象
    const plainData = JSON.parse(JSON.stringify(data))

    const updated: Password = {
      ...existing,
      ...plainData,
      id,
      password: plainData.password !== undefined
        ? (plainData.password ? encrypt(plainData.password, key) : '')
        : existing.password,
      notes: plainData.notes !== undefined
        ? (plainData.notes ? encrypt(plainData.notes, key) : '')
        : existing.notes,
      updatedAt: Date.now()
    } as Password

    await db.passwords.put(updated)
    const index = passwords.value.findIndex((p) => p.id === id)
    if (index !== -1) passwords.value[index] = updated
    decryptAll()
  }

  async function deletePassword(id: string) {
    await db.passwords.delete(id)
    passwords.value = passwords.value.filter((p) => p.id !== id)
    decryptedPasswords.value = decryptedPasswords.value.filter((p) => p.id !== id)
  }

  function clear() {
    passwords.value = []
    decryptedPasswords.value = []
  }

  return {
    passwords,
    decryptedPasswords,
    loading,
    loadPasswords,
    decryptOne,
    addPassword,
    updatePassword,
    deletePassword,
    clear
  }
})
