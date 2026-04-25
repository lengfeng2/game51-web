import { BuildingRecipe, BuildingType, ItemType } from '../types';

// 建筑配方数据定义
export const BUILDING_RECIPES: BuildingRecipe[] = [
  {
    id: 'campfire',
    type: BuildingType.CAMPFIRE,
    name: '篝火',
    description: '一个简单的篝火，可以用来烹饪食物和保暖',
    materials: [
      {
        itemType: ItemType.WOOD,
        count: 5,
      },
      {
        itemType: ItemType.STONE,
        count: 3,
      },
    ],
    effects: [
      '可以烹饪食物',
      '提供温暖，减少夜间寒冷影响',
    ],
    unlocked: true,
  },
  {
    id: 'shelter',
    type: BuildingType.SHELTER,
    name: '庇护所',
    description: '一个简单的庇护所，可以提供基本的遮风挡雨',
    materials: [
      {
        itemType: ItemType.WOOD,
        count: 20,
      },
      {
        itemType: ItemType.FIBER,
        count: 10,
      },
      {
        itemType: ItemType.ROPE,
        count: 2,
      },
    ],
    effects: [
      '提供遮风挡雨的休息场所',
      '休息时恢复更多体力',
      '减少夜间危险事件的概率',
    ],
    unlocked: true,
  },
  {
    id: 'storage',
    type: BuildingType.STORAGE,
    name: '储物箱',
    description: '一个木质储物箱，可以存放更多物品',
    materials: [
      {
        itemType: ItemType.WOOD,
        count: 15,
      },
      {
        itemType: ItemType.ROPE,
        count: 2,
      },
    ],
    effects: [
      '提供额外的物品存储空间',
      '可以存放20个物品格子',
    ],
    unlocked: true,
  },
  {
    id: 'workbench',
    type: BuildingType.WORKBENCH,
    name: '工作台',
    description: '一个简单的工作台，可以制作更复杂的物品',
    materials: [
      {
        itemType: ItemType.WOOD,
        count: 10,
      },
      {
        itemType: ItemType.PLANK,
        count: 4,
      },
      {
        itemType: ItemType.STONE,
        count: 5,
      },
    ],
    effects: [
      '解锁更多高级配方',
      '提高制作效率',
    ],
    unlocked: true,
  },
  {
    id: 'water_collector',
    type: BuildingType.WATER_COLLECTOR,
    name: '集水器',
    description: '一个简单的集水器，可以收集雨水',
    materials: [
      {
        itemType: ItemType.WOOD,
        count: 8,
      },
      {
        itemType: ItemType.FIBER,
        count: 6,
      },
      {
        itemType: ItemType.CLAY,
        count: 4,
      },
    ],
    effects: [
      '每天自动收集少量淡水',
      '雨天收集量翻倍',
    ],
    unlocked: true,
  },
];

// 根据建筑类型获取建筑配方
export function getBuildingRecipeByType(type: BuildingType): BuildingRecipe | undefined {
  return BUILDING_RECIPES.find(recipe => recipe.type === type && recipe.unlocked);
}

// 获取所有已解锁的建筑配方
export function getUnlockedBuildingRecipes(): BuildingRecipe[] {
  return BUILDING_RECIPES.filter(recipe => recipe.unlocked);
}
