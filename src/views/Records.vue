<template>
  <AppLayout>
    <div class="records-page">
      <header class="page-header">
        <div class="header-content">
          <h1 class="page-title">
            <span class="gradient-text">记录管理</span>
          </h1>
          <p class="page-subtitle">管理您的自定义数据记录</p>
        </div>
        <button class="add-button" @click="router.push('/records/add')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="16"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          添加记录
        </button>
      </header>
      
      <div class="search-section">
        <div class="search-wrapper">
          <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            v-model="search"
            type="text"
            class="search-input"
            placeholder="搜索记录..."
          />
        </div>
      </div>
      
      <div v-if="allTags.length > 0" class="tags-section">
        <button
          class="tag-button"
          :class="{ active: selectedTag === null }"
          @click="selectedTag = null"
        >
          全部 ({{ total }})
        </button>
        <button
          v-for="tag in allTags"
          :key="tag"
          class="tag-button"
          :class="{ active: selectedTag === tag }"
          @click="selectedTag = selectedTag === tag ? null : tag"
        >
          {{ tag }}
        </button>
      </div>
      
      <div v-if="displayGroups.total === 0" class="empty-state">
        <div class="empty-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
        </div>
        <h3 class="empty-title">暂无记录</h3>
        <p class="empty-desc">点击上方按钮添加您的第一条记录</p>
      </div>
      
      <div v-else class="records-container">
        <div
          v-for="group in displayGroups.groups"
          :key="group.tag"
          class="record-group"
        >
          <div class="group-header">
            <div class="group-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
                <line x1="7" y1="7" x2="7.01" y2="7"/>
              </svg>
              {{ group.tag }}
            </div>
            <span class="group-count">{{ group.count }}</span>
          </div>
          
          <div class="group-items">
            <div
              v-for="(r, index) in group.records"
              :key="r.id"
              class="record-item"
              :style="{ animationDelay: `${index * 0.05}s` }"
              @click="router.push(`/records/${r.id}`)"
            >
              <div class="item-icon">
                <svg v-if="r.type === 'form'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 11l3 3L22 4"/>
                  <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                </svg>
                <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div class="item-content">
                <span class="item-title">{{ r.title }}</span>
                <span class="item-type">{{ r.type === 'form' ? '表单' : '文本' }}</span>
              </div>
              <span v-if="r.favorite" class="item-star">⭐</span>
              <div class="item-arrow">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
        
        <div
          v-if="displayGroups.untagged.count > 0"
          class="record-group"
        >
          <div class="group-header">
            <div class="group-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              未分类
            </div>
            <span class="group-count">{{ displayGroups.untagged.count }}</span>
          </div>
          
          <div class="group-items">
            <div
              v-for="(r, index) in displayGroups.untagged.records"
              :key="r.id"
              class="record-item"
              :style="{ animationDelay: `${index * 0.05}s` }"
              @click="router.push(`/records/${r.id}`)"
            >
              <div class="item-icon">
                <svg v-if="r.type === 'form'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 11l3 3L22 4"/>
                  <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                </svg>
                <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div class="item-content">
                <span class="item-title">{{ r.title }}</span>
                <span class="item-type">{{ r.type === 'form' ? '表单' : '文本' }}</span>
              </div>
              <span v-if="r.favorite" class="item-star">⭐</span>
              <div class="item-arrow">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import { useRecordStore } from '@/stores/records'
import type { DecryptedRecord } from '@/types'

interface TagGroup {
  tag: string
  records: DecryptedRecord[]
  count: number
}

interface GroupedData {
  groups: TagGroup[]
  untagged: TagGroup
  total: number
}

const router = useRouter()
const recordStore = useRecordStore()
const search = ref('')
const selectedTag = ref<string | null>(null)

const filteredRecords = computed(() => {
  if (!search.value) return recordStore.decryptedRecords
  const q = search.value.toLowerCase()
  return recordStore.decryptedRecords.filter((r) =>
    r.title.toLowerCase().includes(q)
  )
})

const groupedRecords = computed<GroupedData>(() => {
  const groups: Map<string, DecryptedRecord[]> = new Map()
  const untagged: DecryptedRecord[] = []
  
  for (const record of filteredRecords.value) {
    if (record.tags && record.tags.length > 0) {
      for (const tag of record.tags) {
        if (!groups.has(tag)) {
          groups.set(tag, [])
        }
        groups.get(tag)!.push(record)
      }
    } else {
      untagged.push(record)
    }
  }
  
  const sortedGroups = Array.from(groups.entries())
    .map(([tag, records]) => ({
      tag,
      records,
      count: records.length
    }))
    .sort((a, b) => a.tag.localeCompare(b.tag))
  
  return {
    groups: sortedGroups,
    untagged: {
      tag: '未分类',
      records: untagged,
      count: untagged.length
    },
    total: filteredRecords.value.length
  }
})

const allTags = computed(() => {
  const tags = new Set<string>()
  for (const record of recordStore.decryptedRecords) {
    if (record.tags) {
      for (const tag of record.tags) {
        tags.add(tag)
      }
    }
  }
  return Array.from(tags).sort()
})

const displayGroups = computed<GroupedData>(() => {
  if (!selectedTag.value) {
    return groupedRecords.value
  }
  
  const filtered = groupedRecords.value.groups.filter(g => g.tag === selectedTag.value)
  const filteredTotal = filtered.reduce((sum, g) => sum + g.count, 0)
  
  return {
    groups: filtered,
    untagged: {
      tag: '未分类',
      records: [],
      count: 0
    },
    total: filteredTotal
  }
})

const total = computed(() => filteredRecords.value.length)

onMounted(() => {
  recordStore.loadRecords()
})
</script>

<style scoped>
.records-page {
  max-width: 900px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 6px 0;
}

.gradient-text {
  background: linear-gradient(135deg, #00d4ff 0%, #a855f7 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.add-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: linear-gradient(135deg, #00d4ff 0%, #a855f7 100%);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0, 212, 255, 0.3);
}

.search-section {
  margin-bottom: 20px;
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 16px;
  color: #64748b;
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 14px 16px 14px 48px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: #ffffff;
  font-size: 15px;
  outline: none;
  transition: all 0.3s ease;
}

.search-input::placeholder {
  color: #4a5568;
}

.search-input:focus {
  border-color: #00d4ff;
  box-shadow: 0 0 0 3px rgba(0, 212, 255, 0.1);
  background: rgba(0, 212, 255, 0.03);
}

.tags-section {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.tag-button {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  color: #94a3b8;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tag-button:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.tag-button.active {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.2) 0%, rgba(168, 85, 247, 0.2) 100%);
  border-color: rgba(0, 212, 255, 0.4);
  color: #00d4ff;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(0, 212, 255, 0.1) 100%);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a855f7;
  margin-bottom: 20px;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 8px 0;
}

.empty-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.records-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.record-group {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  overflow: hidden;
}

.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.group-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
}

.group-title svg {
  color: #a855f7;
}

.group-count {
  padding: 4px 10px;
  background: rgba(0, 212, 255, 0.1);
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  color: #00d4ff;
}

.group-items {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.record-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid transparent;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  animation: fade-in-up 0.4s ease forwards;
  opacity: 0;
}

.record-item:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(168, 85, 247, 0.2);
  transform: translateX(4px);
}

.item-icon {
  width: 40px;
  height: 40px;
  background: rgba(168, 85, 247, 0.1);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a855f7;
  flex-shrink: 0;
}

.item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.item-title {
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-type {
  font-size: 12px;
  color: #64748b;
}

.item-star {
  flex-shrink: 0;
}

.item-arrow {
  color: #4a5568;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.record-item:hover .item-arrow {
  color: #a855f7;
  transform: translateX(4px);
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 600px) {
  .page-header {
    flex-direction: column;
  }
  
  .add-button {
    width: 100%;
    justify-content: center;
  }
}
</style>
