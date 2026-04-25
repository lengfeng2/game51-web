import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { MapTile, TileType, ResourcePoint, ResourceType, ItemDrop, ItemType } from '../types';
import { GAME_CONFIG } from '../config/gameConfig';

// 地图store
export const useMapStore = defineStore('map', () => {
  // 地图数据
  const tiles = ref<MapTile[][]>([]);
  const resourcePoints = ref<ResourcePoint[]>([]);
  
  // 计算属性
  const mapWidth = computed(() => GAME_CONFIG.mapWidth);
  const mapHeight = computed(() => GAME_CONFIG.mapHeight);
  const tileSize = computed(() => GAME_CONFIG.tileSize);
  
  // 初始化地图
  function initMap() {
    // 创建空地图
    tiles.value = [];
    resourcePoints.value = [];
    
    // 生成地图瓦片
    for (let y = 0; y < mapHeight.value; y++) {
      const row: MapTile[] = [];
      for (let x = 0; x < mapWidth.value; x++) {
        // 简单的地图生成逻辑
        // 边缘是水，中间是随机地形
        let tileType: TileType;
        
        if (x === 0 || x === mapWidth.value - 1 || y === 0 || y === mapHeight.value - 1) {
          // 边缘是水
          tileType = TileType.WATER;
        } else if (x === 1 || x === mapWidth.value - 2 || y === 1 || y === mapHeight.value - 2) {
          // 水边是沙滩
          tileType = TileType.SAND;
        } else {
          // 中间随机生成地形
          const random = Math.random();
          if (random < 0.4) {
            tileType = TileType.GRASS;
          } else if (random < 0.7) {
            tileType = TileType.FOREST;
          } else if (random < 0.85) {
            tileType = TileType.ROCK;
          } else {
            tileType = TileType.SAND;
          }
        }
        
        const tile: MapTile = {
          x,
          y,
          type: tileType,
          isWalkable: tileType !== TileType.WATER,
        };
        
        row.push(tile);
      }
      tiles.value.push(row);
    }
    
    // 生成资源点
    generateResourcePoints();
  }
  
  // 生成资源点
  function generateResourcePoints() {
    resourcePoints.value = [];
    
    // 生成树木资源点
    for (let i = 0; i < 15; i++) {
      const x = Math.floor(Math.random() * (mapWidth.value - 4)) + 2;
      const y = Math.floor(Math.random() * (mapHeight.value - 4)) + 2;
      
      if (tiles.value[y]?.[x]?.type === TileType.FOREST || tiles.value[y]?.[x]?.type === TileType.GRASS) {
        const resourcePoint: ResourcePoint = {
          id: `tree_${i}`,
          type: ResourceType.TREE,
          x,
          y,
          health: 100,
          maxHealth: 100,
          drops: [
            {
              itemType: ItemType.WOOD,
              minCount: 2,
              maxCount: 5,
              chance: 1,
            },
            {
              itemType: ItemType.FIBER,
              minCount: 1,
              maxCount: 3,
              chance: 0.5,
            },
          ],
          respawnTime: 120,
        };
        
        resourcePoints.value.push(resourcePoint);
      }
    }
    
    // 生成岩石资源点
    for (let i = 0; i < 10; i++) {
      const x = Math.floor(Math.random() * (mapWidth.value - 4)) + 2;
      const y = Math.floor(Math.random() * (mapHeight.value - 4)) + 2;
      
      if (tiles.value[y]?.[x]?.type === TileType.ROCK || tiles.value[y]?.[x]?.type === TileType.GRASS) {
        const resourcePoint: ResourcePoint = {
          id: `rock_${i}`,
          type: ResourceType.ROCK,
          x,
          y,
          health: 150,
          maxHealth: 150,
          drops: [
            {
              itemType: ItemType.STONE,
              minCount: 2,
              maxCount: 4,
              chance: 1,
            },
            {
              itemType: ItemType.CLAY,
              minCount: 1,
              maxCount: 2,
              chance: 0.3,
            },
          ],
          respawnTime: 180,
        };
        
        resourcePoints.value.push(resourcePoint);
      }
    }
    
    // 生成淡水资源点
    for (let i = 0; i < 5; i++) {
      const x = Math.floor(Math.random() * (mapWidth.value - 4)) + 2;
      const y = Math.floor(Math.random() * (mapHeight.value - 4)) + 2;
      
      if (tiles.value[y]?.[x]?.type === TileType.GRASS) {
        const resourcePoint: ResourcePoint = {
          id: `water_${i}`,
          type: ResourceType.WATER_SOURCE,
          x,
          y,
          health: 100,
          maxHealth: 100,
          drops: [
            {
              itemType: ItemType.FRESH_WATER,
              minCount: 1,
              maxCount: 2,
              chance: 1,
            },
          ],
          respawnTime: 60,
        };
        
        resourcePoints.value.push(resourcePoint);
      }
    }
    
    // 生成钓鱼点
    for (let i = 0; i < 8; i++) {
      let x: number, y: number;
      
      // 随机选择边缘位置
      const side = Math.floor(Math.random() * 4);
      switch (side) {
        case 0: // 上边
          x = Math.floor(Math.random() * (mapWidth.value - 2)) + 1;
          y = 1;
          break;
        case 1: // 下边
          x = Math.floor(Math.random() * (mapWidth.value - 2)) + 1;
          y = mapHeight.value - 2;
          break;
        case 2: // 左边
          x = 1;
          y = Math.floor(Math.random() * (mapHeight.value - 2)) + 1;
          break;
        default: // 右边
          x = mapWidth.value - 2;
          y = Math.floor(Math.random() * (mapHeight.value - 2)) + 1;
      }
      
      const resourcePoint: ResourcePoint = {
        id: `fishing_${i}`,
        type: ResourceType.FISHING_SPOT,
        x,
        y,
        health: 100,
        maxHealth: 100,
        drops: [
          {
            itemType: ItemType.RAW_FISH,
            minCount: 1,
            maxCount: 2,
            chance: 0.7,
          },
        ],
        respawnTime: 30,
      };
      
      resourcePoints.value.push(resourcePoint);
    }
    
    // 生成果树
    for (let i = 0; i < 8; i++) {
      const x = Math.floor(Math.random() * (mapWidth.value - 4)) + 2;
      const y = Math.floor(Math.random() * (mapHeight.value - 4)) + 2;
      
      if (tiles.value[y]?.[x]?.type === TileType.FOREST || tiles.value[y]?.[x]?.type === TileType.GRASS) {
        const resourcePoint: ResourcePoint = {
          id: `fruit_${i}`,
          type: ResourceType.FRUIT_TREE,
          x,
          y,
          health: 80,
          maxHealth: 80,
          drops: [
            {
              itemType: ItemType.FRUIT,
              minCount: 2,
              maxCount: 4,
              chance: 1,
            },
          ],
          respawnTime: 150,
        };
        
        resourcePoints.value.push(resourcePoint);
      }
    }
    
    // 生成草药
    for (let i = 0; i < 10; i++) {
      const x = Math.floor(Math.random() * (mapWidth.value - 4)) + 2;
      const y = Math.floor(Math.random() * (mapHeight.value - 4)) + 2;
      
      if (tiles.value[y]?.[x]?.type === TileType.GRASS) {
        const resourcePoint: ResourcePoint = {
          id: `herb_${i}`,
          type: ResourceType.HERB_PLANT,
          x,
          y,
          health: 30,
          maxHealth: 30,
          drops: [
            {
              itemType: ItemType.HERB,
              minCount: 1,
              maxCount: 2,
              chance: 1,
            },
          ],
          respawnTime: 90,
        };
        
        resourcePoints.value.push(resourcePoint);
      }
    }
  }
  
  // 获取指定位置的瓦片
  function getTile(x: number, y: number): MapTile | undefined {
    return tiles.value[y]?.[x];
  }
  
  // 获取指定位置的资源点
  function getResourcePointAt(x: number, y: number): ResourcePoint | undefined {
    return resourcePoints.value.find(rp => rp.x === x && rp.y === y && rp.health > 0);
  }
  
  // 获取附近的资源点
  function getNearbyResourcePoints(x: number, y: number, range: number = 1): ResourcePoint[] {
    return resourcePoints.value.filter(rp => {
      const dx = Math.abs(rp.x - x);
      const dy = Math.abs(rp.y - y);
      return dx <= range && dy <= range && rp.health > 0;
    });
  }
  
  // 采集资源点
  function harvestResourcePoint(resourcePoint: ResourcePoint, damage: number): ItemDrop[] {
    resourcePoint.health -= damage;
    
    if (resourcePoint.health <= 0) {
      // 资源点被采集完，计算掉落
      resourcePoint.lastHarvested = Date.now();
      
      const drops: ItemDrop[] = [];
      for (const drop of resourcePoint.drops) {
        if (Math.random() < drop.chance) {
          const count = Math.floor(Math.random() * (drop.maxCount - drop.minCount + 1)) + drop.minCount;
          drops.push({
            ...drop,
            minCount: count,
            maxCount: count,
          });
        }
      }
      
      return drops;
    }
    
    return [];
  }
  
  // 更新资源点重生
  function updateResourceRespawn() {
    const now = Date.now();
    
    for (const resourcePoint of resourcePoints.value) {
      if (resourcePoint.health <= 0 && resourcePoint.lastHarvested) {
        const timeSinceHarvest = (now - resourcePoint.lastHarvested) / 1000;
        if (timeSinceHarvest >= resourcePoint.respawnTime) {
          // 资源点重生
          resourcePoint.health = resourcePoint.maxHealth;
          resourcePoint.lastHarvested = undefined;
        }
      }
    }
  }
  
  return {
    // 状态
    tiles,
    resourcePoints,
    
    // 计算属性
    mapWidth,
    mapHeight,
    tileSize,
    
    // 方法
    initMap,
    getTile,
    getResourcePointAt,
    getNearbyResourcePoints,
    harvestResourcePoint,
    updateResourceRespawn,
  };
});
