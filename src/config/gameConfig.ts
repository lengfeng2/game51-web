import { GameConfig } from '../types';

// 游戏配置
export const GAME_CONFIG: GameConfig = {
  // 地图配置
  mapWidth: 20,
  mapHeight: 20,
  tileSize: 64,
  
  // 时间配置（秒）
  dayDuration: 300, // 一天持续300秒（5分钟）
  nightStartHour: 18, // 晚上6点开始
  nightEndHour: 6, // 早上6点结束
  
  // 初始玩家状态
  initialStats: {
    health: 100,
    maxHealth: 100,
    hunger: 100,
    maxHunger: 100,
    thirst: 100,
    maxThirst: 100,
    energy: 100,
    maxEnergy: 100,
  },
  
  // 状态衰减率（每秒）
  hungerDecayRate: 0.1, // 每秒减少0.1点饥饿值
  thirstDecayRate: 0.15, // 每秒减少0.15点口渴值
  energyRecoveryRate: 0.5, // 休息时每秒恢复0.5点体力
};
