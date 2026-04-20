<template>
  <div class="history-page">
    <div class="page-header">
      <h1 class="page-title">历史记录</h1>
    </div>

    <div class="filters">
      <n-select
        v-model:value="filterMonth"
        :options="monthOptions"
        placeholder="按月份筛选"
        clearable
        style="width: 150px"
      />
    </div>

    <n-card>
      <n-empty v-if="filteredHistories.length === 0" description="暂无历史记录" />
      <div v-else class="history-list">
        <div v-for="history in filteredHistories" :key="history.id" class="history-item">
          <div class="history-header">
            <div class="history-info">
              <span class="history-menu-name">{{ getMenuName(history.menuId) }}</span>
              <span class="history-date">{{ formatDate(history.date) }}</span>
            </div>
            <n-tag v-if="history.status === 'completed'" type="success" size="small">已完成</n-tag>
            <n-tag v-else-if="history.status === 'cancelled'" type="warning" size="small">已取消</n-tag>
          </div>
          <div class="history-dishes">
            <div v-for="dish in history.dishes" :key="dish.dishId" class="history-dish">
              <span>{{ getDishName(dish.dishId) }}</span>
              <span class="dish-servings">{{ dish.servings }} 份</span>
            </div>
          </div>
          <div class="history-actions">
            <n-button size="small" @click="viewMenu(history)">查看详情</n-button>
            <n-button size="small" type="error" ghost @click="confirmDelete(history)">
              删除
            </n-button>
          </div>
        </div>
      </div>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NCard, NSelect, NTag, useMessage, useDialog } from 'naive-ui'
import { useMenuStore } from '@/stores/menu'
import type { MenuHistory, Menu } from '@/types'

const router = useRouter()
const menuStore = useMenuStore()
const message = useMessage()
const dialog = useDialog()

const filterMonth = ref<string | null>(null)

const monthOptions = computed(() => {
  const months = new Set<string>()
  for (const history of menuStore.menuHistories) {
    const month = new Date(history.date).toISOString().slice(0, 7)
    months.add(month)
  }
  return Array.from(months)
    .sort((a, b) => b.localeCompare(a))
    .map(m => ({ label: m, value: m }))
})

const filteredHistories = computed(() => {
  let list = menuStore.menuHistories
  if (filterMonth.value) {
    list = list.filter(h => {
      const month = new Date(h.date).toISOString().slice(0, 7)
      return month === filterMonth.value
    })
  }
  return list.sort((a, b) => b.date - a.date)
})

function getMenuName(menuId: string): string {
  const menu = menuStore.menus.find(m => m.id === menuId)
  return menu?.name || '菜单'
}

function getDishName(dishId: string): string {
  return menuStore.getDishById(dishId)?.name || '未知'
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

function viewMenu(history: MenuHistory) {
  router.push({
    path: '/menu/generate',
    query: { dishes: JSON.stringify(history.dishes), viewOnly: 'true' }
  })
}

function confirmDelete(history: MenuHistory) {
  dialog.warning({
    title: '确认删除',
    content: '确定要删除此历史记录吗？',
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await menuStore.deleteMenuHistory(history.id)
      message.success('删除成功')
    }
  })
}

onMounted(() => {
  menuStore.loadAll()
})
</script>

<style scoped>
.history-page {
  max-width: 800px;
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
  margin-bottom: 16px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.history-item {
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.history-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.history-menu-name {
  font-weight: 600;
  color: #fff;
  font-size: 16px;
}

.history-date {
  color: #64748b;
  font-size: 13px;
}

.history-dishes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.history-dish {
  display: flex;
  gap: 8px;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  font-size: 13px;
}

.dish-servings {
  color: #64748b;
}

.history-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>