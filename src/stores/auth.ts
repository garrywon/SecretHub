import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { db } from '@/db'
import { generateSalt, generateVerifyHash, deriveKey, verifyPassword } from '@/utils/crypto'
import { memoryManager } from '@/utils/memory'
import type { Settings } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const isSetup = ref(false)
  const isUnlocked = ref(false)
  const isLoading = ref(false)
  const isInitialized = ref(false)
  const settings = ref<Settings | null>(null)
  const autoLockTimer = ref<number | null>(null)

  const hasSettings = computed(() => settings.value !== null)

  async function loadSettings() {
    if (isLoading.value || isInitialized.value) {
      while (isLoading.value) {
        await new Promise(r => setTimeout(r, 50))
      }
      return
    }

    isLoading.value = true
    try {
      const allSettings = await db.settings.toArray()
      if (allSettings.length > 0) {
        settings.value = allSettings[0]
        isSetup.value = true
      }
      isInitialized.value = true
    } finally {
      isLoading.value = false
    }
  }

  async function setupMasterPassword(password: string): Promise<boolean> {
    console.log('[AuthStore] setupMasterPassword called')
    
    const salt = generateSalt()
    console.log('[AuthStore] salt generated:', salt.substring(0, 10) + '...')
    
    const verifyHash = generateVerifyHash(password, salt)
    console.log('[AuthStore] verifyHash generated:', verifyHash.substring(0, 10) + '...')
    
    const key = deriveKey(password, salt)
    console.log('[AuthStore] key derived:', {
      wordsLength: key.words?.length,
      sigBytes: key.sigBytes
    })

    const newSettings: Settings = {
      id: 'main',
      salt,
      verifyHash,
      iterations: 10000,
      biometricEnabled: false,
      theme: 'light',
      autoLockMinutes: 5,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    await db.settings.put(newSettings)
    console.log('[AuthStore] settings saved to DB')
    
    settings.value = newSettings
    isSetup.value = true
    isInitialized.value = true
    console.log('[AuthStore] store state updated')

    memoryManager.setSessionKey(key)
    console.log('[AuthStore] key set to memoryManager')
    console.log('[AuthStore] memoryManager isUnlocked:', memoryManager.isUnlocked())
    
    isUnlocked.value = true
    startAutoLockTimer()

    console.log('[AuthStore] setupMasterPassword completed successfully')
    return true
  }

  async function unlock(password: string): Promise<boolean> {
    if (!settings.value) return false

    const isValid = verifyPassword(
      password,
      settings.value.salt,
      settings.value.verifyHash
    )

    if (!isValid) return false

    const key = deriveKey(
      password,
      settings.value.salt,
      settings.value.iterations
    )

    memoryManager.setSessionKey(key)
    isUnlocked.value = true
    startAutoLockTimer()

    return true
  }

  function lock() {
    memoryManager.clearSessionKey()
    isUnlocked.value = false
    stopAutoLockTimer()
  }

  function startAutoLockTimer() {
    stopAutoLockTimer()
    if (settings.value && settings.value.autoLockMinutes > 0) {
      const ms = settings.value.autoLockMinutes * 60 * 1000
      autoLockTimer.value = window.setTimeout(() => {
        lock()
      }, ms)
    }
  }

  function stopAutoLockTimer() {
    if (autoLockTimer.value !== null) {
      clearTimeout(autoLockTimer.value)
      autoLockTimer.value = null
    }
  }

  function resetAutoLockTimer() {
    if (isUnlocked.value) {
      startAutoLockTimer()
    }
  }

  async function updateSettings(updates: Partial<Settings>) {
    if (!settings.value) return
    const updated = { ...settings.value, ...updates, updatedAt: Date.now() }
    await db.settings.put(updated)
    settings.value = updated
  }

  return {
    isSetup,
    isUnlocked,
    isLoading,
    isInitialized,
    settings,
    hasSettings,
    loadSettings,
    setupMasterPassword,
    unlock,
    lock,
    resetAutoLockTimer,
    updateSettings
  }
})
