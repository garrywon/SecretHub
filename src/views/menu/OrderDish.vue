<template>
  <div class="order-page">
    <div class="page-header">
      <h1 class="page-title">点菜</h1>
      <n-button type="primary" :disabled="selectedDishes.length === 0" @click="goToGenerate">
        生成菜单
      </n-button>
    </div>

    <n-card>
      <div v-if="menuStore.dishes.length === 0" class="empty-state">
        <n-empty description="暂无菜品，请先添加菜品" />
        <n-button @click="router.push('/menu/dishes/add')" style="margin-top: 16px">
          添加菜品
        </n-button>
      </div>
      <div v-else class="dishes-grid">
        <div 
          v-for="dish in menuStore.dishes" 
          :key="dish.id" 
          class="dish-item"
          :class="{ selected: isSelected(dish.id) }"
          @click="toggleDish(dish.id)"
        >
          <div class="dish-name">{{ dish.name }}</div>
          <div class="dish-meta">
            <n-tag size="small">{{ dish.category }}</n-tag>
            <span class="cooking-time" v-if="getCookingTime(dish)">{{ getCookingTime(dish) }}分钟</span>
          </div>
          <div v-if="isSelected(dish.id)" class="servings-control">
            <n-button size="small" @click.stop="decreaseServings(dish.id)">-</n-button>
            <span>{{ getServings(dish.id) }}</span>
            <n-button size="small" @click.stop="increaseServings(dish.id)">+</n-button>
          </div>
        </div>
      </div>
    </n-card>

    <n-card v-if="selectedDishes.length > 0" title="已选菜品" class="selected-card">
      <div class="selected-list">
        <div v-for="sd in selectedDishes" :key="sd.dishId" class="selected-item">
          <span class="selected-name">{{ getDishName(sd.dishId) }}</span>
          <span class="selected-servings">{{ sd.servings }}份</span>
          <n-button text type="error" size="small" @click="removeDish(sd.dishId)">
            <n-icon :component="CloseOutline" />
          </n-button>
        </div>
      </div>
      <div class="total-time">
        <span>预计总烹饪时间：</span>
        <strong>{{ totalCookingTime }} 分钟</strong>
      </div>
    </n-card>

    <n-card v-if="recentDishes.length > 0" title="最近制作">
      <div class="recent-list">
        <div v-for="dish in recentDishes" :key="dish.id" class="recent-item" @click="toggleDish(dish.id)">
          <n-tag v-if="isSelected(dish.id)" type="success" size="small">已选</n-tag>
          <span>{{ dish.name }}</span>
        </div>
      </div>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NCard, NTag, NIcon, NEmpty } from 'naive-ui'
import { CloseOutline } from '@vicons/ionicons5'
import { useMenuStore } from '@/stores/menu'
import type { MenuDish } from '@/types'

const router = useRouter()
const menuStore = useMenuStore()

const selectedDishesMap = ref<Map<string, number>>(new Map())

function isSelected(dishId: string): boolean {
  return selectedDishesMap.value.has(dishId)
}

function getServings(dishId: string): number {
  return selectedDishesMap.value.get(dishId) || 1
}

function toggleDish(dishId: string) {
  if (isSelected(dishId)) {
    removeDish(dishId)
  } else {
    selectedDishesMap.value.set(dishId, 1)
  }
}

function removeDish(dishId: string) {
  selectedDishesMap.value.delete(dishId)
}

function increaseServings(dishId: string) {
  const current = getServings(dishId)
  selectedDishesMap.value.set(dishId, current + 1)
}

function decreaseServings(dishId: string) {
  const current = getServings(dishId)
  if (current > 1) {
    selectedDishesMap.value.set(dishId, current - 1)
  }
}

const selectedDishes = computed<MenuDish[]>(() => 
  Array.from(selectedDishesMap.value.entries()).map(([dishId, servings]) => ({
    dishId,
    servings
  }))
)

const totalCookingTime = computed(() => {
  let total = 0
  for (const [dishId, servings] of selectedDishesMap.value) {
    const dish = menuStore.getDishById(dishId)
    const recipe = dish ? menuStore.getRecipeByDishId(dishId) : null
    if (recipe) {
      total += recipe.cookingTime * servings
    } else {
      total += 30 * servings
    }
  }
  return total
})

function getCookingTime(dish: { id: string }): number | null {
  const recipe = menuStore.getRecipeByDishId(dish.id)
  return recipe?.cookingTime || null
}

function getDishName(dishId: string): string {
  return menuStore.getDishById(dishId)?.name || '未知'
}

const recentDishes = computed(() => 
  [...menuStore.dishes]
    .filter(d => d.status === 'completed' && d.completedAt)
    .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0))
    .slice(0, 5)
)

function goToGenerate() {
  router.push({
    path: '/menu/generate',
    query: { dishes: JSON.stringify(selectedDishes.value) }
  })
}

onMounted(() => {
  menuStore.loadAll()
})
</script>

<style scoped>
.order-page {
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

.dishes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}

.dish-item {
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.dish-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.dish-item.selected {
  border-color: rgba(0, 212, 255, 0.5);
  background: rgba(0, 212, 255, 0.1);
}

.dish-name {
  font-weight: 600;
  color: #fff;
  margin-bottom: 8px;
}

.dish-meta {
  display: flex;
  gap: 8px;
  align-items: center;
}

.cooking-time {
  color: #64748b;
  font-size: 12px;
}

.servings-control {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 12px;
  justify-content: center;
}

.selected-card {
  margin-top: 16px;
}

.selected-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
}

.selected-name {
  flex: 1;
}

.selected-servings {
  color: #64748b;
}

.total-time {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  text-align: right;
}

.recent-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.recent-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recent-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.empty-state {
  text-align: center;
  padding: 32px;
}
</style>