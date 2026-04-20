import { defineStore } from 'pinia'
import { ref } from 'vue'
import { db } from '@/db'
import { encrypt, decrypt } from '@/utils/crypto'
import { memoryManager } from '@/utils/memory'
import type { RecordData, DecryptedRecord, Field } from '@/types'

export const useRecordStore = defineStore('records', () => {
  const records = ref<RecordData[]>([])
  const decryptedRecords = ref<DecryptedRecord[]>([])
  const loading = ref(false)

  async function loadRecords() {
    loading.value = true
    try {
      records.value = await db.records.orderBy('createdAt').reverse().toArray()
      decryptAll()
    } finally {
      loading.value = false
    }
  }

  function decryptAll() {
    const key = memoryManager.getKey()
    if (!key) return

    decryptedRecords.value = records.value.map((r) => {
      let fields: Field[] | undefined
      if (r.fields) {
        try {
          const decrypted = decrypt(r.fields, key)
          fields = JSON.parse(decrypted) as Field[]
        } catch {
          fields = undefined
        }
      }
      return {
        ...r,
        content: r.content ? decrypt(r.content, key) : undefined,
        fields
      } as DecryptedRecord
    })
  }

  function decryptOne(id: string): DecryptedRecord | null {
    const key = memoryManager.getKey()
    if (!key) return null

    const r = records.value.find((r) => r.id === id)
    if (!r) return null

    let fields: Field[] | undefined
    if (r.fields) {
      try {
        const decrypted = decrypt(r.fields, key)
        fields = JSON.parse(decrypted) as Field[]
      } catch {
        fields = undefined
      }
    }
    return {
      ...r,
      content: r.content ? decrypt(r.content, key) : undefined,
      fields
    } as DecryptedRecord
  }

  async function addRecord(data: Omit<RecordData, 'id' | 'createdAt' | 'updatedAt'>) {
    console.log('[RecordStore] addRecord called')
    console.log('[RecordStore] memoryManager state:', {
      key: memoryManager.getKey(),
      unlocked: memoryManager.isUnlocked()
    })
    
    const key = memoryManager.getKey()
    if (!key) {
      console.error('[RecordStore] Key is null - user not unlocked!')
      console.error('[RecordStore] Current state:', {
        key: memoryManager.getKey(),
        isUnlocked: memoryManager.isUnlocked()
      })
      throw new Error('请先解锁应用')
    }

    // 将响应式对象转换为普通对象
    const plainData = JSON.parse(JSON.stringify(data))

    const id = crypto.randomUUID()
    const now = Date.now()

    let fieldsObj: Field[] = []
    if (plainData.fields) {
      try {
        fieldsObj = JSON.parse(plainData.fields) as Field[]
      } catch {
        fieldsObj = []
      }
    }
    const fieldsStr = fieldsObj.length > 0 ? encrypt(JSON.stringify(fieldsObj), key) : ''

    const record: RecordData = {
      title: plainData.title,
      type: plainData.type,
      content: plainData.content ? encrypt(plainData.content, key) : '',
      fields: fieldsStr,
      tags: plainData.tags,
      favorite: plainData.favorite,
      id,
      createdAt: now,
      updatedAt: now
    }

    await db.records.put(record)
    records.value.unshift(record)
    decryptAll()

    return id
  }

  async function updateRecord(id: string, data: Partial<RecordData>) {
    const key = memoryManager.getKey()
    if (!key) throw new Error('请先解锁应用')

    const existing = records.value.find((r) => r.id === id)
    if (!existing) throw new Error('Not found')

    // 将响应式对象转换为普通对象
    const plainData = JSON.parse(JSON.stringify(data))

    let fieldsStr: string
    if (plainData.fields !== undefined) {
      if (plainData.fields) {
        try {
          const fieldsObj = JSON.parse(plainData.fields) as Field[]
          fieldsStr = fieldsObj.length > 0 ? encrypt(JSON.stringify(fieldsObj), key) : ''
        } catch {
          fieldsStr = ''
        }
      } else {
        fieldsStr = ''
      }
    } else {
      fieldsStr = existing.fields
    }

    const record: RecordData = {
      title: plainData.title ?? existing.title,
      type: plainData.type ?? existing.type,
      content: plainData.content !== undefined
        ? (plainData.content ? encrypt(plainData.content, key) : '')
        : existing.content,
      fields: fieldsStr,
      tags: plainData.tags ?? existing.tags,
      favorite: plainData.favorite ?? existing.favorite,
      id,
      createdAt: existing.createdAt,
      updatedAt: Date.now()
    }

    await db.records.put(record)
    const index = records.value.findIndex((r) => r.id === id)
    if (index !== -1) records.value[index] = record
    decryptAll()
  }

  async function deleteRecord(id: string) {
    await db.records.delete(id)
    records.value = records.value.filter((r) => r.id !== id)
    decryptedRecords.value = decryptedRecords.value.filter((r) => r.id !== id)
  }

  function clear() {
    records.value = []
    decryptedRecords.value = []
  }

  return {
    records,
    decryptedRecords,
    loading,
    loadRecords,
    decryptOne,
    addRecord,
    updateRecord,
    deleteRecord,
    clear
  }
})
