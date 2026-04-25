<script setup lang="ts">
import { useGameStore } from '../stores/gameStore';

const gameStore = useGameStore();

// 继续游戏
function resumeGame() {
  gameStore.resumeGame();
}

// 返回主菜单
function returnToMainMenu() {
  gameStore.restartGame();
}
</script>

<template>
  <div class="pause-screen">
    <div class="pause-content">
      <h2 class="pause-title">游戏暂停</h2>
      
      <div class="pause-buttons">
        <button class="btn resume-btn" @click="resumeGame">
          继续游戏
        </button>
        <button class="btn menu-btn" @click="returnToMainMenu">
          返回主菜单
        </button>
      </div>
      
      <div class="pause-info">
        <p>游戏已暂停，按 ESC 键可以继续游戏</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pause-screen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.pause-content {
  background-color: rgba(52, 73, 94, 0.95);
  border-radius: 16px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(255, 255, 255, 0.1);
}

.pause-title {
  font-size: 2.5rem;
  color: #FFD700;
  margin-bottom: 30px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.pause-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 30px;
}

.btn {
  padding: 15px 40px;
  font-size: 1.2rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.resume-btn {
  background: linear-gradient(135deg, #42b883 0%, #3aa876 100%);
  color: white;
}

.resume-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(66, 184, 131, 0.4);
}

.menu-btn {
  background: linear-gradient(135deg, #E74C3C 0%, #C0392B 100%);
  color: white;
}

.menu-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(231, 76, 60, 0.4);
}

.pause-info {
  color: #b8b8b8;
  font-size: 0.95rem;
}
</style>
