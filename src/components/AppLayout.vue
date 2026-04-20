<template>
  <n-layout has-sider class="app-layout">
    <n-layout-sider
      bordered
      collapse-mode="width"
      :collapsed-width="80"
      :width="260"
      show-trigger="arrow-circle"
      :collapsed="isCollapsed"
      class="tech-sider"
      @update:collapsed="handleCollapse"
    >
      <div class="sidebar-header">
        <div class="logo-container" :class="{ collapsed: isCollapsed }">
          <div class="logo-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 2L4 8V16C4 23.732 9.268 30.536 16 32C22.732 30.536 28 23.732 28 16V8L16 2Z" stroke="url(#logoGradient)" stroke-width="2" fill="none"/>
              <circle cx="16" cy="14" r="4" fill="url(#logoGradient)"/>
              <path d="M16 18V24" stroke="url(#logoGradient)" stroke-width="2"/>
              <defs>
                <linearGradient id="logoGradient" x1="4" y1="2" x2="28" y2="32" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#00d4ff"/>
                  <stop offset="1" stop-color="#a855f7"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <transition name="fade">
            <span v-if="!isCollapsed" class="logo-text gradient-text">DataVault</span>
          </transition>
        </div>
        
        <button class="collapse-btn" @click="handleCollapse(!isCollapsed)">
          <n-icon :component="isCollapsed ? ChevronForwardOutline : ChevronBackOutline" />
        </button>
      </div>
      
      <div class="menu-container">
        <n-menu
          :value="activeKey"
          :options="menuOptions"
          :collapsed="isCollapsed"
          :collapsed-width="80"
          :collapsed-icon-size="20"
          @update:value="handleMenuUpdate"
          class="tech-menu"
        />
      </div>
      
      <div class="sidebar-footer">
        <div class="user-section" :class="{ collapsed: isCollapsed }">
          <div class="user-avatar">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" stroke="url(#avatarGradient)" stroke-width="2" fill="none"/>
              <circle cx="16" cy="12" r="5" fill="url(#avatarGradient)"/>
              <path d="M6 28C6 22.477 10.477 18 16 18C21.523 18 26 22.477 26 28" stroke="url(#avatarGradient)" stroke-width="2" stroke-linecap="round"/>
              <defs>
                <linearGradient id="avatarGradient" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#00d4ff"/>
                  <stop offset="1" stop-color="#a855f7"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <transition name="fade">
            <div v-if="!isCollapsed" class="user-info">
              <span class="user-name">安全模式</span>
              <span class="user-status">
                <span class="status-dot"></span>
                已解锁
              </span>
            </div>
          </transition>
        </div>
        
        <button class="lock-button" :class="{ collapsed: isCollapsed }" @click="handleLock">
          <n-icon :component="LockClosedOutline" />
          <span v-if="!isCollapsed">锁定</span>
        </button>
      </div>
    </n-layout-sider>
    
    <n-layout-content class="main-content">
      <div class="content-wrapper">
        <slot />
      </div>
    </n-layout-content>
  </n-layout>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { NLayout, NLayoutSider, NLayoutContent, NMenu, NIcon } from 'naive-ui'
import { 
  HomeOutline,
  KeyOutline,
  DocumentTextOutline,
  SettingsOutline,
  ChevronForwardOutline,
  ChevronBackOutline,
  LockClosedOutline,
  RestaurantOutline,
  LeafOutline,
  FastFoodOutline,
  BookOutline,
  CartOutline,
  ListOutline,
  TimeOutline,
  BarChartOutline
} from '@vicons/ionicons5'

import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const isCollapsed = ref(false)

const activeKey = computed(() => route.path)

const menus = [
  { label: '仪表盘', key: '/home', icon: HomeOutline },
  { label: '密码管理', key: '/passwords', icon: KeyOutline },
  { label: '记录管理', key: '/records', icon: DocumentTextOutline },
  { label: '菜单管理', key: '/menu/ingredients', icon: RestaurantOutline, children: [
    { label: '原材料', key: '/menu/ingredients', icon: LeafOutline },
    { label: '菜品管理', key: '/menu/dishes', icon: FastFoodOutline },
    { label: '食谱管理', key: '/menu/recipes', icon: BookOutline },
    { label: '点菜', key: '/menu/order', icon: CartOutline },
    { label: '生成菜单', key: '/menu/generate', icon: ListOutline },
    { label: '历史记录', key: '/menu/history', icon: TimeOutline },
    { label: '数据统计', key: '/menu/statistics', icon: BarChartOutline }
  ]},
  { label: '系统设置', key: '/settings', icon: SettingsOutline }
]

const menuOptions = menus.map(m => {
  if (m.children) {
    return {
      label: m.label,
      key: m.key,
      icon: () => h(NIcon, null, { default: () => h(m.icon) }),
      children: m.children.map(c => ({
        label: c.label,
        key: c.key,
        icon: () => h(NIcon, null, { default: () => h(c.icon) })
      }))
    }
  }
  return {
    label: m.label,
    key: m.key,
    icon: () => h(NIcon, null, { default: () => h(m.icon) })
  }
})

const handleMenuUpdate = (key: string) => {
  router.push(key)
}

const handleLock = () => {
  authStore.lock()
  router.push('/unlock')
}

const handleCollapse = (collapsed: boolean) => {
  isCollapsed.value = collapsed
}
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
}

.tech-sider {
  background: rgba(10, 10, 26, 0.85) !important;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-right: 1px solid rgba(255, 255, 255, 0.06) !important;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.tech-sider :deep(.n-layout-sider-scroll-container) {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.sidebar-header {
  padding: 20px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.logo-container.collapsed {
  justify-content: center;
}

.logo-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: float 3s ease-in-out infinite;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;
  white-space: nowrap;
}

.collapse-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  color: #94a3b8;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.collapse-btn:hover {
  background: rgba(0, 212, 255, 0.15);
  color: #00d4ff;
}

.menu-container {
  flex: 1;
  padding: 16px 12px;
  overflow-y: auto;
}

.tech-menu {
  background: transparent;
}

.tech-menu :deep(.n-menu-item) {
  margin: 4px 0;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.tech-menu :deep(.n-menu-item:hover) {
  background: rgba(255, 255, 255, 0.05);
}

.tech-menu :deep(.n-menu-item-content--selected) {
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.15) 0%, rgba(168, 85, 247, 0.1) 100%) !important;
}

.tech-menu :deep(.n-menu-item-content) {
  padding: 10px 16px !important;
  border-radius: 10px;
}

.tech-menu :deep(.n-menu-item-content__icon) {
  color: #64748b;
  transition: color 0.3s ease;
}

.tech-menu :deep(.n-menu-item:hover .n-menu-item-content__icon),
.tech-menu :deep(.n-menu-item-content--selected .n-menu-item-content__icon) {
  color: #00d4ff;
}

.tech-menu :deep(.n-menu-item-content__text) {
  color: #94a3b8;
  font-weight: 500;
  transition: color 0.3s ease;
}

.tech-menu :deep(.n-menu-item:hover .n-menu-item-content__text),
.tech-menu :deep(.n-menu-item-content--selected .n-menu-item-content__text) {
  color: #ffffff;
}

.tech-menu :deep(.n-menu-item-content--selected .n-menu-item-content__text) {
  background: linear-gradient(135deg, #00d4ff, #a855f7);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 600;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.user-section.collapsed {
  justify-content: center;
  padding: 8px;
}

.user-avatar {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-status {
  font-size: 11px;
  color: #64748b;
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 6px;
  height: 6px;
  background: #00ff88;
  border-radius: 50%;
  animation: glow-pulse 2s ease-in-out infinite;
  box-shadow: 0 0 8px #00ff88;
}

.lock-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border: 1px solid rgba(239, 68, 68, 0.3);
  background: rgba(239, 68, 68, 0.1);
  border-radius: 10px;
  color: #ef4444;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.lock-button:hover {
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(239, 68, 68, 0.5);
  box-shadow: 0 0 20px rgba(239, 68, 68, 0.2);
  transform: translateY(-2px);
}

.lock-button:active {
  transform: translateY(0);
}

.lock-button.collapsed {
  padding: 12px;
}

.main-content {
  margin-left: 260px;
  transition: margin-left 0.3s ease;
  background: transparent !important;
  min-height: 100vh;
}

.content-wrapper {
  padding: 24px;
  animation: fade-in 0.4s ease;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .main-content {
    margin-left: 80px;
  }
  
  .content-wrapper {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .main-content {
    margin-left: 0;
  }
  
  .content-wrapper {
    padding: 12px;
  }
}
</style>
