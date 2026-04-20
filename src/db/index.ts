import Dexie, { type EntityTable } from 'dexie'
import type { Password, RecordData, Settings, Ingredient, Dish, Recipe, Menu, MenuHistory } from '@/types'

const db = new Dexie('DataVaultDB') as Dexie & {
  passwords: EntityTable<Password, 'id'>
  records: EntityTable<RecordData, 'id'>
  settings: EntityTable<Settings, 'id'>
  ingredients: EntityTable<Ingredient, 'id'>
  dishes: EntityTable<Dish, 'id'>
  recipes: EntityTable<Recipe, 'id'>
  menus: EntityTable<Menu, 'id'>
  menuHistories: EntityTable<MenuHistory, 'id'>
}

db.version(1).stores({
  passwords: 'id, title, username, category, favorite, createdAt, updatedAt',
  records: 'id, title, type, favorite, createdAt, updatedAt',
  settings: 'id'
})

db.version(2).stores({
  ingredients: 'id, name, category, createdAt',
  dishes: 'id, name, category, favorite, status, createdAt, updatedAt',
  recipes: 'id, dishId',
  menus: 'id, date, status, createdAt',
  menuHistories: 'id, date, status, createdAt'
})

export { db }
