<template>
  <div class="generate-page">
    <div class="page-header">
      <n-button text @click="router.push('/menu/order')">
        <template #icon>
          <n-icon :component="ArrowBackOutline" />
        </template>
        返回点菜
      </n-button>
      <h1 class="page-title">生成菜单</h1>
    </div>

    <n-form ref="formRef" :model="formData" label-placement="top" class="menu-form">
      <n-form-item label="菜单名称" path="name">
        <n-input v-model:value="formData.name" placeholder="例如：周末家宴" />
      </n-form-item>
      <n-form-item label="计划日期" path="date">
        <n-date-picker v-model:value="formData.date" type="date" style="width: 100%" />
      </n-form-item>
    </n-form>

    <n-card title="已选菜品">
      <n-empty v-if="selectedDishes.length === 0" description="请先选择菜品" />
      <div v-else class="selected-dishes">
        <div v-for="sd in selectedDishes" :key="sd.dishId" class="dish-row">
          <div class="dish-info">
            <span class="dish-name">{{ getDishName(sd.dishId) }}</span>
            <n-tag size="small">{{ getDishCategory(sd.dishId) }}</n-tag>
          </div>
          <div class="dish-servings">
            <span>{{ sd.servings }} 份</span>
          </div>
        </div>
      </div>
    </n-card>

    <n-card title="购物清单" v-if="shoppingList.length > 0">
      <div class="shopping-list">
        <div v-for="item in shoppingList" :key="item.ingredient.id" class="shopping-item">
          <span class="ingredient-name">{{ item.ingredient.name }}</span>
          <span class="ingredient-amount">{{ item.totalAmount }}{{ item.unit }}</span>
        </div>
      </div>
    </n-card>

    <n-card title="完整菜谱" v-if="recipeDishes.length > 0">
      <div class="recipe-list">
        <div v-for="dish in recipeDishes" :key="dish.id" class="recipe-dish">
          <div class="recipe-header">
            <h3>{{ dish.name }}</h3>
            <n-tag>{{ dish.servings }} 份</n-tag>
          </div>
          <div v-if="dish.recipe" class="recipe-content">
            <div class="recipe-meta">
              <span>烹饪时间：{{ dish.recipe.cookingTime }} 分钟</span>
              <span>难度：{{ dish.recipe.difficulty }}</span>
            </div>
            <div class="recipe-steps">
              <h4>步骤</h4>
              <div v-for="step in dish.recipe.steps" :key="step.order" class="step-item">
                <n-tag size="small">{{ step.order }}</n-tag>
                <span>{{ step.content }}</span>
                <span v-if="step.duration" class="step-duration">{{ step.duration }} 分钟</span>
              </div>
            </div>
            <div v-if="dish.recipe.tips" class="recipe-tips">
              <h4>小贴士</h4>
              <p>{{ dish.recipe.tips }}</p>
            </div>
          </div>
          <n-empty v-else description="暂无食谱" />
        </div>
      </div>
    </n-card>

    <div class="action-buttons">
      <n-button @click="router.push('/menu/order')">返回修改</n-button>
      <n-button type="primary" @click="saveMenu">保存菜单</n-button>
      <n-button v-if="!isCompleted" type="success" @click="completeMenu">标记完成</n-button>
    </div>

    <n-card v-if="existingMenu" title="菜单状态">
      <n-tag v-if="existingMenu.status === 'planned'" type="info">计划中</n-tag>
      <n-tag v-else-if="existingMenu.status === 'completed'" type="success">已完成</n-tag>
      <n-tag v-else type="warning">已取消</n-tag>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NButton, NCard, NForm, NFormItem, NInput, NDatePicker, NTag, NIcon, NEmpty, useMessage } from 'naive-ui'
import { ArrowBackOutline } from '@vicons/ionicons5'
import { useMenuStore } from '@/stores/menu'
import type { MenuDish, Dish, Recipe } from '@/types'

const route = useRoute()
const router = useRouter()
const menuStore = useMenuStore()
const message = useMessage()

const formData = ref({
  name: '',
  date: Date.now()
})

const selectedDishes = ref<MenuDish[]>([])
const existingMenuId = ref<string | null>(null)

interface DishWithRecipe {
  id: string
  name: string
  servings: number
  recipe: Recipe | null
}

const getDishName = (dishId: string) => menuStore.getDishById(dishId)?.name || '未知'
const getDishCategory = (dishId: string) => menuStore.getDishById(dishId)?.category || ''

const shoppingList = computed(() => menuStore.generateShoppingList(selectedDishes.value))

const recipeDishes = computed<DishWithRecipe[]>(() => 
  selectedDishes.value.map(sd => {
    const dish = menuStore.getDishById(sd.dishId)
    return {
      id: sd.dishId,
      name: dish?.name || '未知',
      servings: sd.servings,
      recipe: dish ? menuStore.getRecipeByDishId(dish.id) || null : null
    }
  })
)

const existingMenu = computed(() => existingMenuId.value ? menuStore.menus.find(m => m.id === existingMenuId.value) : null)
const isCompleted = computed(() => existingMenu.value?.status === 'completed')

async function saveMenu() {
  if (!formData.value.name) {
    message.warning('请输入菜单名称')
    return
  }
  
  if (existingMenuId.value) {
    await menuStore.updateMenu(existingMenuId.value, {
      name: formData.value.name,
      date: formData.value.date,
      dishes: selectedDishes.value
    })
    message.success('更新成功')
  } else {
    const menu = await menuStore.createMenu({
      name: formData.value.name,
      date: formData.value.date,
      dishes: selectedDishes.value
    })
    existingMenuId.value = menu.id
    message.success('保存成功')
  }
}

async function completeMenu() {
  if (existingMenuId.value) {
    await menuStore.completeMenu(existingMenuId.value)
    message.success('菜单已完成！')
    router.push('/menu/history')
  }
}

onMounted(async () => {
  await menuStore.loadAll()
  
  const dishesParam = route.query.dishes
  if (dishesParam) {
    try {
      selectedDishes.value = JSON.parse(dishesParam as string)
    } catch {}
  }
  
  const today = new Date().toDateString()
  const existingToday = menuStore.menus.find(m => 
    new Date(m.date).toDateString() === today && m.status === 'planned'
  )
  if (existingToday) {
    existingMenuId.value = existingToday.id
    formData.value = {
      name: existingToday.name,
      date: existingToday.date
    }
    selectedDishes.value = [...existingToday.dishes]
  } else {
    const now = new Date()
    formData.value.date = now.getTime()
    if (!formData.value.name) {
      formData.value.name = `${now.getMonth() + 1}月${now.getDate()}日 家宴`
    }
  }
})
</script>

<style scoped>
.generate-page {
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

.menu-form {
  margin-bottom: 24px;
}

.selected-dishes {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dish-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
}

.dish-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dish-name {
  font-weight: 500;
}

.shopping-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shopping-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
}

.ingredient-name {
  color: #fff;
}

.ingredient-amount {
  color: #00d4ff;
}

.recipe-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.recipe-dish {
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
}

.recipe-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.recipe-header h3 {
  margin: 0;
}

.recipe-meta {
  display: flex;
  gap: 16px;
  color: #64748b;
  margin-bottom: 16px;
}

.recipe-steps h4,
.recipe-tips h4 {
  margin: 0 0 8px;
  color: #64748b;
  font-size: 13px;
}

.step-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 8px;
}

.step-duration {
  color: #64748b;
  font-size: 12px;
}

.recipe-tips p {
  margin: 0;
  color: #64748b;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}
</style>