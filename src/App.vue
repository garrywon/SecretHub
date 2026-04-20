<template>
  <n-config-provider :theme="darkTheme" :theme-overrides="themeOverrides">
    <n-message-provider>
      <n-dialog-provider>
        <div class="tech-background"></div>
        <router-view v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
        <div v-if="!isReady" class="loading-container">
          <div class="loading-logo">
            <span class="logo-icon">🔐</span>
            <span class="logo-text gradient-text">DataVault</span>
          </div>
          <div class="loading-bar">
            <div class="loading-bar-fill"></div>
          </div>
          <p class="loading-text">初始化中<span class="loading-dots"></span></p>
        </div>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { NConfigProvider, NMessageProvider, NDialogProvider, darkTheme } from 'naive-ui'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const isReady = ref(false)

const themeOverrides = computed(() => ({
  common: {
    primaryColor: '#00d4ff',
    primaryColorHover: '#33ddff',
    primaryColorPressed: '#00a8cc',
    primaryColorSuppl: '#a855f7',
    borderRadius: '8px',
    borderRadiusSmall: '6px',
    fontFamily: "'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    fontFamilyMono: "'JetBrains Mono', 'Fira Code', monospace",
    textColorBase: '#ffffff',
    textColor1: '#ffffff',
    textColor2: '#94a3b8',
    textColor3: '#64748b',
    bodyColor: '#0a0a1a',
    cardColor: 'rgba(20, 20, 40, 0.6)',
    modalColor: 'rgba(20, 20, 40, 0.9)',
    popoverColor: 'rgba(20, 20, 40, 0.9)',
    tableColor: 'rgba(20, 20, 40, 0.6)',
    inputColor: 'rgba(255, 255, 255, 0.05)',
    inputColorDisabled: 'rgba(255, 255, 255, 0.02)',
    actionColor: 'rgba(255, 255, 255, 0.06)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    dividerColor: 'rgba(255, 255, 255, 0.08)',
    hoverColor: 'rgba(0, 212, 255, 0.1)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  },
  Button: {
    colorPrimary: '#00d4ff',
    colorHoverPrimary: '#33ddff',
    colorPressedPrimary: '#00a8cc',
    borderRadiusMedium: '8px',
    borderRadiusSmall: '6px',
    heightMedium: '40px',
    fontWeight: '600',
    textColorPrimary: '#0a0a1a',
  },
  Card: {
    color: 'rgba(20, 20, 40, 0.6)',
    colorModal: 'rgba(20, 20, 40, 0.8)',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '16px',
    titleTextColor: '#ffffff',
    titleFontSizeMedium: '18px',
  },
  Input: {
    color: 'rgba(255, 255, 255, 0.05)',
    colorFocus: 'rgba(0, 212, 255, 0.1)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderHover: '1px solid rgba(0, 212, 255, 0.4)',
    borderFocus: '1px solid #00d4ff',
    borderRadius: '8px',
    heightMedium: '42px',
    caretColor: '#00d4ff',
    boxShadowFocus: '0 0 0 2px rgba(0, 212, 255, 0.2)',
  },
  Menu: {
    itemColorActive: 'rgba(0, 212, 255, 0.15)',
    itemColorActiveHover: 'rgba(0, 212, 255, 0.2)',
    itemColorHover: 'rgba(255, 255, 255, 0.05)',
    itemTextColorActive: '#00d4ff',
    itemTextColorActiveHover: '#00d4ff',
    itemTextColor: '#94a3b8',
    itemTextColorHover: '#ffffff',
    borderRadius: '8px',
  },
  Layout: {
    siderColor: 'rgba(10, 10, 26, 0.8)',
    color: 'transparent',
    headerColor: 'rgba(10, 10, 26, 0.8)',
    footerColor: 'rgba(10, 10, 26, 0.8)',
  },
  DataTable: {
    thColor: 'rgba(255, 255, 255, 0.03)',
    tdColor: 'transparent',
    thTextColor: '#94a3b8',
    tdTextColor: '#ffffff',
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: '12px',
  },
  Tag: {
    borderRadius: '6px',
  },
  Message: {
    colorSuccess: 'rgba(0, 255, 136, 0.15)',
    textColorSuccess: '#00ff88',
    colorError: 'rgba(239, 68, 68, 0.15)',
    textColorError: '#ef4444',
    colorWarning: 'rgba(245, 158, 11, 0.15)',
    textColorWarning: '#f59e0b',
    colorInfo: 'rgba(0, 212, 255, 0.15)',
    textColorInfo: '#00d4ff',
  },
  Dialog: {
    color: 'rgba(20, 20, 40, 0.95)',
    borderRadius: '16px',
    titleFontSizeMedium: '18px',
    titleTextColor: '#ffffff',
  },
  Form: {
    labelTextColor: '#94a3b8',
    feedbackTextColorError: '#ef4444',
  },
  Switch: {
    railColorActive: '#00d4ff',
  },
  Progress: {
    fillGradient: 'linear-gradient(90deg, #00d4ff, #a855f7)',
    railColor: 'rgba(255, 255, 255, 0.1)',
  },
}))

onMounted(async () => {
  if (!authStore.isInitialized) {
    await authStore.loadSettings()
  }
  setTimeout(() => {
    isReady.value = true
  }, 800)
})
</script>

<style scoped>
.loading-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.logo-icon {
  font-size: 48px;
  animation: float 2s ease-in-out infinite;
}

.logo-text {
  font-size: 36px;
  font-weight: 700;
  letter-spacing: -1px;
}

.loading-bar {
  width: 200px;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 16px;
}

.loading-bar-fill {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #00d4ff, #a855f7, #00d4ff);
  background-size: 200% 100%;
  animation: shimmer 1.5s linear infinite;
  border-radius: 2px;
}

.loading-text {
  color: #64748b;
  font-size: 14px;
}

.loading-dots::after {
  content: '';
  animation: loading-dots 1.5s infinite;
}
</style>
