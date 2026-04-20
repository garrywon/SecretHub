<template>
  <div class="add-dish-page">
    <div class="page-header">
      <n-button text @click="router.back()">
        <template #icon>
          <n-icon :component="ArrowBackOutline" />
        </template>
        返回
      </n-button>
      <h1 class="page-title">{{ isEdit ? '编辑菜品' : '添加菜品' }}</h1>
    </div>

    <n-form ref="formRef" :model="formData" :rules="rules" label-placement="top">
      <n-form-item label="菜品名称" path="name">
        <n-input v-model:value="formData.name" placeholder="请输入菜品名称" />
      </n-form-item>

      <n-form-item label="分类" path="category">
        <n-select v-model:value="formData.category" :options="categoryOptions" placeholder="请选择分类" />
      </n-form-item>

      <n-form-item label="描述" path="description">
        <n-input v-model:value="formData.description" type="textarea" placeholder="菜品描述（可选）" />
      </n-form-item>

      <n-form-item label="原材料" path="ingredients">
        <div class="ingredients-section">
          <div v-for="(di, index) in formData.ingredients" :key="index" class="ingredient-row">
            <n-select
              v-model:value="di.ingredientId"
              :options="ingredientOptions"
              placeholder="选择原材料"
              style="width: 180px"
            />
            <n-input-number v-model:value="di.amount" :min="0" placeholder="用量" style="width: 100px" />
            <n-select v-model:value="di.unit" :options="unitOptions" placeholder="单位" style="width: 100px" />
            <n-button text type="error" @click="removeIngredient(index)">
              <n-icon :component="TrashOutline" />
            </n-button>
          </div>
          <n-button dashed @click="addIngredient" style="width: 100%">
            <template #icon>
              <n-icon :component="AddOutline" />
            </template>
            添加原材料
          </n-button>
        </div>
      </n-form-item>

      <n-form-item label="标签">
        <n-dynamic-tags v-model:value="formData.tags" />
      </n-form-item>

      <n-form-item label="收藏">
        <n-switch v-model:value="formData.favorite">
          <template #checked>已收藏</template>
          <template #unchecked>未收藏</template>
        </n-switch>
      </n-form-item>

      <div class="form-actions">
        <n-button @click="router.back()">取消</n-button>
        <n-button type="primary" @click="saveDish">保存</n-button>
      </div>
    </n-form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NButton, NForm, NFormItem, NInput, NSelect, NInputNumber, NDynamicTags, NSwitch, NIcon, useMessage } from 'naive-ui'
import { ArrowBackOutline, AddOutline, TrashOutline } from '@vicons/ionicons5'
import { useMenuStore } from '@/stores/menu'
import type { Dish, DishIngredient } from '@/types'

const route = useRoute()
const router = useRouter()
const menuStore = useMenuStore()
const message = useMessage()

const isEdit = computed(() => !!route.params.id)

const formData = ref({
  name: '',
  category: '',
  description: '',
  ingredients: [] as DishIngredient[],
  tags: [] as string[],
  favorite: false
})

const rules = {
  name: { required: true, message: '请输入菜品名称' },
  category: { required: true, message: '请选择分类' }
}

const categoryOptions = computed(() => 
  menuStore.dishCategories.map(c => ({ label: c, value: c }))
)

const ingredientOptions = computed(() => 
  menuStore.ingredients.map(i => ({ label: i.name, value: i.id }))
)

const unitOptions = computed(() => 
  menuStore.dishUnits.map(u => ({ label: u, value: u }))
)

function addIngredient() {
  formData.value.ingredients.push({
    ingredientId: '',
    amount: 100,
    unit: '克'
  })
}

function removeIngredient(index: number) {
  formData.value.ingredients.splice(index, 1)
}

async function saveDish() {
  const validIngredients = formData.value.ingredients.filter(i => i.ingredientId)
  
  if (isEdit.value) {
    await menuStore.updateDish(route.params.id as string, {
      ...formData.value,
      ingredients: validIngredients
    })
    message.success('更新成功')
  } else {
    await menuStore.addDish({
      ...formData.value,
      ingredients: validIngredients,
      status: 'pending'
    })
    message.success('添加成功')
  }
  router.push('/menu/dishes')
}

onMounted(async () => {
  await menuStore.loadIngredients()
  await menuStore.loadDishes()
  
  if (isEdit.value) {
    const dish = menuStore.getDishById(route.params.id as string)
    if (dish) {
      formData.value = {
        name: dish.name,
        category: dish.category,
        description: dish.description || '',
        ingredients: [...dish.ingredients],
        tags: [...dish.tags],
        favorite: dish.favorite
      }
    }
  }
})
</script>

<style scoped>
.add-dish-page {
  max-width: 700px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.ingredients-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ingredient-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}
</style>