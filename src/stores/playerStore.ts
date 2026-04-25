import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import { PlayerStats, Item, ItemType } from '../types';
import { GAME_CONFIG } from '../config/gameConfig';
import { useGameStore } from './gameStore';

// 玩家状态store
export const usePlayerStore = defineStore('player', () => {
  const gameStore = useGameStore();
  
  // 玩家状态
  const stats = ref<PlayerStats>({
    ...GAME_CONFIG.initialStats,
  });
  
  // 玩家位置
  const playerX = ref<number>(10);
  const playerY = ref<number>(10);
  
  // 计算属性
  const healthPercent = computed(() => (stats.value.health / stats.value.maxHealth) * 100);
  const hungerPercent = computed(() => (stats.value.hunger / stats.value.maxHunger) * 100);
  const thirstPercent = computed(() => (stats.value.thirst / stats.value.maxThirst) * 100);
  const energyPercent = computed(() => (stats.value.energy / stats.value.maxEnergy) * 100);
  
  const isLowHealth = computed(() => stats.value.health <= 20);
  const isLowHunger = computed(() => stats.value.hunger <= 20);
  const isLowThirst = computed(() => stats.value.thirst <= 20);
  const isLowEnergy = computed(() => stats.value.energy <= 20);
  
  // 监听游戏状态，开始游戏循环
  let statsInterval: number | null = null;
  
  watch(() => gameStore.isPlaying, (isPlaying) => {
    if (isPlaying) {
      startStatsLoop();
    } else {
      stopStatsLoop();
    }
  });
  
  // 开始状态循环
  function startStatsLoop() {
    if (statsInterval) {
      clearInterval(statsInterval);
    }
    
    statsInterval = window.setInterval(() => {
      updateStats();
    }, 1000);
  }
  
  // 停止状态循环
  function stopStatsLoop() {
    if (statsInterval) {
      clearInterval(statsInterval);
      statsInterval = null;
    }
  }
  
  // 更新状态
  function updateStats() {
    // 饥饿值衰减
    stats.value.hunger = Math.max(0, stats.value.hunger - GAME_CONFIG.hungerDecayRate);
    
    // 口渴值衰减（夜间衰减更快）
    const thirstDecay = gameStore.isNight ? GAME_CONFIG.thirstDecayRate * 1.5 : GAME_CONFIG.thirstDecayRate;
    stats.value.thirst = Math.max(0, stats.value.thirst - thirstDecay);
    
    // 体力恢复（休息时恢复更快）
    // 这里暂时不处理休息逻辑，后续可以添加
    
    // 检查饥饿和口渴是否为0，如果是则扣血
    if (stats.value.hunger <= 0) {
      stats.value.health = Math.max(0, stats.value.health - 1);
    }
    
    if (stats.value.thirst <= 0) {
      stats.value.health = Math.max(0, stats.value.health - 1.5);
    }
    
    // 检查是否死亡
    if (stats.value.health <= 0) {
      gameStore.gameOver();
    }
  }
  
  // 消耗体力
  function consumeEnergy(amount: number) {
    stats.value.energy = Math.max(0, stats.value.energy - amount);
  }
  
  // 恢复体力
  function recoverEnergy(amount: number) {
    stats.value.energy = Math.min(stats.value.maxEnergy, stats.value.energy + amount);
  }
  
  // 吃食物
  function eatFood(item: Item) {
    if (item.hunger) {
      stats.value.hunger = Math.min(stats.value.maxHunger, stats.value.hunger + item.hunger);
    }
    
    if (item.thirst) {
      stats.value.thirst = Math.min(stats.value.maxThirst, stats.value.thirst + item.thirst);
    }
    
    if (item.health) {
      if (item.health > 0) {
        stats.value.health = Math.min(stats.value.maxHealth, stats.value.health + item.health);
      } else {
        stats.value.health = Math.max(0, stats.value.health + item.health);
      }
    }
  }
  
  // 喝水
  function drinkWater(item: Item) {
    if (item.thirst) {
      stats.value.thirst = Math.min(stats.value.maxThirst, stats.value.thirst + item.thirst);
    }
    
    if (item.health) {
      if (item.health > 0) {
        stats.value.health = Math.min(stats.value.maxHealth, stats.value.health + item.health);
      } else {
        stats.value.health = Math.max(0, stats.value.health + item.health);
      }
    }
  }
  
  // 移动玩家
  function movePlayer(dx: number, dy: number) {
    // 这里暂时简单地更新位置，后续需要添加碰撞检测
    playerX.value = Math.max(0, Math.min(19, playerX.value + dx));
    playerY.value = Math.max(0, Math.min(19, playerY.value + dy));
    
    // 移动消耗体力
    consumeEnergy(0.5);
  }
  
  // 重置玩家状态
  function resetPlayer() {
    stats.value = {
      ...GAME_CONFIG.initialStats,
    };
    playerX.value = 10;
    playerY.value = 10;
    stopStatsLoop();
  }
  
  return {
    // 状态
    stats,
    playerX,
    playerY,
    
    // 计算属性
    healthPercent,
    hungerPercent,
    thirstPercent,
    energyPercent,
    isLowHealth,
    isLowHunger,
    isLowThirst,
    isLowEnergy,
    
    // 方法
    consumeEnergy,
    recoverEnergy,
    eatFood,
    drinkWater,
    movePlayer,
    resetPlayer,
  };
});
