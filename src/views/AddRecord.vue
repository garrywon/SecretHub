<template>
  <AppLayout>
    <div class="add-record-page">
      <header class="page-header">
        <button class="back-button" @click="router.back()">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="19" y1="12" x2="5" y2="12"/>
            <polyline points="12 19 5 12 12 5"/>
          </svg>
        </button>
        <h1 class="page-title">
          <span class="gradient-text">{{ isEdit ? '编辑记录' : '添加记录' }}</span>
        </h1>
      </header>
      
      <form class="form-container glass-card-elevated" @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            标题
          </label>
          <input
            v-model="form.title"
            type="text"
            class="form-input"
            placeholder="记录标题"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
            </svg>
            类型
          </label>
          <div class="type-selector">
            <button
              type="button"
              class="type-option"
              :class="{ active: form.type === 'text' }"
              @click="form.type = 'text'"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
              文本
            </button>
            <button
              type="button"
              class="type-option"
              :class="{ active: form.type === 'form' }"
              @click="form.type = 'form'"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
              </svg>
              表单
            </button>
          </div>
        </div>
        
        <div v-if="form.type === 'text'" class="form-group">
          <label class="form-label">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="17" y1="10" x2="3" y2="10"/>
              <line x1="21" y1="6" x2="3" y2="6"/>
              <line x1="21" y1="14" x2="3" y2="14"/>
              <line x1="17" y1="18" x2="3" y2="18"/>
            </svg>
            内容
          </label>
          <textarea
            v-model="form.content"
            class="form-input form-textarea"
            placeholder="记录内容"
            rows="6"
          ></textarea>
        </div>
        
        <div v-if="form.type === 'form'" class="form-group">
          <div class="fields-header">
            <label class="form-label">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="12" y1="8" x2="12" y2="16"/>
                <line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
              字段
            </label>
            <button type="button" class="add-field-btn" @click="addField">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              添加字段
            </button>
          </div>
          
          <div class="fields-list">
            <div v-for="(field, index) in form.fields" :key="index" class="field-item">
              <input
                v-model="field.label"
                type="text"
                class="form-input field-label-input"
                placeholder="字段名"
              />
              <select v-model="field.type" class="form-input field-type-select">
                <option value="text">文本</option>
                <option value="password">密码</option>
                <option value="number">数字</option>
                <option value="date">日期</option>
              </select>
              <input
                v-model="field.value"
                :type="field.type === 'password' ? 'password' : 'text'"
                class="form-input field-value-input"
                :placeholder="field.type === 'password' ? '加密值' : '值'"
              />
              <button type="button" class="remove-field-btn" @click="removeField(index)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                </svg>
              </button>
            </div>
            
            <div v-if="form.fields.length === 0" class="empty-fields">
              <p>还没有添加任何字段</p>
              <button type="button" class="add-first-field-btn" @click="addField">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19"/>
                  <line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                添加第一个字段
              </button>
            </div>
          </div>
        </div>
        
        <div class="form-group">
          <label class="form-label">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            收藏
          </label>
          <div class="toggle-wrapper">
            <label class="toggle-switch">
              <input v-model="form.favorite" type="checkbox" />
              <span class="toggle-slider"></span>
            </label>
            <span class="toggle-label">{{ form.favorite ? '已收藏' : '未收藏' }}</span>
          </div>
        </div>
        
        <div class="form-group">
          <label class="form-label">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
              <line x1="7" y1="7" x2="7.01" y2="7"/>
            </svg>
            标签
          </label>
          <div class="tags-input">
            <div class="tags-list">
              <span v-for="(tag, index) in form.tags" :key="index" class="tag-item">
                {{ tag }}
                <button type="button" class="tag-remove" @click="removeTag(index)">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </span>
            </div>
            <input
              v-model="newTag"
              type="text"
              class="tag-input"
              placeholder="输入标签后按回车添加"
              @keydown.enter.prevent="addTag"
            />
          </div>
        </div>
        
        <div class="form-actions">
          <button type="button" class="cancel-button" @click="router.back()">取消</button>
          <button type="submit" class="submit-button" :class="{ loading: loading }" :disabled="loading">
            <span v-if="!loading">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              {{ isEdit ? '保存' : '添加' }}
            </span>
            <span v-else class="loading-content">
              <span class="spinner"></span>
              处理中...
            </span>
          </button>
        </div>
      </form>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import { useMessage } from 'naive-ui'
import { useRecordStore } from '@/stores/records'
import type { Field } from '@/types'

const router = useRouter()
const route = useRoute()
const recordStore = useRecordStore()
const message = useMessage()

const loading = ref(false)
const newTag = ref('')
const isEdit = computed(() => !!route.params.id)

const form = reactive({
  title: '',
  type: 'text' as 'text' | 'form',
  content: '',
  fields: [] as Field[],
  favorite: false,
  tags: [] as string[]
})

const addField = () => {
  form.fields.push({
    key: crypto.randomUUID(),
    label: '',
    value: '',
    type: 'text'
  })
}

const removeField = (index: number) => {
  form.fields.splice(index, 1)
}

const addTag = () => {
  if (newTag.value.trim() && !form.tags.includes(newTag.value.trim())) {
    form.tags.push(newTag.value.trim())
    newTag.value = ''
  }
}

const removeTag = (index: number) => {
  form.tags.splice(index, 1)
}

const handleSubmit = async () => {
  if (!form.title) {
    message.warning('请输入标题')
    return
  }

  loading.value = true
  try {
    const fields = form.fields || []
    const data = {
      title: form.title,
      type: form.type,
      content: form.content || '',
      fields: fields.length > 0 ? JSON.stringify(fields) : '',
      favorite: form.favorite,
      tags: form.tags || []
    }
    if (isEdit.value) {
      await recordStore.updateRecord(route.params.id as string, data)
      message.success('保存成功')
    } else {
      await recordStore.addRecord(data)
      message.success('添加成功')
    }
    router.push('/records')
  } catch (e: any) {
    console.error('[AddRecord] Error:', e)
    message.error(e.message || '操作失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (isEdit.value) {
    const existing = recordStore.decryptOne(route.params.id as string)
    if (existing) {
      Object.assign(form, existing)
    }
  }
})
</script>

<style scoped>
.add-record-page {
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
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
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
}

.gradient-text {
  background: linear-gradient(135deg, #00d4ff 0%, #a855f7 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.form-container {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #94a3b8;
}

.form-label svg {
  color: #a855f7;
}

.form-input {
  width: 100%;
  padding: 14px 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #ffffff;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
}

.form-input::placeholder {
  color: #4a5568;
}

.form-input:focus {
  border-color: #a855f7;
  box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
  background: rgba(168, 85, 247, 0.03);
}

.form-textarea {
  resize: vertical;
  min-height: 150px;
  font-family: inherit;
}

.type-selector {
  display: flex;
  gap: 12px;
}

.type-option {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.3s ease;
}

.type-option:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
}

.type-option.active {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(0, 212, 255, 0.1) 100%);
  border-color: rgba(168, 85, 247, 0.4);
  color: #a855f7;
}

.fields-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.add-field-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: rgba(168, 85, 247, 0.1);
  border: 1px solid rgba(168, 85, 247, 0.2);
  border-radius: 8px;
  color: #a855f7;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-field-btn:hover {
  background: rgba(168, 85, 247, 0.15);
  border-color: rgba(168, 85, 247, 0.3);
}

.fields-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field-item {
  display: flex;
  gap: 10px;
  align-items: center;
}

.field-label-input {
  width: 140px;
  flex-shrink: 0;
}

.field-type-select {
  width: 120px;
  flex-shrink: 0;
  background-color: rgba(255, 255, 255, 0.05);
  cursor: pointer;
}

.field-value-input {
  flex: 1;
}

.remove-field-btn {
  width: 42px;
  height: 42px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
  color: #ef4444;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.remove-field-btn:hover {
  background: rgba(239, 68, 68, 0.15);
  border-color: rgba(239, 68, 68, 0.3);
}

.empty-fields {
  padding: 32px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  text-align: center;
}

.empty-fields p {
  margin: 0 0 16px 0;
  color: #64748b;
}

.add-first-field-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(0, 212, 255, 0.1) 100%);
  border: 1px dashed rgba(168, 85, 247, 0.3);
  border-radius: 10px;
  color: #a855f7;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.add-first-field-btn:hover {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(0, 212, 255, 0.15) 100%);
  border-style: solid;
}

.toggle-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 52px;
  height: 28px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 28px;
  transition: all 0.3s ease;
}

.toggle-slider::before {
  position: absolute;
  content: '';
  width: 22px;
  height: 22px;
  left: 3px;
  bottom: 3px;
  background: #ffffff;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.toggle-switch input:checked + .toggle-slider {
  background: linear-gradient(135deg, #a855f7 0%, #00d4ff 100%);
}

.toggle-switch input:checked + .toggle-slider::before {
  transform: translateX(24px);
}

.toggle-label {
  font-size: 14px;
  color: #94a3b8;
}

.tags-input {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.tags-input:focus-within {
  border-color: #a855f7;
  box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(0, 212, 255, 0.1) 100%);
  border: 1px solid rgba(168, 85, 247, 0.2);
  border-radius: 6px;
  font-size: 13px;
  color: #a855f7;
}

.tag-remove {
  background: transparent;
  border: none;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: color 0.2s ease;
}

.tag-remove:hover {
  color: #ef4444;
}

.tag-input {
  width: 100%;
  background: transparent;
  border: none;
  outline: none;
  color: #ffffff;
  font-size: 14px;
}

.tag-input::placeholder {
  color: #4a5568;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.cancel-button {
  padding: 14px 28px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-button:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.submit-button {
  padding: 14px 28px;
  background: linear-gradient(135deg, #a855f7 0%, #00d4ff 100%);
  border: none;
  border-radius: 10px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(168, 85, 247, 0.3);
}

.submit-button:disabled {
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
  .form-container {
    padding: 20px;
  }
  
  .type-selector {
    flex-direction: column;
  }
  
  .field-item {
    flex-wrap: wrap;
  }
  
  .field-label-input,
  .field-type-select,
  .field-value-input {
    width: 100%;
  }
  
  .remove-field-btn {
    width: 100%;
    height: 40px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .cancel-button,
  .submit-button {
    width: 100%;
    justify-content: center;
  }
}
</style>
