import { GameEvent, EventType, EventEffect, EffectType } from '../types';

// 事件数据定义
export const EVENTS: GameEvent[] = [
  {
    id: 'night_attack',
    type: EventType.NIGHT_ATTACK,
    name: '夜间袭击',
    description: '夜晚降临，危险的生物开始出没。你可能会受到攻击！',
    startTime: 0,
    duration: 0,
    isActive: false,
    effects: [
      {
        type: EffectType.DAMAGE,
        value: 15,
      },
    ],
  },
  {
    id: 'rain_storm',
    type: EventType.RAIN_STORM,
    name: '暴风雨',
    description: '一场暴风雨正在袭来，饥饿和口渴消耗得更快了！',
    startTime: 0,
    duration: 60,
    isActive: false,
    effects: [
      {
        type: EffectType.HUNGER_DECAY,
        value: 2,
      },
      {
        type: EffectType.THIRST_DECAY,
        value: 2,
      },
    ],
  },
  {
    id: 'heat_wave',
    type: EventType.HEAT_WAVE,
    name: '热浪',
    description: '炎热的天气让你口渴得更快！',
    startTime: 0,
    duration: 90,
    isActive: false,
    effects: [
      {
        type: EffectType.THIRST_DECAY,
        value: 2.5,
      },
    ],
  },
  {
    id: 'cold_wave',
    type: EventType.COLD_WAVE,
    name: '寒流',
    description: '寒冷的天气让你饥饿得更快，没有庇护所可能会受伤！',
    startTime: 0,
    duration: 120,
    isActive: false,
    effects: [
      {
        type: EffectType.HUNGER_DECAY,
        value: 2,
      },
      {
        type: EffectType.DAMAGE,
        value: 5,
      },
    ],
  },
];

// 获取夜间袭击事件
export function getNightAttackEvent(): GameEvent {
  return {
    ...EVENTS.find(e => e.type === EventType.NIGHT_ATTACK)!,
  };
}

// 获取随机天气事件
export function getRandomWeatherEvent(): GameEvent | undefined {
  const weatherEvents = EVENTS.filter(e => 
    e.type === EventType.RAIN_STORM || 
    e.type === EventType.HEAT_WAVE || 
    e.type === EventType.COLD_WAVE
  );
  
  if (weatherEvents.length === 0) return undefined;
  
  // 30%的概率触发天气事件
  if (Math.random() > 0.3) return undefined;
  
  const randomEvent = weatherEvents[Math.floor(Math.random() * weatherEvents.length)];
  return {
    ...randomEvent,
    startTime: Date.now(),
    isActive: true,
  };
}
