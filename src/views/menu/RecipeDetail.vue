<template>
  <div class="recipe-detail-page">
    <div class="page-header">
      <n-button text @click="router.push('/menu/recipes')">
        <template #icon>
          <n-icon :component="ArrowBackOutline" />
        </template>
        返回
      </n-button>
      <h1 class="page-title">{{ dish?.name }} - 食谱</h1>
    </div>

    <n-card>
      <div v-if="existingRecipe" class="recipe-info">
        <div class="info-row">
          <span class="label">烹饪时间：</span>
          <span>{{ existingRecipe.cookingTime }} 分钟</span>
        </div>
        <div class="info-row">
          <span class="label">难度：</span>
          <n-tag>{{ existingRecipe.difficulty }}</n-tag>
        </div>
        <div class="info-row">
          <span class="label">份数：</span>
          <span>{{ existingRecipe.servings }} 人份</span>
        </div>
      </div>

      <n-form ref="formRef" :model="formData" label-placement="top">
        <n-form-item label="烹饪时间（分钟）">
          <n-input-number v-model:value="formData.cookingTime" :min="0" style="width: 150px" />
        </n-form-item>

        <n-form-item label="难度">
          <n-radio-group v-model:value="formData.difficulty">
            <n-radio value="简单">简单</n-radio>
            <n-radio value="中等">中等</n-radio>
            <n-radio value="困难">困难</n-radio>
          </n-radio-group>
        </n-form-item>

        <n-form-item label="份数">
          <n-input-number v-model:value="formData.servings" :min="1" style="width: 150px" />
        </n-form-item>

        <n-form-item label="步骤">
          <div class="steps-section">
            <div v-for="(step, index) in formData.steps" :key="index" class="step-row">
              <n-tag>{{ index + 1 }}</n-tag>
              <n-input 
                v-model:value="step.content" 
                type="textarea" 
                placeholder="步骤描述"
                :autosize="{ minRows: 2 }"
              />
              <n-input-number v-model:value="step.duration" :min="0" placeholder="耗时（分钟）" style="width: 120px" />
              <n-button text type="error" @click="removeStep(index)">
                <n-icon :component="TrashOutline" />
              </n-button>
            </div>
            <n-button dashed @click="addStep" style="width: 100%">
              <template #icon>
                <n-icon :component="AddOutline" />
              </template>
              添加步骤
            </n-button>
          </div>
        </n-form-item>

        <n-form-item label="小贴士">
          <n-input v-model:value="formData.tips" type="textarea" placeholder="烹饪小贴士（可选）" />
        </n-form-item>

        <div class="form-actions">
          <n-button @click="router.push('/menu/recipes')">取消</n-button>
          <n-button v-if="existingRecipe" type="error" ghost @click="deleteRecipe">删除食谱</n-button>
          <n-button type="primary" @click="saveRecipe">保存</n-button>
        </div>
      </n-form>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NButton, NCard, NForm, NFormItem, NInput, NInputNumber, NRadioGroup, NRadio, NTag, NIcon, useMessage } from 'naive-ui'
import { ArrowBackOutline, AddOutline, TrashOutline } from '@vicons/ionicons5'
import { useMenuStore } from '@/stores/menu'
import type { Recipe, RecipeStep } from '@/types'

const route = useRoute()
const router = useRouter()
const menuStore = useMenuStore()
const message = useMessage()

const dishId = computed(() => route.params.dishId as string)
const dish = computed(() => menuStore.getDishById(dishId.value))
const existingRecipe = computed(() => menuStore.getRecipeByDishId(dishId.value))

const formData = ref({
  cookingTime: 30,
  difficulty: '中等' as '简单' | '中等' | '困难',
  servings: 2,
  steps: [] as RecipeStep[],
  tips: ''
})

function addStep() {
  formData.value.steps.push({
    order: formData.value.steps.length + 1,
    content: '',
    duration: 0
  })
}

function removeStep(index: number) {
  formData.value.steps.splice(index, 1)
}

async function saveRecipe() {
  const steps = formData.value.steps
    .filter(s => s.content)
    .map((s, i) => ({ ...s, order: i + 1 }))
  
  if (existingRecipe.value) {
    await menuStore.updateRecipe(existingRecipe.value.id, {
      ...formData.value,
      steps
    })
    message.success('更新成功')
  } else {
    await menuStore.addRecipe({
      dishId: dishId.value,
      ...formData.value,
      steps
    })
    message.success('保存成功')
  }
  router.push('/menu/recipes')
}

async function deleteRecipe() {
  if (existingRecipe.value) {
    await menuStore.deleteRecipe(existingRecipe.value.id)
    message.success('删除成功')
    router.push('/menu/recipes')
  }
}

onMounted(async () => {
  await menuStore.loadDishes()
  await menuStore.loadRecipes()
  
  if (existingRecipe.value) {
    formData.value = {
      cookingTime: existingRecipe.value.cookingTime,
      difficulty: existingRecipe.value.difficulty,
      servings: existingRecipe.value.servings,
      steps: [...existingRecipe.value.steps],
      tips: existingRecipe.value.tips || ''
    }
  }
})
</script>

<style scoped>
.recipe-detail-page {
  max-width: 800px;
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

.recipe-info {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label {
  color: #64748b;
}

.steps-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.step-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.step-row .n-input {
  flex: 1;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}
</style>