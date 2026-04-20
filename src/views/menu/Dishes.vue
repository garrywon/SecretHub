<template>
  <div class="dishes-page">
    <div class="page-header">
      <h1 class="page-title">菜品管理</h1>
      <n-button type="primary" @click="router.push('/menu/dishes/add')">
        <template #icon>
          <n-icon :component="AddOutline" />
        </template>
        添加菜品
      </n-button>
    </div>

    <div class="filters">
      <n-input-group>
        <n-input v-model:value="searchText" placeholder="搜索菜品..." clearable>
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
        style="width: 120px"
      />
      <n-select
        v-model:value="filterStatus"
        :options="statusOptions"
        placeholder="状态筛选"
        clearable
        style="width: 120px"
      />
    </div>

    <n-card>
      <n-empty v-if="filteredDishes.length === 0" description="暂无菜品，点击添加按钮开始创建" />
      <div v-else class="list-grid">
        <div v-for="dish in filteredDishes" :key="dish.id" class="dish-card" @click="router.push(`/menu/dishes/${dish.id}`)">
          <div class="dish-header">
            <span class="dish-name">{{ dish.name }}</span>
            <div class="dish-tags">
              <n-tag size="small" :bordered="false">{{ dish.category }}</n-tag>
              <n-tag v-if="dish.favorite" size="small" type="warning" :bordered="false">
                <n-icon :component="StarOutline" />
              </n-tag>
            </div>
          </div>
          <div class="dish-status">
            <n-tag v-if="dish.status === 'pending'" size="small" type="default">待制作</n-tag>
            <n-tag v-else-if="dish.status === 'cooking'" size="small" type="info">制作中</n-tag>
            <n-tag v-else size="small" type="success">已完成</n-tag>
          </div>
          <div class="dish-rating">
            <n-rate :value="dish.rating" readonly size="small" />
            <span class="rating-text">{{ dish.rating.toFixed(1) }}</span>
          </div>
          <div class="dish-actions" @click.stop>
            <n-button text size="small" @click="toggleFavorite(dish)">
              <n-icon :component="dish.favorite ? Star : StarOutline" />
            </n-button>
            <n-button text size="small" @click="router.push(`/menu/dishes/${dish.id}/edit`)">
              <n-icon :component="CreateOutline" />
            </n-button>
            <n-button text size="small" type="error" @click="confirmDelete(dish)">
              <n-icon :component="TrashOutline" />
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
import { NButton, NCard, NInput, NInputGroup, NSelect, NTag, NRate, NIcon, useMessage, useDialog } from 'naive-ui'
import { AddOutline, SearchOutline, CreateOutline, TrashOutline, StarOutline, Star } from '@vicons/ionicons5'
import { useMenuStore } from '@/stores/menu'
import type { Dish } from '@/types'

const router = useRouter()
const menuStore = useMenuStore()
const message = useMessage()
const dialog = useDialog()

const searchText = ref('')
const filterCategory = ref<string | null>(null)
const filterStatus = ref<string | null>(null)

const categoryOptions = computed(() => [
  { label: '全部分类', value: null },
  ...menuStore.dishCategories.map(c => ({ label: c, value: c }))
])

const statusOptions = [
  { label: '全部状态', value: null },
  { label: '待制作', value: 'pending' },
  { label: '制作中', value: 'cooking' },
  { label: '已完成', value: 'completed' }
]

const filteredDishes = computed(() => {
  let list = menuStore.dishes
  if (searchText.value) {
    list = list.filter(d => d.name.toLowerCase().includes(searchText.value.toLowerCase()))
  }
  if (filterCategory.value) {
    list = list.filter(d => d.category === filterCategory.value)
  }
  if (filterStatus.value) {
    list = list.filter(d => d.status === filterStatus.value)
  }
  return list
})

async function toggleFavorite(dish: Dish) {
  await menuStore.updateDish(dish.id, { favorite: !dish.favorite })
  message.success(dish.favorite ? '已取消收藏' : '已收藏')
}

function confirmDelete(dish: Dish) {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除 "${dish.name}" 吗？`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await menuStore.deleteDish(dish.id)
      message.success('删除成功')
    }
  })
}

onMounted(() => {
  menuStore.loadDishes()
})
</script>

<style scoped>
.dishes-page {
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
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}

.dish-card {
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.dish-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(0, 212, 255, 0.3);
}

.dish-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.dish-name {
  font-weight: 600;
  color: #fff;
  font-size: 16px;
}

.dish-tags {
  display: flex;
  gap: 4px;
}

.dish-status {
  margin-bottom: 8px;
}

.dish-rating {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.rating-text {
  color: #64748b;
  font-size: 13px;
}

.dish-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>