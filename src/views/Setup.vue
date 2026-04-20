<template>
  <div class="setup-page">
    <canvas ref="canvasRef" class="particle-canvas"></canvas>
    
    <div class="setup-container">
      <div class="setup-card tech-border">
        <div class="card-glow"></div>
        
        <div class="logo-section">
          <div class="logo-icon-wrapper">
            <div class="logo-ring logo-ring-1"></div>
            <div class="logo-ring logo-ring-2"></div>
            <div class="logo-icon">
              <svg width="64" height="64" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 2L4 8V16C4 23.732 9.268 30.536 16 32C22.732 30.536 28 23.732 28 16V8L16 2Z" stroke="url(#setupGradient)" stroke-width="2" fill="none"/>
                <circle cx="16" cy="14" r="4" fill="url(#setupGradient)"/>
                <path d="M16 18V24" stroke="url(#setupGradient)" stroke-width="2"/>
                <defs>
                  <linearGradient id="setupGradient" x1="4" y1="2" x2="28" y2="32" gradientUnits="userSpaceOnUse">
                    <stop stop-color="#00d4ff"/>
                    <stop offset="1" stop-color="#a855f7"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
          <h1 class="logo-title gradient-text">初始化 DataVault</h1>
          <p class="logo-subtitle">创建您的主密码以开始使用</p>
        </div>
        
        <div class="warning-banner">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <span>请务必牢记您的主密码，遗忘将导致数据永久丢失</span>
        </div>
        
        <form class="setup-form" @submit.prevent="handleSubmit">
          <div class="input-group">
            <label class="input-label">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
              设置主密码
            </label>
            <div class="input-wrapper" :class="{ focused: focusedField === 'password' }">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="至少6位字符"
                @focus="focusedField = 'password'"
                @blur="focusedField = null"
              />
              <button type="button" class="toggle-btn" @click="showPassword = !showPassword">
                <svg v-if="showPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </div>
            <div class="strength-meter" v-if="form.password">
              <div class="strength-bar">
                <div class="strength-fill" :style="{ width: passwordStrength.width, background: passwordStrength.color }"></div>
              </div>
              <span class="strength-text" :style="{ color: passwordStrength.color }">{{ passwordStrength.label }}</span>
            </div>
          </div>
          
          <div class="input-group">
            <label class="input-label">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              确认主密码
            </label>
            <div class="input-wrapper" :class="{ focused: focusedField === 'confirm', error: confirmError }">
              <input
                v-model="form.confirmPassword"
                :type="showConfirm ? 'text' : 'password'"
                placeholder="再次输入密码"
                @focus="focusedField = 'confirm'"
                @blur="handleConfirmBlur"
              />
              <button type="button" class="toggle-btn" @click="showConfirm = !showConfirm">
                <svg v-if="showConfirm" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </div>
            <transition name="fade">
              <span v-if="confirmError" class="error-text">两次密码输入不一致</span>
            </transition>
          </div>
          
          <button
            type="submit"
            class="submit-button"
            :class="{ loading: loading }"
            :disabled="loading || !canSubmit"
          >
            <span class="button-content">
              <svg v-if="!loading" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
              </svg>
              <span v-if="loading" class="spinner"></span>
              <span>{{ loading ? '创建中...' : '创建密码保险库' }}</span>
            </span>
          </button>
        </form>
        
        <div class="features-list">
          <div class="feature-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            <span>AES-256 加密</span>
          </div>
          <div class="feature-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
            </svg>
            <span>本地存储</span>
          </div>
          <div class="feature-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>自动锁定</span>
          </div>
        </div>
      </div>
      
      <div class="scan-line"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const message = useMessage()

const form = ref({
  password: '',
  confirmPassword: ''
})
const loading = ref(false)
const showPassword = ref(false)
const showConfirm = ref(false)
const focusedField = ref<string | null>(null)
const confirmError = ref(false)
const canvasRef = ref<HTMLCanvasElement | null>(null)

let animationId: number
let particles: Array<{
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
}>

const initParticles = (canvas: HTMLCanvasElement) => {
  particles = []
  const particleCount = 80
  
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.5 + 0.2
    })
  }
}

const animateParticles = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  particles.forEach((p, i) => {
    p.x += p.vx
    p.y += p.vy
    
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1
    
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(168, 85, 247, ${p.opacity})`
    ctx.fill()
    
    particles.forEach((p2, j) => {
      if (i === j) return
      const dx = p.x - p2.x
      const dy = p.y - p2.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      
      if (dist < 120) {
        ctx.beginPath()
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(p2.x, p2.y)
        ctx.strokeStyle = `rgba(168, 85, 247, ${0.08 * (1 - dist / 120)})`
        ctx.lineWidth = 0.5
        ctx.stroke()
      }
    })
  })
  
  animationId = requestAnimationFrame(() => animateParticles(canvas, ctx))
}

const resizeCanvas = () => {
  if (!canvasRef.value) return
  const canvas = canvasRef.value
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  initParticles(canvas)
}

const passwordStrength = computed(() => {
  const pwd = form.value.password
  if (pwd.length < 6) {
    return { width: '25%', color: '#ef4444', label: '太短' }
  }
  
  let score = 0
  if (pwd.length >= 8) score++
  if (pwd.length >= 12) score++
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++
  if (/\d/.test(pwd)) score++
  if (/[^a-zA-Z0-9]/.test(pwd)) score++
  
  if (score <= 2) return { width: '50%', color: '#f59e0b', label: '中等' }
  if (score <= 3) return { width: '75%', color: '#3b82f6', label: '良好' }
  return { width: '100%', color: '#00ff88', label: '强' }
})

const canSubmit = computed(() => {
  return form.value.password.length >= 6 && 
         form.value.password === form.value.confirmPassword
})

const handleConfirmBlur = () => {
  focusedField.value = null
  if (form.value.confirmPassword && form.value.password !== form.value.confirmPassword) {
    confirmError.value = true
  } else {
    confirmError.value = false
  }
}

const handleSubmit = async () => {
  if (form.value.password.length < 6) {
    message.warning('密码至少需要6位字符')
    return
  }
  
  if (form.value.password !== form.value.confirmPassword) {
    confirmError.value = true
    message.warning('两次密码输入不一致')
    return
  }
  
  loading.value = true
  try {
    await authStore.setupMasterPassword(form.value.password)
    message.success('创建成功，欢迎使用 DataVault')
    router.push('/home')
  } catch (e) {
    message.error('创建失败，请重试')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (canvasRef.value) {
    resizeCanvas()
    const ctx = canvasRef.value.getContext('2d')
    if (ctx) {
      animateParticles(canvasRef.value, ctx)
    }
    window.addEventListener('resize', resizeCanvas)
  }
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<style scoped>
.setup-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.particle-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.setup-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 460px;
  padding: 20px;
}

.setup-card {
  position: relative;
  background: rgba(15, 15, 35, 0.8);
  backdrop-filter: blur(30px);
  -webkit-backdrop-filter: blur(30px);
  border-radius: 24px;
  padding: 48px 40px;
  overflow: hidden;
  animation: fade-in-scale 0.6s ease;
}

.card-glow {
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(
    circle at center,
    rgba(168, 85, 247, 0.08) 0%,
    rgba(0, 212, 255, 0.05) 30%,
    transparent 60%
  );
  pointer-events: none;
}

.logo-section {
  text-align: center;
  margin-bottom: 28px;
}

.logo-icon-wrapper {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto 20px;
}

.logo-ring {
  position: absolute;
  border: 2px solid transparent;
  border-radius: 50%;
  animation: rotate 8s linear infinite;
}

.logo-ring-1 {
  inset: 0;
  background: linear-gradient(#0f0f23, #0f0f23) padding-box,
              linear-gradient(90deg, #a855f7, transparent, #00d4ff, transparent) border-box;
}

.logo-ring-2 {
  inset: 10px;
  animation-direction: reverse;
  animation-duration: 12s;
  background: linear-gradient(#0f0f23, #0f0f23) padding-box,
              linear-gradient(180deg, transparent, #a855f7, transparent) border-box;
}

.logo-icon {
  position: absolute;
  inset: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: float 3s ease-in-out infinite;
}

.logo-title {
  font-size: 26px;
  font-weight: 700;
  margin-bottom: 8px;
  letter-spacing: -1px;
}

.logo-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.warning-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.2);
  border-radius: 12px;
  margin-bottom: 28px;
  color: #f59e0b;
  font-size: 13px;
}

.warning-banner svg {
  flex-shrink: 0;
}

.setup-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #94a3b8;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.input-wrapper.focused {
  border-color: #00d4ff;
  box-shadow: 0 0 0 3px rgba(0, 212, 255, 0.15), 0 0 30px rgba(0, 212, 255, 0.1);
  background: rgba(0, 212, 255, 0.03);
}

.input-wrapper.error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.input-wrapper input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  padding: 14px 16px;
  font-size: 15px;
  color: #ffffff;
}

.input-wrapper input::placeholder {
  color: #4a5568;
}

.toggle-btn {
  padding: 0 14px;
  background: transparent;
  border: none;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: color 0.3s ease;
}

.toggle-btn:hover {
  color: #00d4ff;
}

.strength-meter {
  display: flex;
  align-items: center;
  gap: 12px;
}

.strength-bar {
  flex: 1;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: 2px;
  transition: all 0.3s ease;
}

.strength-text {
  font-size: 12px;
  font-weight: 600;
  min-width: 40px;
}

.error-text {
  font-size: 12px;
  color: #ef4444;
}

.submit-button {
  width: 100%;
  padding: 16px 24px;
  background: linear-gradient(135deg, #a855f7 0%, #00d4ff 100%);
  background-size: 200% 200%;
  border: none;
  border-radius: 12px;
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  margin-top: 8px;
}

.submit-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.2),
    transparent
  );
  transition: left 0.5s ease;
}

.submit-button:hover:not(:disabled)::before {
  left: 100%;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 40px rgba(168, 85, 247, 0.3);
  background-position: 100% 0;
}

.submit-button:active:not(:disabled) {
  transform: translateY(0);
}

.submit-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.button-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid transparent;
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: rotate 0.8s linear infinite;
}

.features-list {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #64748b;
}

.feature-item svg {
  color: #00d4ff;
}

.scan-line {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #a855f7, transparent);
  animation: scan-line 5s linear infinite;
  opacity: 0.3;
  pointer-events: none;
}

@media (max-width: 480px) {
  .setup-card {
    padding: 36px 24px;
  }
  
  .logo-title {
    font-size: 22px;
  }
  
  .features-list {
    flex-wrap: wrap;
    gap: 12px;
  }
}
</style>
