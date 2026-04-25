<script setup lang="ts">
import { useGameStore } from '../stores/gameStore';

const gameStore = useGameStore();

// 重新开始游戏
function restartGame() {
  gameStore.restartGame();
}
</script>

<template>
  <div class="game-over-screen">
    <div class="game-over-content">
      <h2 class="game-over-title">游戏结束</h2>
      
      <div class="game-over-stats">
        <div class="stat-item">
          <span class="stat-label">生存天数</span>
          <span class="stat-value">{{ gameStore.day }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">游戏时间</span>
          <span class="stat-value">{{ Math.floor(gameStore.gameTime / 60) }}分钟</span>
        </div>
      </div>
      
      <div class="game-over-message">
        <p>很遗憾，你没能在这座荒岛上生存下来。</p>
        <p>但每一次失败都是一次学习的机会！</p>
        <p>再试一次，看看你能生存多久。</p>
      </div>
      
      <div class="game-over-buttons">
        <button class="btn restart-btn" @click="restartGame">
          重新开始
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-over-screen {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #2c3e50 0%, #1a252f 50%, #0f171e 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  position: relative;
}

.game-over-screen::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e74c3c' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  opacity: 0.5;
}

.game-over-content {
  max-width: 600px;
  padding: 50px;
  text-align: center;
  position: relative;
  z-index: 1;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 20px;
  border: 2px solid rgba(231, 76, 60, 0.3);
}

.game-over-title {
  font-size: 3.5rem;
  font-weight: bold;
  color: #E74C3C;
  margin-bottom: 30px;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.7);
  letter-spacing: 4px;
}

.game-over-stats {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-bottom: 30px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.stat-label {
  font-size: 1rem;
  color: #b8b8b8;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #FFD700;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.game-over-message {
  background-color: rgba(0, 0, 0, 0.3);
  padding: 25px;
  border-radius: 12px;
  margin-bottom: 30px;
}

.game-over-message p {
  color: #e0e0e0;
  font-size: 1.1rem;
  line-height: 1.6;
  margin: 10px 0;
}

.game-over-buttons {
  display: flex;
  justify-content: center;
}

.btn {
  padding: 18px 50px;
  font-size: 1.3rem;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.restart-btn {
  background: linear-gradient(135deg, #42b883 0%, #3aa876 100%);
  color: white;
  box-shadow: 0 6px 20px rgba(66, 184, 131, 0.4);
}

.restart-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(66, 184, 131, 0.5);
}

.restart-btn:active {
  transform: translateY(0);
}
</style>
