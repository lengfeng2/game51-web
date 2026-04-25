<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useEventStore } from '../stores/eventStore';
import { GameEvent, EventType } from '../types';

const eventStore = useEventStore();

// 显示的通知
const notifications = ref<{ id: number; event: GameEvent; type: 'start' | 'end' }[]>([]);

// 通知ID计数器
let notificationId = 0;

// 监听活跃事件变化
watch(() => eventStore.activeEvents, (newEvents, oldEvents) => {
  // 检查新增的事件
  for (const event of newEvents) {
    const existed = oldEvents?.some(e => e.id === event.id);
    if (!existed) {
      addNotification(event, 'start');
    }
  }
  
  // 检查结束的事件（这里简化处理，实际应该监听事件历史）
}, { deep: true });

// 添加通知
function addNotification(event: GameEvent, type: 'start' | 'end') {
  const id = ++notificationId;
  notifications.value.push({ id, event, type });
  
  // 3秒后移除通知
  setTimeout(() => {
    removeNotification(id);
  }, 3000);
}

// 移除通知
function removeNotification(id: number) {
  const index = notifications.value.findIndex(n => n.id === id);
  if (index !== -1) {
    notifications.value.splice(index, 1);
  }
}

// 获取事件图标
function getEventIcon(type: EventType): string {
  switch (type) {
    case EventType.NIGHT_ATTACK:
      return '🌙';
    case EventType.RAIN_STORM:
      return '🌧️';
    case EventType.HEAT_WAVE:
      return '☀️';
    case EventType.COLD_WAVE:
      return '❄️';
    default:
      return '⚠️';
  }
}

// 获取事件标题
function getEventTitle(event: GameEvent, type: 'start' | 'end'): string {
  if (type === 'start') {
    return `⚠️ ${event.name} 开始了！`;
  } else {
    return `✓ ${event.name} 已结束`;
  }
}

// 获取事件颜色类
function getEventClass(event: GameEvent, type: 'start' | 'end'): string {
  if (type === 'end') {
    return 'notification-end';
  }
  
  switch (event.type) {
    case EventType.NIGHT_ATTACK:
      return 'notification-danger';
    case EventType.RAIN_STORM:
      return 'notification-rain';
    case EventType.HEAT_WAVE:
      return 'notification-heat';
    case EventType.COLD_WAVE:
      return 'notification-cold';
    default:
      return 'notification-default';
  }
}
</script>

<template>
  <div class="notification-container">
    <TransitionGroup name="notification">
      <div 
        v-for="notification in notifications" 
        :key="notification.id"
        class="notification"
        :class="getEventClass(notification.event, notification.type)"
      >
        <div class="notification-content">
          <span class="notification-icon">
            {{ getEventIcon(notification.event.type) }}
          </span>
          <div class="notification-text">
            <h4 class="notification-title">
              {{ getEventTitle(notification.event, notification.type) }}
            </h4>
            <p class="notification-description" v-if="notification.type === 'start'">
              {{ notification.event.description }}
            </p>
          </div>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.notification-container {
  position: fixed;
  top: 80px;
  right: 20px;
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 350px;
}

.notification {
  background-color: rgba(52, 73, 94, 0.95);
  border-radius: 12px;
  padding: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.5);
  border-left: 4px solid #42b883;
  animation: slideIn 0.3s ease;
}

.notification-danger {
  border-left-color: #E74C3C;
  background-color: rgba(192, 57, 43, 0.9);
}

.notification-rain {
  border-left-color: #3498DB;
  background-color: rgba(41, 128, 185, 0.9);
}

.notification-heat {
  border-left-color: #F39C12;
  background-color: rgba(230, 126, 34, 0.9);
}

.notification-cold {
  border-left-color: #9B59B6;
  background-color: rgba(155, 89, 182, 0.9);
}

.notification-end {
  border-left-color: #42b883;
  background-color: rgba(66, 184, 131, 0.9);
  opacity: 0.8;
}

.notification-content {
  display: flex;
  gap: 12px;
}

.notification-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.notification-text {
  flex: 1;
  min-width: 0;
}

.notification-title {
  font-size: 1rem;
  color: #ffffff;
  margin: 0 0 5px 0;
  font-weight: bold;
}

.notification-description {
  font-size: 0.9rem;
  color: #e0e0e0;
  margin: 0;
  line-height: 1.4;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.notification-enter-active,
.notification-leave-active {
  transition: all 0.3s ease;
}

.notification-enter-from,
.notification-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
