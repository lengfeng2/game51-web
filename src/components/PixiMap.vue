<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { useMapStore } from '../stores/mapStore';
import { usePlayerStore } from '../stores/playerStore';
import { useGameStore } from '../stores/gameStore';
import { TileType, ResourceType } from '../types';

const mapStore = useMapStore();
const playerStore = usePlayerStore();
const gameStore = useGameStore();

// 容器引用
const mapContainer = ref<HTMLDivElement | null>(null);

// PixiJS应用实例
let app: Application | null = null;
let mapContainerPixi: Container | null = null;
let tileGraphics: Graphics[] = [];
let resourceSprites: Container[] = [];
let playerSprite: Graphics | null = null;

// 计算属性
const mapWidth = computed(() => mapStore.mapWidth);
const mapHeight = computed(() => mapStore.mapHeight);
const tileSize = computed(() => mapStore.tileSize);
const tiles = computed(() => mapStore.tiles);
const resourcePoints = computed(() => mapStore.resourcePoints);
const playerX = computed(() => playerStore.playerX);
const playerY = computed(() => playerStore.playerY);
const isNight = computed(() => gameStore.isNight);

// 瓦片颜色
const tileColors: Record<TileType, number> = {
  [TileType.SAND]: 0xF9E79F,
  [TileType.GRASS]: 0x2ECC71,
  [TileType.WATER]: 0x3498DB,
  [TileType.ROCK]: 0x95A5A6,
  [TileType.FOREST]: 0x1E8449,
};

// 初始化PixiJS应用
async function initPixi() {
  if (!mapContainer.value) return;
  
  // 创建PixiJS应用
  app = new Application();
  await app.init({
    width: mapContainer.value.clientWidth,
    height: mapContainer.value.clientHeight,
    background: '#1a1a2e',
    antialias: true,
  });
  
  // 将Canvas添加到DOM
  mapContainer.value.appendChild(app.canvas);
  
  // 创建地图容器
  mapContainerPixi = new Container();
  app.stage.addChild(mapContainerPixi);
  
  // 渲染地图
  renderMap();
  
  // 渲染玩家
  renderPlayer();
  
  // 开始游戏循环
  app.ticker.add(gameLoop);
}

// 渲染地图
function renderMap() {
  if (!app || !mapContainerPixi) return;
  
  // 清除现有瓦片
  tileGraphics.forEach(g => g.destroy());
  resourceSprites.forEach(s => s.destroy());
  tileGraphics = [];
  resourceSprites = [];
  
  // 计算地图偏移，使地图居中
  const totalWidth = mapWidth.value * tileSize.value;
  const totalHeight = mapHeight.value * tileSize.value;
  const offsetX = (app.screen.width - totalWidth) / 2;
  const offsetY = (app.screen.height - totalHeight) / 2;
  
  mapContainerPixi.x = offsetX;
  mapContainerPixi.y = offsetY;
  
  // 渲染瓦片
  for (let y = 0; y < mapHeight.value; y++) {
    for (let x = 0; x < mapWidth.value; x++) {
      const tile = tiles.value[y]?.[x];
      if (!tile) continue;
      
      const graphics = new Graphics();
      
      // 绘制瓦片背景
      const color = tileColors[tile.type] || 0x333333;
      graphics.rect(x * tileSize.value, y * tileSize.value, tileSize.value, tileSize.value);
      graphics.fill(color);
      
      // 绘制瓦片边框
      graphics.stroke({
        width: 1,
        color: 0x000000,
        alpha: 0.2,
      });
      
      // 添加到容器
      mapContainerPixi.addChild(graphics);
      tileGraphics.push(graphics);
    }
  }
  
  // 渲染资源点
  renderResourcePoints();
}

// 渲染资源点
function renderResourcePoints() {
  if (!app || !mapContainerPixi) return;
  
  // 清除现有资源点
  resourceSprites.forEach(s => s.destroy());
  resourceSprites = [];
  
  // 文本样式
  const textStyle = new TextStyle({
    fontFamily: 'Arial',
    fontSize: 20,
    fill: 0xffffff,
    align: 'center',
  });
  
  // 渲染资源点
  for (const resourcePoint of resourcePoints.value) {
    if (resourcePoint.health <= 0) continue;
    
    const container = new Container();
    container.x = resourcePoint.x * tileSize.value;
    container.y = resourcePoint.y * tileSize.value;
    
    // 根据资源类型绘制不同的图标
    const graphics = new Graphics();
    const icon = getResourceIcon(resourcePoint.type);
    
    // 创建文本
    const text = new Text({
      text: icon,
      style: textStyle,
    });
    
    // 居中文本
    text.x = tileSize.value / 2 - text.width / 2;
    text.y = tileSize.value / 2 - text.height / 2;
    
    container.addChild(graphics);
    container.addChild(text);
    
    mapContainerPixi.addChild(container);
    resourceSprites.push(container);
  }
}

// 获取资源图标
function getResourceIcon(resourceType: ResourceType): string {
  switch (resourceType) {
    case ResourceType.TREE:
      return '🌳';
    case ResourceType.ROCK:
      return '🪨';
    case ResourceType.WATER_SOURCE:
      return '💧';
    case ResourceType.FISHING_SPOT:
      return '🐟';
    case ResourceType.FRUIT_TREE:
      return '🍌';
    case ResourceType.HERB_PLANT:
      return '🌱';
    default:
      return '❓';
  }
}

// 渲染玩家
function renderPlayer() {
  if (!app || !mapContainerPixi) return;
  
  // 清除现有玩家精灵
  if (playerSprite) {
    playerSprite.destroy();
  }
  
  // 创建玩家精灵
  playerSprite = new Graphics();
  
  // 绘制玩家
  const px = playerX.value * tileSize.value + tileSize.value / 2;
  const py = playerY.value * tileSize.value + tileSize.value / 2;
  const radius = tileSize.value / 3;
  
  // 绘制圆形背景
  playerSprite.circle(px, py, radius);
  playerSprite.fill(0xFFD700);
  playerSprite.stroke({
    width: 2,
    color: 0xFFFFFF,
  });
  
  // 添加发光效果
  playerSprite.filters = [
    // 这里可以添加发光滤镜，但为了简化，暂时不添加
  ];
  
  mapContainerPixi.addChild(playerSprite);
}

// 游戏循环
function gameLoop() {
  // 更新玩家位置
  if (playerSprite && mapContainerPixi) {
    const px = playerX.value * tileSize.value + tileSize.value / 2;
    const py = playerY.value * tileSize.value + tileSize.value / 2;
    
    // 平滑移动玩家
    playerSprite.x = px - playerSprite.x;
    playerSprite.y = py - playerSprite.y;
    
    // 重新渲染玩家（简化处理）
    playerSprite.clear();
    const radius = tileSize.value / 3;
    playerSprite.circle(px, py, radius);
    playerSprite.fill(0xFFD700);
    playerSprite.stroke({
      width: 2,
      color: 0xFFFFFF,
    });
  }
  
  // 更新夜晚效果
  updateNightEffect();
}

// 更新夜晚效果
function updateNightEffect() {
  if (!app) return;
  
  // 如果是夜晚，调整背景颜色
  if (isNight.value) {
    app.renderer.background.color = 0x0a0a1a;
  } else {
    app.renderer.background.color = 0x1a1a2e;
  }
}

// 监听地图变化
watch(tiles, () => {
  renderMap();
}, { deep: true });

// 监听资源点变化
watch(resourcePoints, () => {
  renderResourcePoints();
}, { deep: true });

// 监听玩家位置变化
watch([playerX, playerY], () => {
  renderPlayer();
});

// 生命周期
onMounted(async () => {
  await initPixi();
});

onUnmounted(() => {
  if (app) {
    app.ticker.remove(gameLoop);
    app.destroy(true);
    app = null;
  }
});
</script>

<template>
  <div class="pixi-map" ref="mapContainer">
    <!-- PixiJS Canvas将被渲染在这里 -->
  </div>
</template>

<style scoped>
.pixi-map {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}
</style>
