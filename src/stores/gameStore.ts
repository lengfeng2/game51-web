import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { GameStatus } from '../types';
import { GAME_CONFIG } from '../config/gameConfig';

// 游戏状态store
export const useGameStore = defineStore('game', () => {
  // 游戏状态
  const gameStatus = ref<GameStatus>(GameStatus.START);
  const day = ref<number>(1);
  const gameTime = ref<number>(0); // 游戏时间（秒）
  const hour = ref<number>(8); // 游戏小时（0-24）
  
  // 计算属性
  const isPlaying = computed(() => gameStatus.value === GameStatus.PLAYING);
  const isPaused = computed(() => gameStatus.value === GameStatus.PAUSED);
  const isGameOver = computed(() => gameStatus.value === GameStatus.GAME_OVER);
  const isStart = computed(() => gameStatus.value === GameStatus.START);
  
  const isNight = computed(() => {
    return hour.value >= GAME_CONFIG.nightStartHour || hour.value < GAME_CONFIG.nightEndHour;
  });
  
  const timeOfDay = computed(() => {
    if (hour.value >= 6 && hour.value < 12) return '早晨';
    if (hour.value >= 12 && hour.value < 18) return '下午';
    if (hour.value >= 18 && hour.value < 22) return '傍晚';
    return '夜晚';
  });
  
  // 游戏循环相关
  let gameLoopInterval: number | null = null;
  
  // 开始游戏
  function startGame() {
    gameStatus.value = GameStatus.PLAYING;
    day.value = 1;
    gameTime.value = 0;
    hour.value = 8;
    startGameLoop();
  }
  
  // 暂停游戏
  function pauseGame() {
    if (gameStatus.value === GameStatus.PLAYING) {
      gameStatus.value = GameStatus.PAUSED;
      stopGameLoop();
    }
  }
  
  // 继续游戏
  function resumeGame() {
    if (gameStatus.value === GameStatus.PAUSED) {
      gameStatus.value = GameStatus.PLAYING;
      startGameLoop();
    }
  }
  
  // 游戏结束
  function gameOver() {
    gameStatus.value = GameStatus.GAME_OVER;
    stopGameLoop();
  }
  
  // 重新开始
  function restartGame() {
    gameStatus.value = GameStatus.START;
    day.value = 1;
    gameTime.value = 0;
    hour.value = 8;
    stopGameLoop();
  }
  
  // 开始游戏循环
  function startGameLoop() {
    if (gameLoopInterval) {
      clearInterval(gameLoopInterval);
    }
    
    gameLoopInterval = window.setInterval(() => {
      if (gameStatus.value === GameStatus.PLAYING) {
        updateGameTime();
      }
    }, 1000);
  }
  
  // 停止游戏循环
  function stopGameLoop() {
    if (gameLoopInterval) {
      clearInterval(gameLoopInterval);
      gameLoopInterval = null;
    }
  }
  
  // 更新游戏时间
  function updateGameTime() {
    gameTime.value++;
    
    // 计算小时（一天GAME_CONFIG.dayDuration秒，换算成24小时）
    const secondsPerHour = GAME_CONFIG.dayDuration / 24;
    hour.value = (8 + Math.floor(gameTime.value / secondsPerHour)) % 24;
    
    // 计算天数
    const newDay = Math.floor(gameTime.value / GAME_CONFIG.dayDuration) + 1;
    if (newDay > day.value) {
      day.value = newDay;
    }
  }
  
  return {
    // 状态
    gameStatus,
    day,
    gameTime,
    hour,
    
    // 计算属性
    isPlaying,
    isPaused,
    isGameOver,
    isStart,
    isNight,
    timeOfDay,
    
    // 方法
    startGame,
    pauseGame,
    resumeGame,
    gameOver,
    restartGame,
  };
});
