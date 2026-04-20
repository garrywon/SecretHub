<template>
  <AppLayout>
    <div class="record-detail-page">
      <template v-if="record">
        <header class="page-header">
          <button class="back-button" @click="router.push('/records')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
          </button>
          <div class="header-content">
            <h1 class="page-title">{{ record.title }}</h1>
            <div class="record-meta">
              <span class="type-badge" :class="record.type">
                {{ record.type === 'form' ? '表单' : '文本' }}
              </span>
            </div>
          </div>
          <div class="header-actions">
            <button class="action-btn edit-btn" @click="router.push(`/records/${record.id}/edit`)">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              编辑
            </button>
            <button class="action-btn delete-btn" @click="handleDelete">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
              </svg>
              删除
            </button>
          </div>
        </header>
        
        <div class="detail-card glass-card-elevated">
          <div v-if="record.type === 'text' && record.content" class="content-section">
            <div class="section-header">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              内容
            </div>
            <div class="content-body">
              <pre class="content-text">{{ record.content }}</pre>
              <button class="copy-content-btn" @click="handleCopy(record.content)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                </svg>
                复制
              </button>
            </div>
          </div>
          
          <div v-if="record.type === 'form' && record.fields && record.fields.length > 0" class="fields-section">
            <div class="section-header">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
              </svg>
              字段
            </div>
            <div class="fields-grid">
              <div v-for="field in record.fields" :key="field.key" class="field-item">
                <div class="field-label">{{ field.label }}</div>
                <div class="field-value">
                  <span class="value-text" :class="{ password: field.type === 'password' }">
                    {{ field.type === 'password' ? '••••••••' : (field.value || '-') }}
                  </span>
                  <button
                    v-if="field.value"
                    class="field-copy-btn"
                    @click="handleCopy(field.value)"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div class="meta-section">
            <div class="meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              创建于 {{ formatDate(record.createdAt) }}
            </div>
            <div class="meta-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              更新于 {{ formatDate(record.updatedAt) }}
            </div>
          </div>
        </div>
        
        <div v-if="record.tags && record.tags.length" class="tags-section">
          <span v-for="tag in record.tags" :key="tag" class="tag-badge">{{ tag }}</span>
        </div>
      </template>
      
      <div v-else class="loading-state">
        <div class="spinner-large"></div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import { useMessage, useDialog } from 'naive-ui'
import { useRecordStore } from '@/stores/records'
import { copyToClipboard } from '@/utils/clipboard'
import type { DecryptedRecord } from '@/types'

const router = useRouter()
const route = useRoute()
const recordStore = useRecordStore()
const message = useMessage()
const dialog = useDialog()

const record = ref<DecryptedRecord | null>(null)

const formatDate = (ts: number) => new Date(ts).toLocaleString('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
})

const handleCopy = async (text: string) => {
  const success = await copyToClipboard(text)
  message.success(success ? '已复制到剪贴板' : '复制失败')
}

const handleDelete = () => {
  dialog.warning({
    title: '确认删除',
    content: '确定要删除这条记录吗？此操作不可恢复。',
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await recordStore.deleteRecord(route.params.id as string)
      message.success('删除成功')
      router.push('/records')
    }
  })
}

onMounted(() => {
  record.value = recordStore.decryptOne(route.params.id as string)
})
</script>

<style scoped>
.record-detail-page {
  max-width: 700px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 28px;
}

.back-button {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.header-content {
  flex: 1;
  min-width: 0;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px 0;
  color: #ffffff;
}

.record-meta {
  display: flex;
  gap: 8px;
}

.type-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.type-badge.text {
  background: rgba(0, 212, 255, 0.1);
  color: #00d4ff;
}

.type-badge.form {
  background: rgba(168, 85, 247, 0.1);
  color: #a855f7;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.edit-btn {
  background: rgba(168, 85, 247, 0.1);
  border: 1px solid rgba(168, 85, 247, 0.2);
  color: #a855f7;
}

.edit-btn:hover {
  background: rgba(168, 85, 247, 0.15);
  border-color: rgba(168, 85, 247, 0.3);
}

.delete-btn {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.delete-btn:hover {
  background: rgba(239, 68, 68, 0.15);
  border-color: rgba(239, 68, 68, 0.3);
}

.detail-card {
  padding: 28px;
  margin-bottom: 20px;
}

.content-section,
.fields-section {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 16px;
}

.section-header svg {
  color: #a855f7;
}

.content-body {
  position: relative;
  padding: 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
}

.content-text {
  margin: 0;
  font-size: 14px;
  color: #ffffff;
  line-height: 1.7;
  white-space: pre-wrap;
  font-family: inherit;
}

.copy-content-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.copy-content-btn:hover {
  background: rgba(0, 212, 255, 0.1);
  border-color: rgba(0, 212, 255, 0.3);
  color: #00d4ff;
}

.fields-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.field-item {
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 10px;
}

.field-label {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.field-value {
  display: flex;
  align-items: center;
  gap: 10px;
}

.value-text {
  font-size: 14px;
  color: #ffffff;
  word-break: break-all;
  flex: 1;
}

.value-text.password {
  font-family: var(--font-mono);
  color: #94a3b8;
}

.field-copy-btn {
  padding: 6px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.field-copy-btn:hover {
  background: rgba(0, 255, 136, 0.1);
  border-color: rgba(0, 255, 136, 0.3);
  color: #00ff88;
}

.meta-section {
  display: flex;
  gap: 24px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #64748b;
}

.meta-item svg {
  color: #4a5568;
}

.tags-section {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-badge {
  padding: 8px 14px;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(0, 212, 255, 0.1) 100%);
  border: 1px solid rgba(168, 85, 247, 0.2);
  border-radius: 20px;
  font-size: 13px;
  color: #a855f7;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.spinner-large {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: #a855f7;
  border-radius: 50%;
  animation: rotate 0.8s linear infinite;
}

@media (max-width: 600px) {
  .page-header {
    flex-wrap: wrap;
  }
  
  .header-actions {
    width: 100%;
    margin-top: 12px;
  }
  
  .action-btn {
    flex: 1;
    justify-content: center;
  }
  
  .detail-card {
    padding: 20px;
  }
  
  .fields-grid {
    grid-template-columns: 1fr;
  }
  
  .meta-section {
    flex-direction: column;
    gap: 12px;
  }
}
</style>
