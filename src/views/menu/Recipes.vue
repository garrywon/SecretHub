<template>
  <div class="recipes-page">
    <div class="page-header">
      <h1 class="page-title">食谱管理</h1>
    </div>

    <n-card>
      <n-empty v-if="menuStore.dishes.length === 0" description="暂无菜品，请先添加菜品" />
      <div v-else class="recipes-grid">
        <div 
          v-for="dish in menuStore.dishes" 
          :key="dish.id" 
          class="recipe-card"
          @click="router.push(`/menu/recipes/${dish.id}`)"
        >
          <div class="recipe-dish-name">{{ dish.name }}</div>
          <div class="recipe-info">
            <n-tag v-if="hasRecipe(dish.id)" size="small" type="success">已添加食谱</n-tag>
            <n-tag v-else size="small">暂无食谱</n-tag>
          </div>
        </div>
      </div>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NCard, NTag } from 'naive-ui'
import { useMenuStore } from '@/stores/menu'

const router = useRouter()
const menuStore = useMenuStore()

function hasRecipe(dishId: string): boolean {
  return !!menuStore.getRecipeByDishId(dishId)
}

onMounted(() => {
  menuStore.loadDishes()
  menuStore.loadRecipes()
})
</script>

<style scoped>
.recipes-page {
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

.recipes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.recipe-card {
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recipe-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(0, 212, 255, 0.3);
}

.recipe-dish-name {
  font-weight: 600;
  color: #fff;
  margin-bottom: 8px;
}

.recipe-info {
  display: flex;
  gap: 8px;
}
</style>