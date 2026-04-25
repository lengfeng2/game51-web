import { Item, ItemType } from '../types';

// 物品数据定义
export const ITEMS: Record<ItemType, Item> = {
  // 资源类
  [ItemType.WOOD]: {
    id: 'wood',
    type: ItemType.WOOD,
    name: '木材',
    description: '从树上获取的木材，可用于建造和制作工具',
    icon: '🪵',
    stackable: true,
    maxStack: 99,
  },
  [ItemType.STONE]: {
    id: 'stone',
    type: ItemType.STONE,
    name: '石头',
    description: '坚硬的石头，可用于建造和制作工具',
    icon: '🪨',
    stackable: true,
    maxStack: 99,
  },
  [ItemType.FIBER]: {
    id: 'fiber',
    type: ItemType.FIBER,
    name: '纤维',
    description: '柔软的植物纤维，可用于制作绳索',
    icon: '🌿',
    stackable: true,
    maxStack: 99,
  },
  [ItemType.CLAY]: {
    id: 'clay',
    type: ItemType.CLAY,
    name: '黏土',
    description: '湿润的黏土，可用于制作容器',
    icon: '🧱',
    stackable: true,
    maxStack: 99,
  },
  
  // 食物类
  [ItemType.RAW_FISH]: {
    id: 'rawFish',
    type: ItemType.RAW_FISH,
    name: '生鱼',
    description: '刚捕获的生鱼，食用会恢复少量饥饿但可能导致生病',
    icon: '🐟',
    stackable: true,
    maxStack: 20,
    hunger: 10,
  },
  [ItemType.RAW_MEAT]: {
    id: 'rawMeat',
    type: ItemType.RAW_MEAT,
    name: '生肉',
    description: '刚获取的生肉，食用会恢复少量饥饿但可能导致生病',
    icon: '🥩',
    stackable: true,
    maxStack: 20,
    hunger: 15,
  },
  [ItemType.COOKED_FISH]: {
    id: 'cookedFish',
    type: ItemType.COOKED_FISH,
    name: '烤鱼',
    description: '美味的烤鱼，食用会恢复较多饥饿值',
    icon: '🍣',
    stackable: true,
    maxStack: 20,
    hunger: 30,
  },
  [ItemType.COOKED_MEAT]: {
    id: 'cookedMeat',
    type: ItemType.COOKED_MEAT,
    name: '烤肉',
    description: '香喷喷的烤肉，食用会恢复大量饥饿值',
    icon: '🍖',
    stackable: true,
    maxStack: 20,
    hunger: 40,
  },
  [ItemType.FRUIT]: {
    id: 'fruit',
    type: ItemType.FRUIT,
    name: '水果',
    description: '新鲜的热带水果，食用会恢复饥饿和少量口渴',
    icon: '🍌',
    stackable: true,
    maxStack: 20,
    hunger: 20,
    thirst: 10,
  },
  
  // 水源类
  [ItemType.FRESH_WATER]: {
    id: 'freshWater',
    type: ItemType.FRESH_WATER,
    name: '淡水',
    description: '干净的淡水，饮用会恢复口渴值',
    icon: '💧',
    stackable: true,
    maxStack: 10,
    thirst: 50,
  },
  [ItemType.DIRTY_WATER]: {
    id: 'dirtyWater',
    type: ItemType.DIRTY_WATER,
    name: '脏水',
    description: '不干净的水，饮用会恢复口渴但可能导致生病',
    icon: '🫗',
    stackable: true,
    maxStack: 10,
    thirst: 30,
    health: -10,
  },
  
  // 工具类
  [ItemType.STONE_AXE]: {
    id: 'stoneAxe',
    type: ItemType.STONE_AXE,
    name: '石斧',
    description: '用石头和木材制作的斧头，采集木材效率更高',
    icon: '🪓',
    stackable: false,
    maxStack: 1,
    toolPower: 2,
    durability: 50,
  },
  [ItemType.STONE_PICKAXE]: {
    id: 'stonePickaxe',
    type: ItemType.STONE_PICKAXE,
    name: '石镐',
    description: '用石头和木材制作的镐子，采集石头效率更高',
    icon: '⛏️',
    stackable: false,
    maxStack: 1,
    toolPower: 2,
    durability: 50,
  },
  [ItemType.FISHING_ROD]: {
    id: 'fishingRod',
    type: ItemType.FISHING_ROD,
    name: '钓鱼竿',
    description: '用于在水边钓鱼的工具',
    icon: '🎣',
    stackable: false,
    maxStack: 1,
    toolPower: 1,
    durability: 30,
  },
  
  // 建筑材料类
  [ItemType.PLANK]: {
    id: 'plank',
    type: ItemType.PLANK,
    name: '木板',
    description: '加工过的木板，用于建造更高级的建筑',
    icon: '🪵',
    stackable: true,
    maxStack: 99,
  },
  [ItemType.ROPE]: {
    id: 'rope',
    type: ItemType.ROPE,
    name: '绳索',
    description: '用纤维编织的绳索，用于建造和制作',
    icon: '🪢',
    stackable: true,
    maxStack: 99,
  },
  
  // 其他
  [ItemType.HERB]: {
    id: 'herb',
    type: ItemType.HERB,
    name: '草药',
    description: '具有治疗效果的草药，可用于恢复生命值',
    icon: '🌱',
    stackable: true,
    maxStack: 20,
    health: 20,
  },
};

// 根据物品类型获取物品
export function getItemByType(itemType: ItemType): Item | undefined {
  return ITEMS[itemType];
}
