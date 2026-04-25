import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import { GameEvent, EventType, EventEffect, EffectType } from '../types';
import { getNightAttackEvent, getRandomWeatherEvent } from '../data/events';
import { useGameStore } from './gameStore';
import { usePlayerStore } from './playerStore';

// 事件store
export const useEventStore = defineStore('event', () => {
  const gameStore = useGameStore();
  const playerStore = usePlayerStore();
  
  // 当前活跃事件
  const activeEvents = ref<GameEvent[]>([]);
  
  // 事件历史
  const eventHistory = ref<GameEvent[]>([]);
  
  // 计算属性
  const hasActiveEvents = computed(() => activeEvents.value.length > 0);
  const hasNightEvent = computed(() => 
    activeEvents.value.some(e => e.type === EventType.NIGHT_ATTACK)
  );
  const hasWeatherEvent = computed(() => 
    activeEvents.value.some(e => 
      e.type === EventType.RAIN_STORM || 
      e.type === EventType.HEAT_WAVE || 
      e.type === EventType.COLD_WAVE
    )
  );
  
  // 事件计时器
  let eventInterval: number | null = null;
  let lastNightCheck: number = 0;
  
  // 监听夜晚变化
  watch(() => gameStore.isNight, (isNight) => {
    if (isNight) {
      // 进入夜晚，可能触发夜间袭击
      triggerNightEvent();
    } else {
      // 离开夜晚，清除夜间袭击事件
      clearNightEvents();
    }
  });
  
  // 监听游戏状态
  watch(() => gameStore.isPlaying, (isPlaying) => {
    if (isPlaying) {
      startEventLoop();
    } else {
      stopEventLoop();
    }
  });
  
  // 开始事件循环
  function startEventLoop() {
    if (eventInterval) {
      clearInterval(eventInterval);
    }
    
    eventInterval = window.setInterval(() => {
      updateEvents();
      checkRandomEvents();
    }, 1000);
  }
  
  // 停止事件循环
  function stopEventLoop() {
    if (eventInterval) {
      clearInterval(eventInterval);
      eventInterval = null;
    }
  }
  
  // 更新事件状态
  function updateEvents() {
    const now = Date.now();
    
    // 检查并移除过期的事件
    activeEvents.value = activeEvents.value.filter(event => {
      if (event.duration > 0 && now - event.startTime >= event.duration * 1000) {
        // 事件结束，添加到历史
        event.isActive = false;
        eventHistory.value.push(event);
        return false;
      }
      return true;
    });
  }
  
  // 检查随机事件
  function checkRandomEvents() {
    // 每隔一段时间检查一次随机天气事件
    const now = Date.now();
    if (now - lastNightCheck >= 60000) { // 每60秒检查一次
      lastNightCheck = now;
      
      // 尝试触发随机天气事件
      const weatherEvent = getRandomWeatherEvent();
      if (weatherEvent) {
        triggerEvent(weatherEvent);
      }
    }
  }
  
  // 触发夜间事件
  function triggerNightEvent() {
    // 50%的概率触发夜间袭击
    if (Math.random() < 0.5) {
      const nightEvent = getNightAttackEvent();
      nightEvent.startTime = Date.now();
      nightEvent.isActive = true;
      
      triggerEvent(nightEvent);
      
      // 立即应用伤害效果
      applyEventEffects(nightEvent);
    }
  }
  
  // 清除夜间事件
  function clearNightEvents() {
    activeEvents.value = activeEvents.value.filter(event => {
      if (event.type === EventType.NIGHT_ATTACK) {
        event.isActive = false;
        eventHistory.value.push(event);
        return false;
      }
      return true;
    });
  }
  
  // 触发事件
  function triggerEvent(event: GameEvent) {
    // 检查是否已有相同类型的活跃事件
    const existingEvent = activeEvents.value.find(e => e.type === event.type);
    if (existingEvent) {
      // 更新现有事件的持续时间
      existingEvent.startTime = event.startTime;
      return;
    }
    
    // 添加新事件
    activeEvents.value.push(event);
    
    // 应用事件效果
    applyEventEffects(event);
  }
  
  // 应用事件效果
  function applyEventEffects(event: GameEvent) {
    for (const effect of event.effects) {
      applyEffect(effect);
    }
  }
  
  // 应用单个效果
  function applyEffect(effect: EventEffect) {
    switch (effect.type) {
      case EffectType.DAMAGE:
        // 造成伤害
        playerStore.stats.health = Math.max(0, playerStore.stats.health - effect.value);
        break;
      case EffectType.HUNGER_DECAY:
        // 增加饥饿消耗（已在playerStore中处理）
        break;
      case EffectType.THIRST_DECAY:
        // 增加口渴消耗（已在playerStore中处理）
        break;
      case EffectType.RESOURCE_BOOST:
        // 资源加成（暂时不处理）
        break;
    }
  }
  
  // 获取当前事件的额外消耗倍率
  function getHungerDecayMultiplier(): number {
    let multiplier = 1;
    
    for (const event of activeEvents.value) {
      for (const effect of event.effects) {
        if (effect.type === EffectType.HUNGER_DECAY) {
          multiplier *= effect.value;
        }
      }
    }
    
    return multiplier;
  }
  
  // 获取口渴消耗倍率
  function getThirstDecayMultiplier(): number {
    let multiplier = 1;
    
    for (const event of activeEvents.value) {
      for (const effect of event.effects) {
        if (effect.type === EffectType.THIRST_DECAY) {
          multiplier *= effect.value;
        }
      }
    }
    
    return multiplier;
  }
  
  // 重置事件
  function resetEvents() {
    activeEvents.value = [];
    eventHistory.value = [];
    lastNightCheck = 0;
    stopEventLoop();
  }
  
  return {
    // 状态
    activeEvents,
    eventHistory,
    
    // 计算属性
    hasActiveEvents,
    hasNightEvent,
    hasWeatherEvent,
    
    // 方法
    triggerEvent,
    getHungerDecayMultiplier,
    getThirstDecayMultiplier,
    resetEvents,
  };
});
