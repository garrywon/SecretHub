export interface Password {
  id: string
  title: string
  username: string
  password: string
  url?: string
  email?: string
  phone?: string
  category?: string
  tags: string[]
  icon?: string
  favorite: boolean
  notes?: string
  createdAt: number
  updatedAt: number
}

export interface Field {
  key: string
  label: string
  value: string
  type: 'text' | 'password' | 'number' | 'date' | 'select'
  options?: string[]
}

export interface RecordData {
  id: string
  title: string
  type: 'text' | 'form'
  content: string
  fields: string
  tags: string[]
  favorite: boolean
  createdAt: number
  updatedAt: number
}

export interface Record {
  id: string
  title: string
  type: 'text' | 'form'
  content?: string
  fields?: Field[]
  tags: string[]
  favorite: boolean
  createdAt: number
  updatedAt: number
}

export interface Settings {
  id: string
  salt: string
  verifyHash: string
  iterations: number
  biometricEnabled: boolean
  biometricKey?: string
  theme: 'light' | 'dark' | 'auto'
  autoLockMinutes: number
  storageUsed?: number
  storageLimit?: number
  createdAt: number
  updatedAt: number
}

export interface DecryptedPassword extends Omit<Password, 'password' | 'notes'> {
  password?: string
  notes?: string
}

export interface DecryptedRecord extends Omit<Record, 'content' | 'fields'> {
  content?: string
  fields?: Field[]
}

export interface Ingredient {
  id: string
  name: string
  category: string
  unit: string
  defaultAmount: number
  notes?: string
  createdAt: number
}

export interface DishIngredient {
  ingredientId: string
  amount: number
  unit: string
}

export interface RatingRecord {
  date: number
  rating: number
}

export interface Dish {
  id: string
  name: string
  category: string
  image?: string
  description?: string
  recipeId?: string
  ingredients: DishIngredient[]
  tags: string[]
  rating: number
  ratingHistory: RatingRecord[]
  status: 'pending' | 'cooking' | 'completed'
  completedAt?: number
  favorite: boolean
  createdAt: number
  updatedAt: number
}

export interface RecipeStep {
  order: number
  content: string
  duration?: number
  image?: string
}

export interface Recipe {
  id: string
  dishId: string
  steps: RecipeStep[]
  cookingTime: number
  difficulty: '简单' | '中等' | '困难'
  servings: number
  tips?: string
  createdAt: number
}

export interface MenuDish {
  dishId: string
  servings: number
}

export interface Menu {
  id: string
  name: string
  date: number
  dishes: MenuDish[]
  status: 'planned' | 'completed' | 'cancelled'
  completedAt?: number
  createdAt: number
}

export interface MenuHistory {
  id: string
  menuId: string
  date: number
  dishes: MenuDish[]
  status: 'planned' | 'completed' | 'cancelled'
  completedAt?: number
  createdAt: number
}

export interface MonthlyStat {
  month: string
  count: number
  completed: number
}

export interface Statistics {
  totalDishes: number
  categoryBreakdown: Record<string, number>
  monthlyStats: MonthlyStat[]
  favoriteDishes: Dish[]
  completionRate: number
}
