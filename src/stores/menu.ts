import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { db } from '@/db'
import type { Ingredient, Dish, Recipe, RecipeStep, Menu, MenuDish, MenuHistory, DishIngredient, RatingRecord, Statistics, MonthlyStat } from '@/types'

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export const useMenuStore = defineStore('menu', () => {
  const ingredients = ref<Ingredient[]>([])
  const dishes = ref<Dish[]>([])
  const recipes = ref<Recipe[]>([])
  const menus = ref<Menu[]>([])
  const menuHistories = ref<MenuHistory[]>([])
  const loading = ref(false)

  const ingredientCategories = ['蔬菜', '肉类', '海鲜', '调味品', '主食']
  const dishCategories = ['热菜', '凉菜', '汤', '主食', '甜点']
  const dishUnits = ['克', '千克', '毫升', '升', '个', '把', '勺', '杯']

  const favoriteDishes = computed(() => dishes.value.filter(d => d.favorite))
  const pendingDishes = computed(() => dishes.value.filter(d => d.status === 'pending'))
  const cookingDishes = computed(() => dishes.value.filter(d => d.status === 'cooking'))
  const completedDishes = computed(() => dishes.value.filter(d => d.status === 'completed'))

  const plannedMenus = computed(() => menus.value.filter(m => m.status === 'planned'))
  const completedMenus = computed(() => menus.value.filter(m => m.status === 'completed'))

  async function loadIngredients() {
    loading.value = true
    try {
      ingredients.value = await db.ingredients.toArray()
    } finally {
      loading.value = false
    }
  }

  async function addIngredient(data: Omit<Ingredient, 'id' | 'createdAt'>) {
    const ingredient: Ingredient = {
      ...data,
      id: generateId(),
      createdAt: Date.now()
    }
    await db.ingredients.add(ingredient)
    ingredients.value.push(ingredient)
    return ingredient
  }

  async function updateIngredient(id: string, data: Partial<Ingredient>) {
    await db.ingredients.update(id, data)
    const index = ingredients.value.findIndex(i => i.id === id)
    if (index !== -1) {
      ingredients.value[index] = { ...ingredients.value[index], ...data }
    }
  }

  async function deleteIngredient(id: string) {
    await db.ingredients.delete(id)
    ingredients.value = ingredients.value.filter(i => i.id !== id)
  }

  async function loadDishes() {
    loading.value = true
    try {
      dishes.value = await db.dishes.toArray()
    } finally {
      loading.value = false
    }
  }

  async function addDish(data: Omit<Dish, 'id' | 'createdAt' | 'updatedAt' | 'rating' | 'ratingHistory'>) {
    const dish: Dish = {
      ...JSON.parse(JSON.stringify(data)),
      id: generateId(),
      rating: 0,
      ratingHistory: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    await db.dishes.add(dish)
    dishes.value.push(dish)
    return dish
  }

  async function updateDish(id: string, data: Partial<Dish>) {
    const updateData = { ...JSON.parse(JSON.stringify(data)), updatedAt: Date.now() }
    await db.dishes.update(id, updateData)
    const index = dishes.value.findIndex(d => d.id === id)
    if (index !== -1) {
      dishes.value[index] = { ...dishes.value[index], ...updateData }
    }
  }

  async function deleteDish(id: string) {
    await db.dishes.delete(id)
    dishes.value = dishes.value.filter(d => d.id !== id)
  }

  async function rateDish(id: string, rating: number) {
    const index = dishes.value.findIndex(d => d.id === id)
    if (index !== -1) {
      const dish = dishes.value[index]
      const ratingRecord: RatingRecord = {
        date: Date.now(),
        rating
      }
      const ratingHistory = [...dish.ratingHistory, ratingRecord]
      const avgRating = ratingHistory.reduce((sum, r) => sum + r.rating, 0) / ratingHistory.length
      await updateDish(id, { rating: avgRating, ratingHistory })
    }
  }

  async function loadRecipes() {
    loading.value = true
    try {
      recipes.value = await db.recipes.toArray()
    } finally {
      loading.value = false
    }
  }

  async function addRecipe(data: Omit<Recipe, 'id' | 'createdAt'>) {
    const recipe: Recipe = {
      ...data,
      id: generateId(),
      createdAt: Date.now()
    }
    await db.recipes.add(recipe)
    recipes.value.push(recipe)
    return recipe
  }

  async function updateRecipe(id: string, data: Partial<Recipe>) {
    await db.recipes.update(id, data)
    const index = recipes.value.findIndex(r => r.id === id)
    if (index !== -1) {
      recipes.value[index] = { ...recipes.value[index], ...data }
    }
  }

  async function deleteRecipe(id: string) {
    await db.recipes.delete(id)
    recipes.value = recipes.value.filter(r => r.id !== id)
  }

  function getRecipeByDishId(dishId: string): Recipe | undefined {
    return recipes.value.find(r => r.dishId === dishId)
  }

  async function loadMenus() {
    loading.value = true
    try {
      menus.value = await db.menus.toArray()
    } finally {
      loading.value = false
    }
  }

  async function createMenu(data: { name: string; date: number; dishes: MenuDish[] }) {
    const menu: Menu = {
      id: generateId(),
      ...data,
      status: 'planned',
      createdAt: Date.now()
    }
    await db.menus.add(menu)
    menus.value.push(menu)
    return menu
  }

  async function updateMenu(id: string, data: Partial<Menu>) {
    await db.menus.update(id, data)
    const index = menus.value.findIndex(m => m.id === id)
    if (index !== -1) {
      menus.value[index] = { ...menus.value[index], ...data }
    }
  }

  async function completeMenu(id: string) {
    const menu = menus.value.find(m => m.id === id)
    if (menu) {
      const history: MenuHistory = {
        id: generateId(),
        menuId: id,
        date: menu.date,
        dishes: menu.dishes,
        status: 'completed',
        completedAt: Date.now(),
        createdAt: Date.now()
      }
      await db.menuHistories.add(history)
      menuHistories.value.push(history)
      await updateMenu(id, { status: 'completed', completedAt: Date.now() })
    }
  }

  async function deleteMenu(id: string) {
    await db.menus.delete(id)
    menus.value = menus.value.filter(m => m.id !== id)
  }

  async function loadMenuHistories() {
    loading.value = true
    try {
      menuHistories.value = await db.menuHistories.toArray()
    } finally {
      loading.value = false
    }
  }

  async function deleteMenuHistory(id: string) {
    await db.menuHistories.delete(id)
    menuHistories.value = menuHistories.value.filter(m => m.id !== id)
  }

  function getDishById(id: string): Dish | undefined {
    return dishes.value.find(d => d.id === id)
  }

  function getIngredientById(id: string): Ingredient | undefined {
    return ingredients.value.find(i => i.id === id)
  }

  function generateShoppingList(dishes: MenuDish[]): { ingredient: Ingredient; totalAmount: number; unit: string }[] {
    const shoppingMap = new Map<string, { ingredient: Ingredient; totalAmount: number; unit: string }>()
    
    for (const md of dishes) {
      const dish = getDishById(md.dishId)
      if (!dish) continue
      
      const multiplier = md.servings
      for (const di of dish.ingredients) {
        const existing = shoppingMap.get(di.ingredientId)
        const ingredient = getIngredientById(di.ingredientId)
        if (!ingredient) continue
        
        if (existing) {
          existing.totalAmount += di.amount * multiplier
        } else {
          shoppingMap.set(di.ingredientId, {
            ingredient,
            totalAmount: di.amount * multiplier,
            unit: di.unit
          })
        }
      }
    }
    
    return Array.from(shoppingMap.values())
  }

  function calculateStatistics(): Statistics {
    const completedDishesList = dishes.value.filter(d => d.status === 'completed')
    const totalDishes = completedDishesList.length
    
    const categoryBreakdown: Record<string, number> = {}
    for (const dish of completedDishesList) {
      categoryBreakdown[dish.category] = (categoryBreakdown[dish.category] || 0) + 1
    }
    
    const monthlyMap = new Map<string, { count: number; completed: number }>()
    for (const menu of menuHistories.value) {
      const month = new Date(menu.date).toISOString().slice(0, 7)
      const existing = monthlyMap.get(month) || { count: 0, completed: 0 }
      existing.count += menu.dishes.length
      if (menu.status === 'completed') {
        existing.completed += menu.dishes.length
      }
      monthlyMap.set(month, existing)
    }
    
    const monthlyStats: MonthlyStat[] = Array.from(monthlyMap.entries())
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => b.month.localeCompare(a.month))
    
    const favoriteDishesList = [...dishes.value]
      .filter(d => d.favorite)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 10)
    
    const plannedMenusList = menus.value.filter(m => m.status === 'planned')
    const completedMenusList = menus.value.filter(m => m.status === 'completed')
    const totalPlanned = plannedMenusList.reduce((sum, m) => sum + m.dishes.length, 0)
    const totalCompleted = completedMenusList.reduce((sum, m) => sum + m.dishes.length, 0)
    const completionRate = totalPlanned > 0 ? Math.round((totalCompleted / totalPlanned) * 100) : 0
    
    return {
      totalDishes,
      categoryBreakdown,
      monthlyStats,
      favoriteDishes: favoriteDishesList,
      completionRate
    }
  }

  async function loadAll() {
    await Promise.all([
      loadIngredients(),
      loadDishes(),
      loadRecipes(),
      loadMenus(),
      loadMenuHistories()
    ])
  }

  return {
    ingredients,
    dishes,
    recipes,
    menus,
    menuHistories,
    loading,
    ingredientCategories,
    dishCategories,
    dishUnits,
    favoriteDishes,
    pendingDishes,
    cookingDishes,
    completedDishes,
    plannedMenus,
    completedMenus,
    loadIngredients,
    addIngredient,
    updateIngredient,
    deleteIngredient,
    loadDishes,
    addDish,
    updateDish,
    deleteDish,
    rateDish,
    loadRecipes,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    getRecipeByDishId,
    loadMenus,
    createMenu,
    updateMenu,
    completeMenu,
    deleteMenu,
    loadMenuHistories,
    deleteMenuHistory,
    getDishById,
    getIngredientById,
    generateShoppingList,
    calculateStatistics,
    loadAll
  }
})