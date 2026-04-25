import { Quest, QuestType, ItemType, BuildingType, ItemReward } from '../types';

// 任务数据定义
export const QUESTS: Quest[] = [
  // 采集任务
  {
    id: 'gather_wood',
    title: '采集木材',
    description: '采集10个木材，用于建造和制作工具',
    type: QuestType.GATHER,
    target: {
      itemType: ItemType.WOOD,
    },
    progress: 0,
    maxProgress: 10,
    rewards: [
      {
        itemType: ItemType.FRUIT,
        count: 3,
      },
    ],
    isCompleted: false,
    isActive: true,
  },
  {
    id: 'gather_stone',
    title: '采集石头',
    description: '采集8个石头，用于建造和制作工具',
    type: QuestType.GATHER,
    target: {
      itemType: ItemType.STONE,
    },
    progress: 0,
    maxProgress: 8,
    rewards: [
      {
        itemType: ItemType.HERB,
        count: 2,
      },
    ],
    isCompleted: false,
    isActive: true,
  },
  {
    id: 'gather_fiber',
    title: '采集纤维',
    description: '采集15个纤维，用于制作绳索和其他物品',
    type: QuestType.GATHER,
    target: {
      itemType: ItemType.FIBER,
    },
    progress: 0,
    maxProgress: 15,
    rewards: [
      {
        itemType: ItemType.FRESH_WATER,
        count: 2,
      },
    ],
    isCompleted: false,
    isActive: true,
  },
  
  // 制作任务
  {
    id: 'craft_stone_axe',
    title: '制作石斧',
    description: '制作一把石斧，提高采集木材的效率',
    type: QuestType.CRAFT,
    target: {
      itemType: ItemType.STONE_AXE,
    },
    progress: 0,
    maxProgress: 1,
    rewards: [
      {
        itemType: ItemType.WOOD,
        count: 5,
      },
    ],
    isCompleted: false,
    isActive: true,
  },
  {
    id: 'craft_stone_pickaxe',
    title: '制作石镐',
    description: '制作一把石镐，提高采集石头的效率',
    type: QuestType.CRAFT,
    target: {
      itemType: ItemType.STONE_PICKAXE,
    },
    progress: 0,
    maxProgress: 1,
    rewards: [
      {
        itemType: ItemType.STONE,
        count: 5,
      },
    ],
    isCompleted: false,
    isActive: true,
  },
  
  // 建造任务
  {
    id: 'build_campfire',
    title: '建造篝火',
    description: '建造一个篝火，用于烹饪食物和保暖',
    type: QuestType.BUILD,
    target: {
      buildingType: BuildingType.CAMPFIRE,
    },
    progress: 0,
    maxProgress: 1,
    rewards: [
      {
        itemType: ItemType.RAW_FISH,
        count: 3,
      },
    ],
    isCompleted: false,
    isActive: true,
  },
  {
    id: 'build_shelter',
    title: '建造庇护所',
    description: '建造一个庇护所，提供遮风挡雨的休息场所',
    type: QuestType.BUILD,
    target: {
      buildingType: BuildingType.SHELTER,
    },
    progress: 0,
    maxProgress: 1,
    rewards: [
      {
        itemType: ItemType.FRESH_WATER,
        count: 5,
      },
      {
        itemType: ItemType.FRUIT,
        count: 5,
      },
    ],
    isCompleted: false,
    isActive: true,
  },
  
  // 生存任务
  {
    id: 'survive_3_days',
    title: '生存3天',
    description: '在荒岛上生存3天，证明你的生存能力',
    type: QuestType.SURVIVE,
    target: {
      days: 3,
    },
    progress: 0,
    maxProgress: 3,
    rewards: [
      {
        itemType: ItemType.HERB,
        count: 5,
      },
    ],
    isCompleted: false,
    isActive: true,
  },
  {
    id: 'survive_7_days',
    title: '生存7天',
    description: '在荒岛上生存7天，成为真正的生存专家',
    type: QuestType.SURVIVE,
    target: {
      days: 7,
    },
    progress: 0,
    maxProgress: 7,
    rewards: [
      {
        itemType: ItemType.WOOD,
        count: 20,
      },
      {
        itemType: ItemType.STONE,
        count: 15,
      },
    ],
    isCompleted: false,
    isActive: true,
  },
];

// 获取所有活跃的任务
export function getActiveQuests(): Quest[] {
  return QUESTS.filter(quest => quest.isActive && !quest.isCompleted);
}

// 获取所有已完成的任务
export function getCompletedQuests(): Quest[] {
  return QUESTS.filter(quest => quest.isCompleted);
}

// 根据ID获取任务
export function getQuestById(id: string): Quest | undefined {
  return QUESTS.find(quest => quest.id === id);
}
