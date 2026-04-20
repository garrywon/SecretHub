<template>
  <div class="ingredients-page">
    <div class="page-header">
      <h1 class="page-title">原材料管理</h1>
      <n-button type="primary" @click="showModal = true">
        <template #icon>
          <n-icon :component="AddOutline" />
        </template>
        添加原材料
      </n-button>
    </div>

    <div class="filters">
      <n-input-group>
        <n-input v-model:value="searchText" placeholder="搜索原材料..." clearable>
          <template #prefix>
            <n-icon :component="SearchOutline" />
          </template>
        </n-input>
      </n-input-group>
      <n-select
        v-model:value="filterCategory"
        :options="categoryOptions"
        placeholder="分类筛选"
        clearable
        style="width: 150px"
      />
    </div>

    <n-card class="ingredients-list">
      <n-empty v-if="filteredIngredients.length === 0" description="暂无原材料，点击添加按钮开始创建" />
      <div v-else class="list-grid">
        <div v-for="item in filteredIngredients" :key="item.id" class="ingredient-card" @click="editIngredient(item)">
          <div class="ingredient-info">
            <span class="ingredient-name">{{ item.name }}</span>
            <n-tag size="small" :bordered="false">{{ item.category }}</n-tag>
          </div>
          <div class="ingredient-detail">
            <span class="ingredient-unit">{{ item.defaultAmount }}{{ item.unit }}</span>
          </div>
          <div class="ingredient-actions" @click.stop>
            <n-button text size="small" @click="editIngredient(item)">
              <n-icon :component="CreateOutline" />
            </n-button>
            <n-button text size="small" type="error" @click="confirmDelete(item)">
              <n-icon :component="TrashOutline" />
            </n-button>
          </div>
        </div>
      </div>
    </n-card>

    <n-modal v-model:show="showModal" preset="card" title="原材料" style="width: 500px">
      <n-form ref="formRef" :model="formData" :rules="rules">
        <n-form-item label="名称" path="name">
          <n-input v-model:value="formData.name" placeholder="请输入名称" />
        </n-form-item>
        <n-form-item label="分类" path="category">
          <n-select v-model:value="formData.category" :options="categorySelectOptions" placeholder="请选择分类" />
        </n-form-item>
        <n-form-item label="默认用量" path="defaultAmount">
          <n-input-number v-model:value="formData.defaultAmount" :min="0" style="width: 100%" />
        </n-form-item>
        <n-form-item label="单位" path="unit">
          <n-select v-model:value="formData.unit" :options="unitOptions" placeholder="请选择单位" />
        </n-form-item>
        <n-form-item label="备注" path="notes">
          <n-input v-model:value="formData.notes" type="textarea" placeholder="可选备注" />
        </n-form-item>
      </n-form>
      <template #footer>
        <div class="modal-footer">
          <n-button @click="showModal = false">取消</n-button>
          <n-button type="primary" @click="saveIngredient">保存</n-button>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { NButton, NCard, NInput, NInputGroup, NModal, NForm, NFormItem, NSelect, NInputNumber, NTag, NIcon, useMessage, useDialog } from 'naive-ui'
import { AddOutline, SearchOutline, CreateOutline, TrashOutline } from '@vicons/ionicons5'
import { useMenuStore } from '@/stores/menu'
import type { Ingredient } from '@/types'

const menuStore = useMenuStore()
const message = useMessage()
const dialog = useDialog()

const searchText = ref('')
const filterCategory = ref<string | null>(null)
const showModal = ref(false)
const editingId = ref<string | null>(null)

const formData = ref({
  name: '',
  category: '',
  defaultAmount: 100,
  unit: '克',
  notes: ''
})

const rules = {
  name: { required: true, message: '请输入名称' },
  category: { required: true, message: '请选择分类' },
  defaultAmount: { required: true, type: 'number', message: '请输入用量' },
  unit: { required: true, message: '请选择单位' }
}

const categoryOptions = computed(() => [
  { label: '全部分类', value: null },
  ...menuStore.ingredientCategories.map(c => ({ label: c, value: c }))
])

const categorySelectOptions = computed(() => 
  menuStore.ingredientCategories.map(c => ({ label: c, value: c }))
)

const unitOptions = computed(() => 
  menuStore.dishUnits.map(u => ({ label: u, value: u }))
)

const filteredIngredients = computed(() => {
  let list = menuStore.ingredients
  if (searchText.value) {
    list = list.filter(i => i.name.toLowerCase().includes(searchText.value.toLowerCase()))
  }
  if (filterCategory.value) {
    list = list.filter(i => i.category === filterCategory.value)
  }
  return list
})

function editIngredient(item: Ingredient) {
  editingId.value = item.id
  formData.value = {
    name: item.name,
    category: item.category,
    defaultAmount: item.defaultAmount,
    unit: item.unit,
    notes: item.notes || ''
  }
  showModal.value = true
}

async function saveIngredient() {
  if (editingId.value) {
    await menuStore.updateIngredient(editingId.value, formData.value)
    message.success('更新成功')
  } else {
    await menuStore.addIngredient(formData.value)
    message.success('添加成功')
  }
  showModal.value = false
  resetForm()
}

function confirmDelete(item: Ingredient) {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除 "${item.name}" 吗？`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await menuStore.deleteIngredient(item.id)
      message.success('删除成功')
    }
  })
}

function resetForm() {
  editingId.value = null
  formData.value = {
    name: '',
    category: '',
    defaultAmount: 100,
    unit: '克',
    notes: ''
  }
}

onMounted(() => {
  menuStore.loadIngredients()
})
</script>

<style scoped>
.ingredients-page {
  max-width: 900px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.filters {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.filters .n-input-group {
  flex: 1;
}

.list-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.ingredient-card {
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.ingredient-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(0, 212, 255, 0.3);
}

.ingredient-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.ingredient-name {
  font-weight: 600;
  color: #fff;
}

.ingredient-detail {
  color: #64748b;
  font-size: 13px;
  margin-bottom: 8px;
}

.ingredient-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}
</style>