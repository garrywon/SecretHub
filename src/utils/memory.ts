import CryptoJS from 'crypto-js'

class MemoryManager {
  private _sessionKey: CryptoJS.lib.WordArray | null = null

  setSessionKey(key: CryptoJS.lib.WordArray) {
    console.log('[MemoryManager] setSessionKey called', { hasKey: !!key })
    this._sessionKey = key
    console.log('[MemoryManager] sessionKey set')
  }

  clearSessionKey() {
    console.log('[MemoryManager] clearSessionKey called')
    this._sessionKey = null
  }

  getKey(): CryptoJS.lib.WordArray | null {
    console.log('[MemoryManager] getKey called', { hasKey: !!this._sessionKey })
    return this._sessionKey
  }

  isUnlocked(): boolean {
    const unlocked = this._sessionKey !== null
    console.log('[MemoryManager] isUnlocked called', { unlocked })
    return unlocked
  }
}

export const memoryManager = new MemoryManager()
