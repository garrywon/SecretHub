<template>
  <AppLayout>
    <div class="settings-page">
      <header class="page-header">
        <h1 class="page-title">
          <span class="gradient-text">系统设置</span>
        </h1>
        <p class="page-subtitle">配置应用偏好和安全性</p>
      </header>
      
      <div class="settings-grid">
        <div class="settings-card glass-card-elevated">
          <div class="card-header">
            <div class="card-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/>
                <line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            </div>
            <h3 class="card-title">外观设置</h3>
          </div>
          <div class="card-content">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">主题模式</span>
                <span class="setting-desc">选择应用的外观风格</span>
              </div>
              <div class="theme-selector">
                <button
                  v-for="t in themeOptions"
                  :key="t.value"
                  class="theme-option"
                  :class="{ active: theme === t.value }"
                  @click="theme = t.value"
                >
                  <span class="theme-icon">{{ t.icon }}</span>
                  <span class="theme-label">{{ t.label }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="settings-card glass-card-elevated">
          <div class="card-header">
            <div class="card-icon card-icon-green">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <h3 class="card-title">安全设置</h3>
          </div>
          <div class="card-content">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">自动锁定</span>
                <span class="setting-desc">闲置后自动锁定应用</span>
              </div>
              <div class="select-wrapper">
                <select v-model="autoLockMinutes" class="tech-select">
                  <option v-for="opt in autoLockOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
        
        <div class="settings-card glass-card-elevated">
          <div class="card-header">
            <div class="card-icon card-icon-purple">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <ellipse cx="12" cy="5" rx="9" ry="3"/>
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
              </svg>
            </div>
            <h3 class="card-title">数据管理</h3>
          </div>
          <div class="card-content">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">存储空间</span>
                <span class="setting-desc">{{ formatBytes(storageInfo.used) }} / {{ formatBytes(storageInfo.limit) }}</span>
              </div>
              <div class="storage-bar">
                <div class="storage-fill" :style="{ width: storagePercentage + '%' }"></div>
              </div>
            </div>
            <div class="action-buttons">
              <button class="action-btn" @click="handleExport">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                导出数据
              </button>
              <button class="action-btn" @click="handleImport">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                导入数据
              </button>
            </div>
          </div>
        </div>
        
        <div class="settings-card glass-card-elevated warning-card">
          <div class="card-header">
            <div class="card-icon card-icon-orange">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <h3 class="card-title">安全警告</h3>
          </div>
          <div class="card-content">
            <div class="warning-box">
              <p>忘记主密码将导致所有加密数据永久丢失，无法恢复。请务必牢记您的主密码，或将其安全保存在其他位置。</p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="save-section">
        <button class="save-button" :class="{ loading: saving }" :disabled="saving" @click="handleSave">
          <span v-if="!saving">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            保存设置
          </span>
          <span v-else class="loading-content">
            <span class="spinner"></span>
            保存中...
          </span>
        </button>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import AppLayout from '@/components/AppLayout.vue'
import { useMessage } from 'naive-ui'
import { useAuthStore } from '@/stores/auth'
import { getStorageUsage, exportData, importData } from '@/utils/backup'
import { db } from '@/db'

const authStore = useAuthStore()
const message = useMessage()

const theme = ref<'light' | 'dark' | 'auto'>('dark')
const autoLockMinutes = ref(5)
const saving = ref(false)
const storageInfo = ref({ used: 0, limit: 500 * 1024 * 1024 })

const themeOptions: Array<{ value: 'light' | 'dark' | 'auto'; label: string; icon: string }> = [
  { value: 'light', label: '浅色', icon: '☀️' },
  { value: 'dark', label: '深色', icon: '🌙' },
  { value: 'auto', label: '自动', icon: '⚙️' }
]

const autoLockOptions = [
  { label: '1 分钟', value: 1 },
  { label: '5 分钟', value: 5 },
  { label: '15 分钟', value: 15 },
  { label: '30 分钟', value: 30 },
  { label: '从不', value: 0 }
]

const storagePercentage = computed(() => {
  if (!storageInfo.value.limit) return 0
  return Math.round((storageInfo.value.used / storageInfo.value.limit) * 100)
})

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const handleSave = async () => {
  saving.value = true
  try {
    await authStore.updateSettings({
      theme: theme.value,
      autoLockMinutes: autoLockMinutes.value
    })
    message.success('设置已保存')
  } catch (e) {
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

const handleExport = async () => {
  try {
    const passwords = await db.passwords.toArray()
    const records = await db.records.toArray()
    const data = JSON.stringify({ passwords, records, exportedAt: Date.now() }, null, 2)
    await exportData(data, `datavault-backup-${Date.now()}.json`)
    message.success('导出成功')
  } catch (e) {
    message.error('导出失败')
  }
}

const handleImport = async () => {
  try {
    const text = await importData()
    if (!text) return

    const data = JSON.parse(text)
    if (data.passwords && data.records) {
      await db.passwords.bulkPut(data.passwords)
      await db.records.bulkPut(data.records)
      message.success('导入成功，请刷新页面')
    } else {
      message.error('文件格式不正确')
    }
  } catch (e) {
    message.error('导入失败')
  }
}

onMounted(async () => {
  if (authStore.settings) {
    theme.value = authStore.settings.theme
    autoLockMinutes.value = authStore.settings.autoLockMinutes
  }
  storageInfo.value = await getStorageUsage()
})
</script>

<style scoped>
.settings-page {
  max-width: 900px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 32px;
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

.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.settings-card {
  padding: 24px;
}

.warning-card {
  grid-column: 1 / -1;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
}

.card-icon {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.2) 0%, rgba(0, 212, 255, 0.05) 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00d4ff;
}

.card-icon-green {
  background: linear-gradient(135deg, rgba(0, 255, 136, 0.2) 0%, rgba(0, 255, 136, 0.05) 100%);
  color: #00ff88;
}

.card-icon-purple {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(168, 85, 247, 0.05) 100%);
  color: #a855f7;
}

.card-icon-orange {
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.2) 0%, rgba(255, 107, 53, 0.05) 100%);
  color: #ff6b35;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin: 0;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.setting-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.setting-label {
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
}

.setting-desc {
  font-size: 12px;
  color: #64748b;
}

.theme-selector {
  display: flex;
  gap: 8px;
}

.theme-option {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 8px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  color: #94a3b8;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.theme-option:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
}

.theme-option.active {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.15) 0%, rgba(168, 85, 247, 0.1) 100%);
  border-color: rgba(0, 212, 255, 0.4);
  color: #00d4ff;
}

.theme-icon {
  font-size: 20px;
}

.select-wrapper {
  position: relative;
}

.tech-select {
  width: 100%;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;
  outline: none;
  transition: all 0.3s ease;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
}

.tech-select:focus {
  border-color: #00d4ff;
  box-shadow: 0 0 0 3px rgba(0, 212, 255, 0.1);
}

.storage-bar {
  height: 6px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  overflow: hidden;
}

.storage-fill {
  height: 100%;
  background: linear-gradient(90deg, #00d4ff, #a855f7);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #94a3b8;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.15);
}

.warning-box {
  padding: 16px;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.2);
  border-radius: 10px;
}

.warning-box p {
  margin: 0;
  font-size: 13px;
  color: #f59e0b;
  line-height: 1.6;
}

.save-section {
  display: flex;
  justify-content: flex-end;
}

.save-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 32px;
  background: linear-gradient(135deg, #00d4ff 0%, #a855f7 100%);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.save-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0, 212, 255, 0.3);
}

.save-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid transparent;
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: rotate 0.8s linear infinite;
}

@media (max-width: 768px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .save-section {
    justify-content: stretch;
  }
  
  .save-button {
    width: 100%;
  }
}
</style>
