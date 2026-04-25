<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { useMapStore } from '../stores/mapStore';
import { useInventoryStore } from '../stores/inventoryStore';
import { useQuestStore } from '../stores/questStore';
import { useEventStore } from '../stores/eventStore';
import InventoryPanel from './InventoryPanel.vue';
import CraftingPanel from './CraftingPanel.vue';
import BuildingPanel from './BuildingPanel.vue';
import QuestPanel from './QuestPanel.vue';
import PixiMap from './PixiMap.vue';
import EventNotification from './EventNotification.vue';

const gameStore = useGameStore();
const playerStore = usePlayerStore();
const mapStore = useMapStore();
const inventoryStore = useInventoryStore();
const questStore = useQuestStore();

// 面板显示状态
const showInventory = ref(false);
const showCrafting = ref(false);
const showBuilding = ref(false);
const showQuest = ref(false);

// 计算属性
const healthPercent = computed(() => playerStore.healthPercent);
const hungerPercent = computed(() => playerStore.hungerPercent);
const thirstPercent = computed(() => playerStore.thirstPercent);
const energyPercent = computed(() => playerStore.energyPercent);

const day = computed(() => gameStore.day);
const hour = computed(() => gameStore.hour);
const timeOfDay = computed(() => gameStore.timeOfDay);
const isNight = computed(() => gameStore.isNight);

// 键盘事件处理
function handleKeyDown(event: KeyboardEvent) {
  console.log('Key pressed:', event.key); // 调试日志
  
  // ESC键在任何时候都可以暂停或继续游戏
  if (event.key === 'Escape') {
    if (gameStore.isPlaying) {
      gameStore.pauseGame();
    } else if (gameStore.isPaused) {
      gameStore.resumeGame();
    }
    return;
  }
  
  // 其他按键只在游戏进行中响应
  if (!gameStore.isPlaying) {
    console.log('Game not playing, ignoring key');
    return;
  }
  
  console.log('Processing key in game:', event.key);
  
  switch (event.key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      console.log('Moving up');
      playerStore.movePlayer(0, -1);
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      console.log('Moving down');
      playerStore.movePlayer(0, 1);
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      console.log('Moving left');
      playerStore.movePlayer(-1, 0);
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      console.log('Moving right');
      playerStore.movePlayer(1, 0);
      break;
    case ' ':
      // 采集资源
      console.log('Harvesting resource');
      harvestNearbyResource();
      break;
    case 'e':
    case 'E':
      toggleInventory();
      break;
    case 'c':
    case 'C':
      toggleCrafting();
      break;
    case 'b':
    case 'B':
      toggleBuilding();
      break;
    case 'q':
    case 'Q':
      toggleQuest();
      break;
  }
}

// 采集附近资源
function harvestNearbyResource() {
  const nearbyResources = mapStore.getNearbyResourcePoints(
    playerStore.playerX,
    playerStore.playerY,
    1
  );
  
  if (nearbyResources.length > 0) {
    const resourcePoint = nearbyResources[0];
    // 简单采集，消耗体力
    if (playerStore.stats.energy >= 5) {
      playerStore.consumeEnergy(5);
      
      // 简单采集，造成伤害
      const drops = mapStore.harvestResourcePoint(resourcePoint, 50);
      
      // 添加掉落物到背包
      for (const drop of drops) {
        inventoryStore.addItem(drop.itemType as any, drop.minCount);
      }
    }
  }
}

// 切换背包面板
function toggleInventory() {
  showInventory.value = !showInventory.value;
  showCrafting.value = false;
  showBuilding.value = false;
}

// 切换合成面板
function toggleCrafting() {
  showCrafting.value = !showCrafting.value;
  showInventory.value = false;
  showBuilding.value = false;
}

// 切换建造面板
function toggleBuilding() {
  showBuilding.value = !showBuilding.value;
  showInventory.value = false;
  showCrafting.value = false;
  showQuest.value = false;
}

// 切换任务面板
function toggleQuest() {
  showQuest.value = !showQuest.value;
  showInventory.value = false;
  showCrafting.value = false;
  showBuilding.value = false;
}

// 关闭所有面板
function closeAllPanels() {
  showInventory.value = false;
  showCrafting.value = false;
  showBuilding.value = false;
  showQuest.value = false;
}

// 处理资源点击事件
function handleResourceClickEvent(event: Event) {
  const customEvent = event as CustomEvent;
  const { resourceId, resourcePoint } = customEvent.detail;
  
  if (resourcePoint) {
    // 调用相同的采集逻辑
    if (playerStore.stats.energy >= 5) {
      playerStore.consumeEnergy(5);
      
      const drops = mapStore.harvestResourcePoint(resourcePoint, 50);
      
      for (const drop of drops) {
        inventoryStore.addItem(drop.itemType as any, drop.minCount);
      }
    }
  }
}

// 生命周期
onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('resource-click', handleResourceClickEvent);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('resource-click', handleResourceClickEvent);
});
</script>

<template>
  <div class="game-screen" :class="{ 'night-mode': isNight }">
    <!-- 地图区域 -->
    <div class="map-container">
      <div class="map-info">
        <p>地图尺寸: {{ mapStore.mapWidth }} x {{ mapStore.mapHeight }}</p>
        <p>玩家位置: ({{ playerStore.playerX }}, {{ playerStore.playerY }})</p>
      </div>
      
      <!-- PixiJS地图渲染 -->
      <PixiMap />
    </div>
    
    <!-- 顶部状态栏 -->
    <div class="top-bar">
      <!-- 玩家状态 -->
      <div class="player-stats">
        <div class="stat-bar">
          <span class="stat-label">❤️ 生命值</span>
          <div class="progress-bar">
            <div 
              class="progress-bar-fill health-fill" 
              :style="{ width: healthPercent + '%' }"
            ></div>
          </div>
          <span class="stat-value">{{ Math.round(playerStore.stats.health) }}/{{ playerStore.stats.maxHealth }}</span>
        </div>
        
        <div class="stat-bar">
          <span class="stat-label">🍖 饥饿值</span>
          <div class="progress-bar">
            <div 
              class="progress-bar-fill hunger-fill" 
              :style="{ width: hungerPercent + '%' }"
            ></div>
          </div>
          <span class="stat-value">{{ Math.round(playerStore.stats.hunger) }}/{{ playerStore.stats.maxHunger }}</span>
        </div>
        
        <div class="stat-bar">
          <span class="stat-label">💧 口渴值</span>
          <div class="progress-bar">
            <div 
              class="progress-bar-fill thirst-fill" 
              :style="{ width: thirstPercent + '%' }"
            ></div>
          </div>
          <span class="stat-value">{{ Math.round(playerStore.stats.thirst) }}/{{ playerStore.stats.maxThirst }}</span>
        </div>
        
        <div class="stat-bar">
          <span class="stat-label">⚡ 体力值</span>
          <div class="progress-bar">
            <div 
              class="progress-bar-fill energy-fill" 
              :style="{ width: energyPercent + '%' }"
            ></div>
          </div>
          <span class="stat-value">{{ Math.round(playerStore.stats.energy) }}/{{ playerStore.stats.maxEnergy }}</span>
        </div>
      </div>
      
      <!-- 时间和天数 -->
      <div class="time-info">
        <div class="day-info">
          <span class="day-label">第</span>
          <span class="day-number">{{ day }}</span>
          <span class="day-label">天</span>
        </div>
        <div class="time-info-detail">
          <span class="time-icon">{{ isNight ? '🌙' : '☀️' }}</span>
          <span class="time-text">{{ hour }}:00 - {{ timeOfDay }}</span>
        </div>
      </div>
    </div>
    
    <!-- 底部控制栏 -->
    <div class="bottom-bar">
      <button class="control-btn" @click="toggleInventory" :class="{ active: showInventory }">
        🎒 背包 (E)
      </button>
      <button class="control-btn" @click="toggleCrafting" :class="{ active: showCrafting }">
        🔧 合成 (C)
      </button>
      <button class="control-btn" @click="toggleBuilding" :class="{ active: showBuilding }">
        🏠 建造 (B)
      </button>
      <button class="control-btn" @click="toggleQuest" :class="{ active: showQuest }">
        📋 任务 (Q)
      </button>
      <button class="control-btn pause-btn" @click="gameStore.pauseGame">
        ⏸️ 暂停 (ESC)
      </button>
    </div>
    
    <!-- 背包面板 -->
    <InventoryPanel 
      v-if="showInventory" 
      @close="closeAllPanels"
    />
    
    <!-- 合成面板 -->
    <CraftingPanel 
      v-if="showCrafting" 
      @close="closeAllPanels"
    />
    
    <!-- 建造面板 -->
    <BuildingPanel 
      v-if="showBuilding" 
      @close="closeAllPanels"
    />
    
    <!-- 任务面板 -->
    <QuestPanel 
      v-if="showQuest" 
      @close="closeAllPanels"
    />
    
    <!-- 事件通知 -->
    <EventNotification />
  </div>
</template>

<script lang="ts">
import { ResourceType } from '../types';

// 获取资源图标
export function getResourceIcon(resourceType?: ResourceType): string {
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
</script>

<style scoped>
.game-screen {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #87CEEB 0%, #98D8C8 50%, #F7DC6F 100%);
  transition: all 0.5s ease;
}

.game-screen.night-mode {
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  filter: brightness(0.7);
}

/* 地图容器 */
.map-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;
  overflow: auto;
}

.map-info {
  margin-bottom: 10px;
  color: #ffffff;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

/* 简单地图显示 */
.simple-map {
  display: flex;
  flex-direction: column;
  border: 3px solid #2c3e50;
  border-radius: 8px;
  background-color: #34495e;
  padding: 5px;
}

.map-row {
  display: flex;
}

.map-tile {
  width: 40px;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 20px;
  margin: 1px;
  border-radius: 2px;
  position: relative;
  transition: all 0.2s ease;
}

.map-tile:hover {
  transform: scale(1.1);
  z-index: 10;
}

/* 瓦片类型样式 */
.map-tile.sand {
  background-color: #F9E79F;
}

.map-tile.grass {
  background-color: #2ECC71;
}

.map-tile.water {
  background-color: #3498DB;
}

.map-tile.rock {
  background-color: #95A5A6;
}

.map-tile.forest {
  background-color: #1E8449;
}

/* 玩家瓦片 */
.map-tile.player-tile {
  border: 2px solid #FFD700;
  box-shadow: 0 0 10px #FFD700;
}

.player-icon {
  font-size: 24px;
  animation: bounce 0.5s infinite alternate;
}

@keyframes bounce {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-3px);
  }
}

.resource-icon {
  font-size: 20px;
}

/* 顶部状态栏 */
.top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 15px;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.7) 0%, transparent 100%);
  z-index: 100;
}

/* 玩家状态 */
.player-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 250px;
}

.stat-label {
  width: 80px;
  font-size: 0.9rem;
  color: #ffffff;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.progress-bar {
  flex: 1;
  height: 16px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.progress-bar-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.health-fill {
  background: linear-gradient(90deg, #E74C3C 0%, #C0392B 100%);
}

.hunger-fill {
  background: linear-gradient(90deg, #F39C12 0%, #E67E22 100%);
}

.thirst-fill {
  background: linear-gradient(90deg, #3498DB 0%, #2980B9 100%);
}

.energy-fill {
  background: linear-gradient(90deg, #F1C40F 0%, #D4AC0D 100%);
}

.stat-value {
  width: 60px;
  font-size: 0.85rem;
  color: #ffffff;
  text-align: right;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

/* 时间信息 */
.time-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}

.day-info {
  font-size: 1.5rem;
  color: #ffffff;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.day-number {
  font-size: 2rem;
  font-weight: bold;
  color: #FFD700;
}

.time-info-detail {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.1rem;
  color: #ffffff;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.time-icon {
  font-size: 1.5rem;
}

/* 底部控制栏 */
.bottom-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 15px;
  padding: 15px;
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.7) 0%, transparent 100%);
  z-index: 100;
}

.control-btn {
  padding: 12px 24px;
  background-color: rgba(52, 73, 94, 0.9);
  color: #ffffff;
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.control-btn:hover {
  background-color: rgba(66, 184, 131, 0.9);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-2px);
}

.control-btn.active {
  background-color: rgba(66, 184, 131, 0.9);
  border-color: #FFD700;
}

.pause-btn {
  background-color: rgba(231, 76, 60, 0.9);
}

.pause-btn:hover {
  background-color: rgba(192, 57, 43, 0.9);
}
</style>
