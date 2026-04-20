<template>
  <AppLayout>
    <div class="home-page">
      <header class="page-header">
        <div class="header-content">
          <h1 class="page-title">
            <span class="greeting">欢迎回来</span>
            <span class="gradient-text">控制中心</span>
          </h1>
          <p class="page-subtitle">实时监控您的数据安全状态</p>
        </div>
        <div class="header-decoration">
          <div class="deco-ring deco-ring-1"></div>
          <div class="deco-ring deco-ring-2"></div>
        </div>
      </header>
      
      <div class="stats-grid">
        <div class="stat-card glass-card-elevated stat-card-cyan" style="animation-delay: 0.1s">
          <div class="stat-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ passwordStore.passwords.length }}</span>
            <span class="stat-label">密码数量</span>
          </div>
          <div class="stat-glow"></div>
        </div>
        
        <div class="stat-card glass-card-elevated stat-card-purple" style="animation-delay: 0.2s">
          <div class="stat-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ recordStore.records.length }}</span>
            <span class="stat-label">记录数量</span>
          </div>
          <div class="stat-glow"></div>
        </div>
        
        <div class="stat-card glass-card-elevated stat-card-green" style="animation-delay: 0.3s">
          <div class="stat-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <polyline points="9 12 11 14 15 10"/>
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-value">100%</span>
            <span class="stat-label">安全评分</span>
          </div>
          <div class="stat-glow"></div>
        </div>
        
        <div class="stat-card glass-card-elevated stat-card-orange" style="animation-delay: 0.4s">
          <div class="stat-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ currentTime }}</span>
            <span class="stat-label">最后活动</span>
          </div>
          <div class="stat-glow"></div>
        </div>
      </div>
      
      <div class="main-grid">
        <div class="content-card glass-card-elevated quick-actions">
          <div class="card-header">
            <h3 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
              快捷操作
            </h3>
          </div>
          <div class="actions-grid">
            <button class="action-button" @click="router.push('/passwords/add')">
              <div class="action-icon action-icon-cyan">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="16"/>
                  <line x1="8" y1="12" x2="16" y2="12"/>
                </svg>
              </div>
              <span class="action-label">添加密码</span>
            </button>
            
            <button class="action-button" @click="router.push('/records/add')">
              <div class="action-icon action-icon-purple">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="12" y1="18" x2="12" y2="12"/>
                  <line x1="9" y1="15" x2="15" y2="15"/>
                </svg>
              </div>
              <span class="action-label">添加记录</span>
            </button>
            
            <button class="action-button" @click="router.push('/passwords')">
              <div class="action-icon action-icon-green">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <span class="action-label">查看密码</span>
            </button>
            
            <button class="action-button" @click="router.push('/records')">
              <div class="action-icon action-icon-orange">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <ellipse cx="12" cy="5" rx="9" ry="3"/>
                  <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                  <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
                </svg>
              </div>
              <span class="action-label">查看记录</span>
            </button>
          </div>
        </div>
        
        <div class="content-card glass-card-elevated security-status">
          <div class="card-header">
            <h3 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              安全状态
            </h3>
            <span class="status-badge status-badge-safe">
              <span class="status-dot"></span>
              保护中
            </span>
          </div>
          <div class="security-items">
            <div class="security-item">
              <div class="security-item-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <div class="security-item-content">
                <span class="security-item-label">加密状态</span>
                <span class="security-item-value">AES-256 活跃</span>
              </div>
              <div class="security-item-status status-on">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
            </div>
            
            <div class="security-item">
              <div class="security-item-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                </svg>
              </div>
              <div class="security-item-content">
                <span class="security-item-label">数据存储</span>
                <span class="security-item-value">本地安全</span>
              </div>
              <div class="security-item-status status-on">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
            </div>
            
            <div class="security-item">
              <div class="security-item-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <div class="security-item-content">
                <span class="security-item-label">会话管理</span>
                <span class="security-item-value">已锁定</span>
              </div>
              <div class="security-item-status status-on">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
        
        <div class="content-card glass-card-elevated recent-activity">
          <div class="card-header">
            <h3 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              快速导航
            </h3>
          </div>
          <div class="nav-links">
            <a class="nav-link" @click.prevent="router.push('/passwords')">
              <div class="nav-link-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </div>
              <div class="nav-link-content">
                <span class="nav-link-title">密码管理</span>
                <span class="nav-link-desc">管理您所有的密码凭证</span>
              </div>
              <div class="nav-link-arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </div>
            </a>
            
            <a class="nav-link" @click.prevent="router.push('/records')">
              <div class="nav-link-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
              </div>
              <div class="nav-link-content">
                <span class="nav-link-title">记录管理</span>
                <span class="nav-link-desc">管理您的自定义数据记录</span>
              </div>
              <div class="nav-link-arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </div>
            </a>
            
            <a class="nav-link" @click.prevent="router.push('/settings')">
              <div class="nav-link-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
              </div>
              <div class="nav-link-content">
                <span class="nav-link-title">系统设置</span>
                <span class="nav-link-desc">配置应用偏好和安全性</span>
              </div>
              <div class="nav-link-arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import { usePasswordStore } from '@/stores/passwords'
import { useRecordStore } from '@/stores/records'

const router = useRouter()
const passwordStore = usePasswordStore()
const recordStore = useRecordStore()

const currentTime = ref('刚刚')

onMounted(() => {
  passwordStore.loadPasswords()
  recordStore.loadRecords()
  updateTime()
})

const updateTime = () => {
  currentTime.value = '刚刚'
}
</script>

<style scoped>
.home-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  position: relative;
  margin-bottom: 32px;
  padding: 24px 0;
}

.header-content {
  position: relative;
  z-index: 1;
}

.page-title {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
}

.greeting {
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.page-title h1 {
  font-size: 32px;
  font-weight: 700;
  margin: 0;
  letter-spacing: -1px;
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

.header-decoration {
  position: absolute;
  top: 0;
  right: 0;
  width: 200px;
  height: 200px;
  pointer-events: none;
}

.deco-ring {
  position: absolute;
  border: 1px solid rgba(0, 212, 255, 0.1);
  border-radius: 50%;
}

.deco-ring-1 {
  width: 120px;
  height: 120px;
  top: 10px;
  right: 40px;
  animation: rotate 20s linear infinite;
}

.deco-ring-2 {
  width: 180px;
  height: 180px;
  top: -20px;
  right: 0;
  animation: rotate-reverse 30s linear infinite;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  position: relative;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  overflow: hidden;
  animation: fade-in-up 0.6s ease forwards;
  opacity: 0;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-card-cyan .stat-icon {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.2) 0%, rgba(0, 212, 255, 0.05) 100%);
  color: #00d4ff;
}

.stat-card-purple .stat-icon {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(168, 85, 247, 0.05) 100%);
  color: #a855f7;
}

.stat-card-green .stat-icon {
  background: linear-gradient(135deg, rgba(0, 255, 136, 0.2) 0%, rgba(0, 255, 136, 0.05) 100%);
  color: #00ff88;
}

.stat-card-orange .stat-icon {
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.2) 0%, rgba(255, 107, 53, 0.05) 100%);
  color: #ff6b35;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: #64748b;
}

.stat-glow {
  position: absolute;
  bottom: -50%;
  left: -20%;
  width: 140%;
  height: 100%;
  background: radial-gradient(ellipse at center, var(--glow-color, rgba(0, 212, 255, 0.1)) 0%, transparent 70%);
  pointer-events: none;
}

.stat-card-cyan .stat-glow {
  --glow-color: rgba(0, 212, 255, 0.15);
}

.stat-card-purple .stat-glow {
  --glow-color: rgba(168, 85, 247, 0.15);
}

.stat-card-green .stat-glow {
  --glow-color: rgba(0, 255, 136, 0.15);
}

.stat-card-orange .stat-glow {
  --glow-color: rgba(255, 107, 53, 0.15);
}

.main-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: auto auto;
  gap: 20px;
}

.quick-actions {
  grid-column: 1;
  grid-row: 1;
  animation: fade-in-up 0.6s ease forwards;
  animation-delay: 0.2s;
  opacity: 0;
}

.security-status {
  grid-column: 2;
  grid-row: 1;
  animation: fade-in-up 0.6s ease forwards;
  animation-delay: 0.3s;
  opacity: 0;
}

.recent-activity {
  grid-column: 1 / -1;
  grid-row: 2;
  animation: fade-in-up 0.6s ease forwards;
  animation-delay: 0.4s;
  opacity: 0;
}

.content-card {
  padding: 24px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  margin: 0;
}

.card-title svg {
  color: #00d4ff;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status-badge-safe {
  background: rgba(0, 255, 136, 0.1);
  color: #00ff88;
  border: 1px solid rgba(0, 255, 136, 0.2);
}

.status-dot {
  width: 6px;
  height: 6px;
  background: #00ff88;
  border-radius: 50%;
  animation: glow-pulse 2s ease-in-out infinite;
  box-shadow: 0 0 8px #00ff88;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.action-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-button:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.action-icon-cyan {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.2) 0%, rgba(0, 212, 255, 0.05) 100%);
  color: #00d4ff;
}

.action-icon-purple {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(168, 85, 247, 0.05) 100%);
  color: #a855f7;
}

.action-icon-green {
  background: linear-gradient(135deg, rgba(0, 255, 136, 0.2) 0%, rgba(0, 255, 136, 0.05) 100%);
  color: #00ff88;
}

.action-icon-orange {
  background: linear-gradient(135deg, rgba(255, 107, 53, 0.2) 0%, rgba(255, 107, 53, 0.05) 100%);
  color: #ff6b35;
}

.action-button:hover .action-icon {
  transform: scale(1.1);
}

.action-label {
  font-size: 13px;
  font-weight: 500;
  color: #94a3b8;
  transition: color 0.3s ease;
}

.action-button:hover .action-label {
  color: #ffffff;
}

.security-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.security-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.security-item:hover {
  background: rgba(255, 255, 255, 0.04);
}

.security-item-icon {
  width: 36px;
  height: 36px;
  background: rgba(0, 212, 255, 0.1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00d4ff;
}

.security-item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.security-item-label {
  font-size: 12px;
  color: #64748b;
}

.security-item-value {
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
}

.security-item-status {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-on {
  background: rgba(0, 255, 136, 0.1);
  color: #00ff88;
}

.nav-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(0, 212, 255, 0.2);
  transform: translateX(4px);
}

.nav-link-icon {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.15) 0%, rgba(168, 85, 247, 0.1) 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00d4ff;
}

.nav-link-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-link-title {
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
}

.nav-link-desc {
  font-size: 13px;
  color: #64748b;
}

.nav-link-arrow {
  color: #4a5568;
  transition: all 0.3s ease;
}

.nav-link:hover .nav-link-arrow {
  color: #00d4ff;
  transform: translateX(4px);
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .main-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-actions,
  .security-status,
  .recent-activity {
    grid-column: 1;
    grid-row: auto;
  }
}

@media (max-width: 768px) {
  .page-title h1 {
    font-size: 24px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .actions-grid {
    grid-template-columns: 1fr;
  }
  
  .content-card {
    padding: 20px;
  }
}
</style>
