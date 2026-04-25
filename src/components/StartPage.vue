<script setup lang="ts">
import { useGameStore } from '../stores/gameStore';
import { useMapStore } from '../stores/mapStore';
import { usePlayerStore } from '../stores/playerStore';
import { useInventoryStore } from '../stores/inventoryStore';

const gameStore = useGameStore();
const mapStore = useMapStore();
const playerStore = usePlayerStore();
const inventoryStore = useInventoryStore();

// 开始游戏
function startGame() {
  // 初始化地图
  mapStore.initMap();
  
  // 重置玩家状态
  playerStore.resetPlayer();
  
  // 清空背包
  inventoryStore.clearInventory();
  
  // 给玩家一些初始物品
  inventoryStore.addItem('wood' as any, 5);
  inventoryStore.addItem('stone' as any, 3);
  inventoryStore.addItem('fruit' as any, 5);
  inventoryStore.addItem('freshWater' as any, 3);
  
  // 开始游戏
  gameStore.startGame();
}
</script>

<template>
  <div class="start-page">
    <div class="start-page-content">
      <h1 class="game-title">荒岛生存建造</h1>
      <p class="game-subtitle">Island Survival & Build</p>
      
      <div class="game-description">
        <p>你是一名海难幸存者，漂流到了一座神秘的荒岛上。</p>
        <p>在这里，你需要采集资源、建造营地、制作工具，</p>
        <p>并且要小心夜晚的危险，努力生存下去！</p>
      </div>
      
      <div class="game-features">
        <h3>游戏特色</h3>
        <ul>
          <li>🏝️ 探索神秘荒岛，发现各种资源</li>
          <li>🪓 采集木材、石头、食物和水源</li>
          <li>🎒 管理背包，合理安排物品</li>
          <li>🔧 制作工具和武器，提高生存效率</li>
          <li>🏠 建造营地，升级建筑</li>
          <li>🌙 小心夜晚的危险</li>
          <li>📋 完成任务，获得奖励</li>
          <li>⏰ 记录生存天数，挑战极限</li>
        </ul>
      </div>
      
      <button class="btn start-btn" @click="startGame">
        开始游戏
      </button>
      
      <div class="controls-info">
        <h3>操作说明</h3>
        <p>方向键 / WASD：移动角色</p>
        <p>空格键：采集资源 / 互动</p>
        <p>E键：打开背包</p>
        <p>C键：打开合成界面</p>
        <p>B键：打开建造界面</p>
        <p>ESC键：暂停游戏</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.start-page {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #1a472a 0%, #2d5a3d 50%, #1a472a 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  position: relative;
}

.start-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  opacity: 0.5;
}

.start-page-content {
  max-width: 800px;
  padding: 40px;
  text-align: center;
  position: relative;
  z-index: 1;
}

.game-title {
  font-size: 4rem;
  font-weight: bold;
  color: #42b883;
  margin-bottom: 10px;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
  letter-spacing: 4px;
}

.game-subtitle {
  font-size: 1.5rem;
  color: #b8d4c4;
  margin-bottom: 40px;
  font-style: italic;
}

.game-description {
  background-color: rgba(0, 0, 0, 0.3);
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 30px;
  font-size: 1.1rem;
  line-height: 1.8;
  color: #e0e0e0;
}

.game-features {
  background-color: rgba(0, 0, 0, 0.3);
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 30px;
  text-align: left;
}

.game-features h3 {
  color: #42b883;
  margin-bottom: 15px;
  font-size: 1.3rem;
}

.game-features ul {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.game-features li {
  color: #e0e0e0;
  font-size: 1rem;
  padding: 5px 0;
}

.start-btn {
  font-size: 1.5rem;
  padding: 15px 50px;
  background: linear-gradient(135deg, #42b883 0%, #3aa876 100%);
  border: none;
  border-radius: 50px;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 6px 20px rgba(66, 184, 131, 0.4);
  margin-bottom: 40px;
}

.start-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(66, 184, 131, 0.5);
}

.start-btn:active {
  transform: translateY(0);
}

.controls-info {
  background-color: rgba(0, 0, 0, 0.3);
  padding: 20px;
  border-radius: 12px;
  text-align: left;
}

.controls-info h3 {
  color: #42b883;
  margin-bottom: 15px;
  font-size: 1.3rem;
}

.controls-info p {
  color: #e0e0e0;
  font-size: 0.95rem;
  margin: 5px 0;
  padding-left: 15px;
  border-left: 3px solid #42b883;
}
</style>
