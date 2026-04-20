<template>
  <div class="dish-detail-page" v-if="dish">
    <div class="page-header">
      <n-button text @click="router.back()">
        <template #icon>
          <n-icon :component="ArrowBackOutline" />
        </template>
        返回
      </n-button>
      <div class="header-actions">
        <n-button @click="router.push(`/menu/dishes/${dish.id}/edit`)">
          <template #icon>
            <n-icon :component="CreateOutline" />
          </template>
          编辑
        </n-button>
      </div>
    </div>

    <n-card class="dish-info">
      <div class="dish-title">
        <h1>{{ dish.name }}</h1>
        <n-tag v-if="dish.favorite" type="warning" :bordered="false">
          <n-icon :component="Star" />
          收藏
        </n-tag>
      </div>
      <div class="dish-meta">
        <n-tag>{{ dish.category }}</n-tag>
        <n-tag v-if="dish.status === 'pending'" type="default">待制作</n-tag>
        <n-tag v-else-if="dish.status === 'cooking'" type="info">制作中</n-tag>
        <n-tag v-else type="success">已完成</n-tag>
      </div>
      <p v-if="dish.description" class="dish-description">{{ dish.description }}</p>
    </n-card>

    <n-card title="所需原材料">
      <n-empty v-if="dish.ingredients.length === 0" description="暂无原材料" />
      <div v-else class="ingredients-list">
        <div v-for="di in dish.ingredients" :key="di.ingredientId" class="ingredient-item">
          <span class="ingredient-name">{{ getIngredientName(di.ingredientId) }}</span>
          <span class="ingredient-amount">{{ di.amount }}{{ di.unit }}</span>
        </div>
      </div>
    </n-card>

    <n-card title="评分">
      <div class="rating-section">
        <n-rate :value="dish.rating" allow-half @update:value="handleRate" />
        <span class="rating-value">{{ dish.rating.toFixed(1) }} 分</span>
      </div>
    </n-card>

    <n-card title="操作">
      <div class="action-buttons">
        <n-button v-if="dish.status === 'pending'" @click="updateStatus('cooking')">
          开始制作
        </n-button>
        <n-button v-if="dish.status === 'cooking'" type="success" @click="updateStatus('completed')">
          完成制作
        </n-button>
        <n-button v-if="dish.status === 'completed'" @click="updateStatus('pending')">
          重新开始
        </n-button>
        <n-button @click="toggleFavorite">
          {{ dish.favorite ? '取消收藏' : '收藏' }}
        </n-button>
      </div>
    </n-card>
  </div>
  <n-empty v-else description="菜品不存在" />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NButton, NCard, NTag, NRate, NIcon, useMessage } from 'naive-ui'
import { ArrowBackOutline, CreateOutline, Star } from '@vicons/ionicons5'
import { useMenuStore } from '@/stores/menu'
import type { Dish } from '@/types'

const route = useRoute()
const router = useRouter()
const menuStore = useMenuStore()
const message = useMessage()

const dishId = computed(() => route.params.id as string)
const dish = ref<Dish | undefined>()

function getIngredientName(id: string): string {
  const ingredient = menuStore.getIngredientById(id)
  return ingredient?.name || '未知'
}

async function handleRate(rating: number) {
  if (dish.value) {
    await menuStore.rateDish(dish.value.id, rating)
    message.success('评分成功')
  }
}

async function updateStatus(status: 'pending' | 'cooking' | 'completed') {
  if (dish.value) {
    const updateData: Partial<Dish> = { status }
    if (status === 'completed') {
      updateData.completedAt = Date.now()
    }
    await menuStore.updateDish(dish.value.id, updateData)
    message.success('状态已更新')
  }
}

async function toggleFavorite() {
  if (dish.value) {
    await menuStore.updateDish(dish.value.id, { favorite: !dish.value.favorite })
    message.success(dish.value.favorite ? '已取消收藏' : '已收藏')
  }
}

onMounted(async () => {
  await menuStore.loadIngredients()
  await menuStore.loadDishes()
  dish.value = menuStore.getDishById(dishId.value)
})
</script>

<style scoped>
.dish-detail-page {
  max-width: 700px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.dish-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.dish-title h1 {
  margin: 0;
  font-size: 24px;
}

.dish-meta {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.dish-description {
  color: #64748b;
  margin: 0;
}

.ingredients-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ingredient-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
}

.rating-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rating-value {
  color: #64748b;
}

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
</style>