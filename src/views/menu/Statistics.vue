<template>
  <div class="statistics-page">
    <div class="page-header">
      <h1 class="page-title">数据统计</h1>
      <n-button @click="refresh">
        <template #icon>
          <n-icon :component="RefreshOutline" />
        </template>
        刷新
      </n-button>
    </div>

    <div class="stats-overview">
      <n-card class="stat-card">
        <div class="stat-value">{{ stats.totalDishes }}</div>
        <div class="stat-label">已做菜品总数</div>
      </n-card>
      <n-card class="stat-card">
        <div class="stat-value">{{ stats.completionRate }}%</div>
        <div class="stat-label">完成率</div>
      </n-card>
      <n-card class="stat-card">
        <div class="stat-value">{{ menuStore.menus.length }}</div>
        <div class="stat-label">菜单计划数</div>
      </n-card>
      <n-card class="stat-card">
        <div class="stat-value">{{ menuStore.menuHistories.length }}</div>
        <div class="stat-label">历史记录数</div>
      </n-card>
    </div>

    <n-card title="分类统计">
      <div v-if="Object.keys(stats.categoryBreakdown).length === 0" class="empty-text">
        暂无数据
      </div>
      <div v-else class="category-stats">
        <div v-for="(count, category) in stats.categoryBreakdown" :key="category" class="category-item">
          <span class="category-name">{{ category }}</span>
          <div class="category-bar">
            <div class="category-fill" :style="{ width: getBarWidth(count) }"></div>
          </div>
          <span class="category-count">{{ count }}</span>
        </div>
      </div>
    </n-card>

    <n-card title="月度统计">
      <n-empty v-if="stats.monthlyStats.length === 0" description="暂无数据" />
      <div v-else class="monthly-stats">
        <div v-for="month in stats.monthlyStats" :key="month.month" class="month-item">
          <span class="month-label">{{ month.month }}</span>
          <div class="month-values">
            <span>计划: {{ month.count }}</span>
            <span>完成: {{ month.completed }}</span>
          </div>
        </div>
      </div>
    </n-card>

    <n-card title="最常做的菜 (Top 10)">
      <n-empty v-if="stats.favoriteDishes.length === 0" description="暂无数据" />
      <div v-else class="favorite-list">
        <div v-for="(dish, index) in stats.favoriteDishes" :key="dish.id" class="favorite-item">
          <div class="rank">{{ index + 1 }}</div>
          <div class="dish-info">
            <span class="dish-name">{{ dish.name }}</span>
            <n-rate :value="dish.rating" readonly size="small" />
          </div>
          <div class="dish-count">
            <span v-if="dish.ratingHistory.length > 0">{{ dish.ratingHistory.length }} 次评分</span>
          </div>
        </div>
      </div>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { NButton, NCard, NRate, NIcon, NEmpty } from 'naive-ui'
import { RefreshOutline } from '@vicons/ionicons5'
import { useMenuStore } from '@/stores/menu'
import type { Statistics } from '@/types'

const menuStore = useMenuStore()

const stats = ref<Statistics>({
  totalDishes: 0,
  categoryBreakdown: {},
  monthlyStats: [],
  favoriteDishes: [],
  completionRate: 0
})

const maxCategoryCount = computed(() => {
  const values = Object.values(stats.value.categoryBreakdown)
  return values.length > 0 ? Math.max(...values) : 1
})

function getBarWidth(count: number): string {
  return `${(count / maxCategoryCount.value) * 100}%`
}

function refresh() {
  stats.value = menuStore.calculateStatistics()
}

onMounted(async () => {
  await menuStore.loadAll()
  refresh()
})
</script>

<style scoped>
.statistics-page {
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

.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #00d4ff;
  margin-bottom: 8px;
}

.stat-label {
  color: #64748b;
  font-size: 13px;
}

.empty-text {
  color: #64748b;
  text-align: center;
  padding: 16px;
}

.category-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.category-name {
  width: 60px;
  color: #fff;
}

.category-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.category-fill {
  height: 100%;
  background: linear-gradient(90deg, #00d4ff, #a855f7);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.category-count {
  width: 40px;
  text-align: right;
  color: #64748b;
}

.monthly-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.month-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
}

.month-label {
  font-weight: 500;
  color: #fff;
}

.month-values {
  display: flex;
  gap: 16px;
  color: #64748b;
}

.favorite-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.favorite-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
}

.rank {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 212, 255, 0.2);
  border-radius: 50%;
  font-weight: 600;
  font-size: 13px;
  color: #00d4ff;
}

.dish-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dish-name {
  font-weight: 500;
  color: #fff;
}

.dish-count {
  color: #64748b;
  font-size: 13px;
}
</style>