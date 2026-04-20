<template>
  <AppLayout>
    <div class="passwords-page">
      <header class="page-header">
        <div class="header-content">
          <h1 class="page-title">
            <span class="gradient-text">密码管理</span>
          </h1>
          <p class="page-subtitle">安全管理您的所有密码凭证</p>
        </div>
        <button class="add-button" @click="router.push('/passwords/add')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="16"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          添加密码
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
            placeholder="搜索密码..."
          />
        </div>
      </div>
      
      <div v-if="filteredPasswords.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <h3 class="empty-title">暂无密码</h3>
        <p class="empty-desc">点击上方按钮添加您的第一个密码</p>
      </div>
      
      <div v-else class="password-list">
        <div
          v-for="(p, index) in filteredPasswords"
          :key="p.id"
          class="password-item"
          :style="{ animationDelay: `${index * 0.05}s` }"
          @click="router.push(`/passwords/${p.id}`)"
        >
          <div class="item-icon">
            <span v-if="p.icon">{{ p.icon }}</span>
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          
          <div class="item-content">
            <span class="item-title">{{ p.title }}</span>
            <span class="item-subtitle">{{ p.username }}</span>
          </div>
          
          <div class="item-badges">
            <span v-if="p.favorite" class="badge badge-star">⭐</span>
            <span v-if="p.category" class="badge badge-category">{{ p.category }}</span>
          </div>
          
          <div class="item-arrow">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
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
import { usePasswordStore } from '@/stores/passwords'

const router = useRouter()
const passwordStore = usePasswordStore()
const search = ref('')

const filteredPasswords = computed(() => {
  if (!search.value) return passwordStore.decryptedPasswords
  const q = search.value.toLowerCase()
  return passwordStore.decryptedPasswords.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.username.toLowerCase().includes(q) ||
      p.url?.toLowerCase().includes(q)
  )
})

onMounted(() => {
  passwordStore.loadPasswords()
})
</script>

<style scoped>
.passwords-page {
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
  margin-bottom: 24px;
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
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00d4ff;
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

.password-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.password-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  animation: fade-in-up 0.4s ease forwards;
  opacity: 0;
}

.password-item:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(0, 212, 255, 0.3);
  transform: translateX(4px);
}

.item-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.15) 0%, rgba(168, 85, 247, 0.1) 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #00d4ff;
  flex-shrink: 0;
}

.item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.item-title {
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-subtitle {
  font-size: 13px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-badges {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.badge {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.badge-star {
  background: rgba(255, 215, 0, 0.15);
}

.badge-category {
  background: rgba(0, 212, 255, 0.1);
  color: #00d4ff;
}

.item-arrow {
  color: #4a5568;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.password-item:hover .item-arrow {
  color: #00d4ff;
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
  
  .item-badges {
    display: none;
  }
}
</style>
