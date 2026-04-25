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

// 地图偏移量
let mapOffsetX = 0;
let mapOffsetY = 0;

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
    
    // 绘制可点击区域
    const graphics = new Graphics();
    graphics.rect(0, 0, tileSize.value, tileSize.value);
    graphics.fill(0x000000, 0.01); // 透明背景，用于点击检测
    
    // 设置交互属性
    container.interactive = true;
    container.cursor = 'pointer';
    
    // 存储资源点ID，用于点击时识别
    (container as any).resourceId = resourcePoint.id;
    
    // 添加点击事件
    container.on('pointerdown', () => {
      handleResourceClick(resourcePoint.id);
    });
    
    // 添加悬停效果
    container.on('pointerover', () => {
      graphics.clear();
      graphics.rect(0, 0, tileSize.value, tileSize.value);
      graphics.fill(0x000000, 0.2); // 悬停时显示半透明背景
    });
    
    container.on('pointerout', () => {
      graphics.clear();
      graphics.rect(0, 0, tileSize.value, tileSize.value);
      graphics.fill(0x000000, 0.01); // 恢复透明背景
    });
    
    // 创建图标文本
    const icon = getResourceIcon(resourcePoint.type);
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

// 处理资源点击
function handleResourceClick(resourceId: string) {
  // 发出事件，通知父组件处理点击
  // 这里使用全局事件或直接调用store的方法
  const resourcePoint = resourcePoints.value.find(rp => rp.id === resourceId);
  if (resourcePoint) {
    // 计算玩家与资源点的距离
    const dx = Math.abs(playerStore.playerX - resourcePoint.x);
    const dy = Math.abs(playerStore.playerY - resourcePoint.y);
    
    // 如果距离在1以内，可以直接采集
    if (dx <= 1 && dy <= 1) {
      // 直接在组件内部处理，或者发出事件
      // 这里我们可以发出一个自定义事件
      const event = new CustomEvent('resource-click', {
        detail: { resourceId, resourcePoint }
      });
      window.dispatchEvent(event);
    } else {
      // 距离太远，提示玩家需要靠近
      console.log('距离太远，无法采集');
    }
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
  
  // 绘制玩家 - 注意：在PixiJS中，图形应该绘制在(0, 0)相对于精灵的位置
  // 然后通过设置精灵的x和y来定位
  const radius = tileSize.value / 3;
  
  // 绘制圆形背景（相对于精灵原点）
  playerSprite.circle(0, 0, radius);
  playerSprite.fill(0xFFD700);
  playerSprite.stroke({
    width: 2,
    color: 0xFFFFFF,
  });
  
  // 设置精灵位置到瓦片中心
  playerSprite.x = playerX.value * tileSize.value + tileSize.value / 2;
  playerSprite.y = playerY.value * tileSize.value + tileSize.value / 2;
  
  // 添加发光效果
  playerSprite.filters = [
    // 这里可以添加发光滤镜，但为了简化，暂时不添加
  ];
  
  // 设置交互属性，使玩家可点击
  playerSprite.interactive = true;
  playerSprite.cursor = 'pointer';
  
  mapContainerPixi.addChild(playerSprite);
}

// 更新玩家位置
function updatePlayerPosition() {
  if (!playerSprite) return;
  
  // 目标位置
  const targetX = playerX.value * tileSize.value + tileSize.value / 2;
  const targetY = playerY.value * tileSize.value + tileSize.value / 2;
  
  // 平滑移动（使用简单的线性插值）
  playerSprite.x += (targetX - playerSprite.x) * 0.2;
  playerSprite.y += (targetY - playerSprite.y) * 0.2;
}

// 游戏循环
function gameLoop() {
  // 更新玩家位置
  updatePlayerPosition();
  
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

// 注意：不再使用watch监听玩家位置变化
// 因为我们在游戏循环中使用updatePlayerPosition()来平滑移动玩家
// 这样可以避免每次位置变化都重新创建精灵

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
