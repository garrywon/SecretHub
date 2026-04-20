<template>
  <div class="unlock-page">
    <canvas ref="canvasRef" class="particle-canvas"></canvas>
    
    <div class="unlock-container">
      <div class="unlock-card tech-border">
        <div class="card-glow"></div>
        
        <div class="logo-section">
          <div class="logo-icon-wrapper">
            <div class="logo-ring logo-ring-1"></div>
            <div class="logo-ring logo-ring-2"></div>
            <div class="logo-icon">
              <svg width="64" height="64" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 2L4 8V16C4 23.732 9.268 30.536 16 32C22.732 30.536 28 23.732 28 16V8L16 2Z" stroke="url(#lockGradient)" stroke-width="2" fill="none"/>
                <circle cx="16" cy="14" r="4" fill="url(#lockGradient)"/>
                <path d="M16 18V24" stroke="url(#lockGradient)" stroke-width="2"/>
                <defs>
                  <linearGradient id="lockGradient" x1="4" y1="2" x2="28" y2="32" gradientUnits="userSpaceOnUse">
                    <stop stop-color="#00d4ff"/>
                    <stop offset="1" stop-color="#a855f7"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
          <h1 class="logo-title gradient-text">DataVault</h1>
          <p class="logo-subtitle">安全数据存储系统</p>
        </div>
        
        <div class="form-section">
          <div class="input-wrapper" :class="{ focused: isFocused, error: hasError }">
            <div class="input-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </div>
            <input
              ref="inputRef"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="输入主密码解锁"
              class="password-input"
              @focus="isFocused = true"
              @blur="isFocused = false"
              @keyup.enter="handleUnlock"
            />
            <button class="toggle-visibility" @click="showPassword = !showPassword">
              <svg v-if="showPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
              <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
          </div>
          
          <transition name="error">
            <div v-if="hasError" class="error-message">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {{ errorMessage }}
            </div>
          </transition>
        </div>
        
        <button
          class="unlock-button"
          :class="{ loading: loading }"
          :disabled="loading || !password"
          @click="handleUnlock"
        >
          <span class="button-content">
            <svg v-if="!loading" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/>
              <polyline points="10 17 15 12 10 7"/>
              <line x1="15" y1="12" x2="3" y2="12"/>
            </svg>
            <span v-if="loading" class="spinner"></span>
            <span>{{ loading ? '验证中...' : '解锁' }}</span>
          </span>
        </button>
        
        <div class="security-indicator">
          <div class="indicator-line"></div>
          <span class="indicator-text">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            AES-256 加密保护
          </span>
          <div class="indicator-line"></div>
        </div>
      </div>
      
      <div class="scan-line"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const message = useMessage()

const password = ref('')
const loading = ref(false)
const showPassword = ref(false)
const isFocused = ref(false)
const hasError = ref(false)
const errorMessage = ref('')
const inputRef = ref<HTMLInputElement | null>(null)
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
    ctx.fillStyle = `rgba(0, 212, 255, ${p.opacity})`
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
        ctx.strokeStyle = `rgba(0, 212, 255, ${0.1 * (1 - dist / 120)})`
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

const handleUnlock = async () => {
  if (!password.value) {
    showError('请输入主密码')
    return
  }
  
  loading.value = true
  hasError.value = false
  
  try {
    const success = await authStore.unlock(password.value)
    if (success) {
      message.success('解锁成功')
      router.push('/home')
    } else {
      showError('密码错误，请重试')
      inputRef.value?.focus()
    }
  } catch (e) {
    showError('解锁失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const showError = (msg: string) => {
  hasError.value = true
  errorMessage.value = msg
  setTimeout(() => {
    hasError.value = false
  }, 3000)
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
  setTimeout(() => inputRef.value?.focus(), 100)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<style scoped>
.unlock-page {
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

.unlock-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  padding: 20px;
}

.unlock-card {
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
    rgba(0, 212, 255, 0.08) 0%,
    rgba(168, 85, 247, 0.05) 30%,
    transparent 60%
  );
  pointer-events: none;
}

.logo-section {
  text-align: center;
  margin-bottom: 40px;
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
              linear-gradient(90deg, #00d4ff, transparent, #a855f7, transparent) border-box;
}

.logo-ring-2 {
  inset: 10px;
  animation-direction: reverse;
  animation-duration: 12s;
  background: linear-gradient(#0f0f23, #0f0f23) padding-box,
              linear-gradient(180deg, transparent, #00d4ff, transparent) border-box;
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
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
  letter-spacing: -1px;
}

.logo-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.form-section {
  margin-bottom: 32px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 4px;
  transition: all 0.3s ease;
}

.input-wrapper.focused {
  border-color: #00d4ff;
  box-shadow: 0 0 0 3px rgba(0, 212, 255, 0.15), 0 0 30px rgba(0, 212, 255, 0.1);
  background: rgba(0, 212, 255, 0.03);
}

.input-wrapper.error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
}

.input-icon {
  padding: 0 16px;
  color: #64748b;
  display: flex;
  align-items: center;
  transition: color 0.3s ease;
}

.input-wrapper.focused .input-icon {
  color: #00d4ff;
}

.password-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  padding: 14px 0;
  font-size: 16px;
  color: #ffffff;
}

.password-input::placeholder {
  color: #4a5568;
}

.toggle-visibility {
  padding: 0 16px;
  background: transparent;
  border: none;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: color 0.3s ease;
}

.toggle-visibility:hover {
  color: #00d4ff;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 10px 14px;
  background: rgba(239, 68, 68, 0.1);
  border-radius: 8px;
  color: #ef4444;
  font-size: 13px;
}

.error-enter-active,
.error-leave-active {
  transition: all 0.3s ease;
}

.error-enter-from,
.error-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.unlock-button {
  width: 100%;
  padding: 16px 24px;
  background: linear-gradient(135deg, #00d4ff 0%, #a855f7 100%);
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
}

.unlock-button::before {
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

.unlock-button:hover:not(:disabled)::before {
  left: 100%;
}

.unlock-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 40px rgba(0, 212, 255, 0.3);
  background-position: 100% 0;
}

.unlock-button:active:not(:disabled) {
  transform: translateY(0);
}

.unlock-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.unlock-button.loading {
  pointer-events: none;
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

.security-indicator {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
}

.indicator-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
}

.indicator-text {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #4a5568;
}

.scan-line {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00d4ff, transparent);
  animation: scan-line 4s linear infinite;
  opacity: 0.3;
  pointer-events: none;
}

@keyframes scan-line {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100vh); }
}

@media (max-width: 480px) {
  .unlock-card {
    padding: 36px 24px;
  }
  
  .logo-title {
    font-size: 26px;
  }
  
  .logo-icon-wrapper {
    width: 80px;
    height: 80px;
  }
  
  .logo-icon {
    inset: 14px;
  }
  
  .logo-icon svg {
    width: 52px;
    height: 52px;
  }
}
</style>
