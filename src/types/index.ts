// 游戏状态枚举
export enum GameStatus {
  START = 'start',
  PLAYING = 'playing',
  PAUSED = 'paused',
  GAME_OVER = 'gameOver',
}

// 物品类型枚举
export enum ItemType {
  // 资源类
  WOOD = 'wood',
  STONE = 'stone',
  FIBER = 'fiber',
  CLAY = 'clay',
  // 食物类
  RAW_FISH = 'rawFish',
  RAW_MEAT = 'rawMeat',
  COOKED_FISH = 'cookedFish',
  COOKED_MEAT = 'cookedMeat',
  FRUIT = 'fruit',
  // 水源类
  FRESH_WATER = 'freshWater',
  DIRTY_WATER = 'dirtyWater',
  // 工具类
  STONE_AXE = 'stoneAxe',
  STONE_PICKAXE = 'stonePickaxe',
  FISHING_ROD = 'fishingRod',
  // 建筑材料类
  PLANK = 'plank',
  ROPE = 'rope',
  // 其他
  HERB = 'herb',
}

// 物品接口
export interface Item {
  id: string;
  type: ItemType;
  name: string;
  description: string;
  icon: string;
  stackable: boolean;
  maxStack: number;
  // 物品属性
  hunger?: number;
  thirst?: number;
  health?: number;
  toolPower?: number;
  durability?: number;
}

// 背包物品接口
export interface InventoryItem {
  item: Item;
  count: number;
  durability?: number;
}

// 资源点类型枚举
export enum ResourceType {
  TREE = 'tree',
  ROCK = 'rock',
  WATER_SOURCE = 'waterSource',
  FISHING_SPOT = 'fishingSpot',
  FRUIT_TREE = 'fruitTree',
  HERB_PLANT = 'herbPlant',
}

// 资源点接口
export interface ResourcePoint {
  id: string;
  type: ResourceType;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  drops: ItemDrop[];
  respawnTime: number;
  lastHarvested?: number;
}

// 物品掉落接口
export interface ItemDrop {
  itemType: ItemType;
  minCount: number;
  maxCount: number;
  chance: number;
}

// 玩家状态接口
export interface PlayerStats {
  health: number;
  maxHealth: number;
  hunger: number;
  maxHunger: number;
  thirst: number;
  maxThirst: number;
  energy: number;
  maxEnergy: number;
}

// 配方接口
export interface Recipe {
  id: string;
  name: string;
  description: string;
  result: {
    itemType: ItemType;
    count: number;
  };
  ingredients: {
    itemType: ItemType;
    count: number;
  }[];
  category: RecipeCategory;
  unlocked: boolean;
}

// 配方分类枚举
export enum RecipeCategory {
  TOOLS = 'tools',
  FOOD = 'food',
  BUILDING = 'building',
  MISCELLANEOUS = 'miscellaneous',
}

// 建筑类型枚举
export enum BuildingType {
  CAMPFIRE = 'campfire',
  SHELTER = 'shelter',
  STORAGE = 'storage',
  WORKBENCH = 'workbench',
  WATER_COLLECTOR = 'waterCollector',
}

// 建筑接口
export interface Building {
  id: string;
  type: BuildingType;
  name: string;
  description: string;
  x: number;
  y: number;
  level: number;
  maxLevel: number;
  isActive: boolean;
}

// 建筑配方接口
export interface BuildingRecipe {
  id: string;
  type: BuildingType;
  name: string;
  description: string;
  materials: {
    itemType: ItemType;
    count: number;
  }[];
  effects: string[];
  unlocked: boolean;
}

// 任务接口
export interface Quest {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  target: QuestTarget;
  progress: number;
  maxProgress: number;
  rewards: ItemReward[];
  isCompleted: boolean;
  isActive: boolean;
}

// 任务类型枚举
export enum QuestType {
  GATHER = 'gather',
  CRAFT = 'craft',
  BUILD = 'build',
  SURVIVE = 'survive',
}

// 任务目标接口
export interface QuestTarget {
  itemType?: ItemType;
  buildingType?: BuildingType;
  days?: number;
}

// 物品奖励接口
export interface ItemReward {
  itemType: ItemType;
  count: number;
}

// 游戏事件接口
export interface GameEvent {
  id: string;
  type: EventType;
  name: string;
  description: string;
  startTime: number;
  duration: number;
  isActive: boolean;
  effects: EventEffect[];
}

// 事件类型枚举
export enum EventType {
  NIGHT_ATTACK = 'nightAttack',
  RAIN_STORM = 'rainStorm',
  HEAT_WAVE = 'heatWave',
  COLD_WAVE = 'coldWave',
}

// 事件效果接口
export interface EventEffect {
  type: EffectType;
  value: number;
  target?: string;
}

// 效果类型枚举
export enum EffectType {
  DAMAGE = 'damage',
  HUNGER_DECAY = 'hungerDecay',
  THIRST_DECAY = 'thirstDecay',
  RESOURCE_BOOST = 'resourceBoost',
}

// 地图瓦片接口
export interface MapTile {
  x: number;
  y: number;
  type: TileType;
  isWalkable: boolean;
  resourcePoint?: ResourcePoint;
  building?: Building;
}

// 瓦片类型枚举
export enum TileType {
  SAND = 'sand',
  GRASS = 'grass',
  WATER = 'water',
  ROCK = 'rock',
  FOREST = 'forest',
}

// 游戏配置接口
export interface GameConfig {
  mapWidth: number;
  mapHeight: number;
  tileSize: number;
  dayDuration: number;
  nightStartHour: number;
  nightEndHour: number;
  initialStats: PlayerStats;
  hungerDecayRate: number;
  thirstDecayRate: number;
  energyRecoveryRate: number;
}
