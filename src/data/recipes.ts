import { Recipe, RecipeCategory, ItemType } from '../types';

// 配方数据定义
export const RECIPES: Recipe[] = [
  // 工具类配方
  {
    id: 'stone_axe',
    name: '石斧',
    description: '用石头和木材制作的斧头，采集木材效率更高',
    result: {
      itemType: ItemType.STONE_AXE,
      count: 1,
    },
    ingredients: [
      {
        itemType: ItemType.WOOD,
        count: 3,
      },
      {
        itemType: ItemType.STONE,
        count: 2,
      },
    ],
    category: RecipeCategory.TOOLS,
    unlocked: true,
  },
  {
    id: 'stone_pickaxe',
    name: '石镐',
    description: '用石头和木材制作的镐子，采集石头效率更高',
    result: {
      itemType: ItemType.STONE_PICKAXE,
      count: 1,
    },
    ingredients: [
      {
        itemType: ItemType.WOOD,
        count: 3,
      },
      {
        itemType: ItemType.STONE,
        count: 3,
      },
    ],
    category: RecipeCategory.TOOLS,
    unlocked: true,
  },
  {
    id: 'fishing_rod',
    name: '钓鱼竿',
    description: '用于在水边钓鱼的工具',
    result: {
      itemType: ItemType.FISHING_ROD,
      count: 1,
    },
    ingredients: [
      {
        itemType: ItemType.WOOD,
        count: 2,
      },
      {
        itemType: ItemType.FIBER,
        count: 3,
      },
    ],
    category: RecipeCategory.TOOLS,
    unlocked: true,
  },
  
  // 建筑材料类配方
  {
    id: 'plank',
    name: '木板',
    description: '将木材加工成木板，用于建造更高级的建筑',
    result: {
      itemType: ItemType.PLANK,
      count: 2,
    },
    ingredients: [
      {
        itemType: ItemType.WOOD,
        count: 3,
      },
    ],
    category: RecipeCategory.BUILDING,
    unlocked: true,
  },
  {
    id: 'rope',
    name: '绳索',
    description: '用纤维编织成绳索，用于建造和制作',
    result: {
      itemType: ItemType.ROPE,
      count: 1,
    },
    ingredients: [
      {
        itemType: ItemType.FIBER,
        count: 4,
      },
    ],
    category: RecipeCategory.BUILDING,
    unlocked: true,
  },
  
  // 食物类配方
  {
    id: 'cooked_fish',
    name: '烤鱼',
    description: '将生鱼放在火上烤制，成为美味的烤鱼',
    result: {
      itemType: ItemType.COOKED_FISH,
      count: 1,
    },
    ingredients: [
      {
        itemType: ItemType.RAW_FISH,
        count: 1,
      },
    ],
    category: RecipeCategory.FOOD,
    unlocked: true,
  },
  {
    id: 'cooked_meat',
    name: '烤肉',
    description: '将生肉放在火上烤制，成为香喷喷的烤肉',
    result: {
      itemType: ItemType.COOKED_MEAT,
      count: 1,
    },
    ingredients: [
      {
        itemType: ItemType.RAW_MEAT,
        count: 1,
      },
    ],
    category: RecipeCategory.FOOD,
    unlocked: true,
  },
];

// 根据分类获取配方
export function getRecipesByCategory(category: RecipeCategory): Recipe[] {
  return RECIPES.filter(recipe => recipe.category === category && recipe.unlocked);
}

// 根据ID获取配方
export function getRecipeById(id: string): Recipe | undefined {
  return RECIPES.find(recipe => recipe.id === id);
}

// 根据结果物品类型获取配方
export function getRecipeByResult(itemType: ItemType): Recipe | undefined {
  return RECIPES.find(recipe => recipe.result.itemType === itemType && recipe.unlocked);
}
