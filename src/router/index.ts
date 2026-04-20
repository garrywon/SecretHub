import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/setup',
    name: 'Setup',
    component: () => import('@/views/Setup.vue')
  },
  {
    path: '/unlock',
    name: 'Unlock',
    component: () => import('@/views/Unlock.vue')
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/Home.vue')
  },
  {
    path: '/passwords',
    name: 'Passwords',
    component: () => import('@/views/Passwords.vue')
  },
  {
    path: '/passwords/add',
    name: 'AddPassword',
    component: () => import('@/views/AddPassword.vue')
  },
  {
    path: '/passwords/:id',
    name: 'PasswordDetail',
    component: () => import('@/views/PasswordDetail.vue')
  },
  {
    path: '/passwords/:id/edit',
    name: 'EditPassword',
    component: () => import('@/views/AddPassword.vue')
  },
  {
    path: '/records',
    name: 'Records',
    component: () => import('@/views/Records.vue')
  },
  {
    path: '/records/add',
    name: 'AddRecord',
    component: () => import('@/views/AddRecord.vue')
  },
  {
    path: '/records/:id',
    name: 'RecordDetail',
    component: () => import('@/views/RecordDetail.vue')
  },
  {
    path: '/records/:id/edit',
    name: 'EditRecord',
    component: () => import('@/views/AddRecord.vue')
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/Settings.vue')
  },
  {
    path: '/menu',
    component: () => import('@/views/AppLayoutWrapper.vue'),
    children: [
      {
        path: '',
        redirect: '/menu/ingredients'
      },
      {
        path: 'ingredients',
        name: 'Ingredients',
        component: () => import('@/views/menu/Ingredients.vue')
      },
      {
        path: 'dishes',
        name: 'Dishes',
        component: () => import('@/views/menu/Dishes.vue')
      },
      {
        path: 'dishes/add',
        name: 'AddDish',
        component: () => import('@/views/menu/AddDish.vue')
      },
      {
        path: 'dishes/:id',
        name: 'DishDetail',
        component: () => import('@/views/menu/DishDetail.vue')
      },
      {
        path: 'dishes/:id/edit',
        name: 'EditDish',
        component: () => import('@/views/menu/AddDish.vue')
      },
      {
        path: 'recipes',
        name: 'Recipes',
        component: () => import('@/views/menu/Recipes.vue')
      },
      {
        path: 'recipes/:dishId',
        name: 'RecipeDetail',
        component: () => import('@/views/menu/RecipeDetail.vue')
      },
      {
        path: 'order',
        name: 'OrderDish',
        component: () => import('@/views/menu/OrderDish.vue')
      },
      {
        path: 'generate',
        name: 'GenerateMenu',
        component: () => import('@/views/menu/GenerateMenu.vue')
      },
      {
        path: 'history',
        name: 'MenuHistory',
        component: () => import('@/views/menu/History.vue')
      },
      {
        path: 'statistics',
        name: 'Statistics',
        component: () => import('@/views/menu/Statistics.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()

  if (!authStore.isInitialized) {
    await authStore.loadSettings()
  }

  const { hasSettings, isUnlocked } = authStore

  if (to.path === '/setup') {
    if (!hasSettings) {
      next()
    } else if (isUnlocked) {
      next('/home')
    } else {
      next('/unlock')
    }
    return
  }

  if (to.path === '/unlock') {
    if (!hasSettings) {
      next('/setup')
    } else if (isUnlocked) {
      next('/home')
    } else {
      next()
    }
    return
  }

  if (!isUnlocked) {
    next(hasSettings ? '/unlock' : '/setup')
    return
  }

  next()
})

export default router
