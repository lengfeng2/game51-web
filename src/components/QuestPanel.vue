<script setup lang="ts">
import { computed, ref } from 'vue';
import { useQuestStore } from '../stores/questStore';
import { Quest, ItemType } from '../types';
import { getItemByType } from '../data/items';

const questStore = useQuestStore();

// 面板显示状态
const showQuestPanel = ref(false);

// 计算属性
const activeQuests = computed(() => questStore.activeQuests);
const completedQuests = computed(() => questStore.completedQuests);

// 选中的任务
const selectedQuest = ref<Quest | null>(null);

// 获取物品名称
function getItemName(itemType: ItemType): string {
  const item = getItemByType(itemType);
  return item ? item.name : '未知物品';
}

// 获取物品图标
function getItemIcon(itemType: ItemType): string {
  const item = getItemByType(itemType);
  return item ? item.icon : '❓';
}

// 获取任务目标描述
function getQuestTargetDescription(quest: Quest): string {
  switch (quest.type) {
    case 'gather':
      if (quest.target.itemType) {
        return `采集 ${getItemName(quest.target.itemType)}`;
      }
      return '采集资源';
    case 'craft':
      if (quest.target.itemType) {
        return `制作 ${getItemName(quest.target.itemType)}`;
      }
      return '制作物品';
    case 'build':
      if (quest.target.buildingType) {
        return `建造 ${quest.target.buildingType}`;
      }
      return '建造建筑';
    case 'survive':
      if (quest.target.days) {
        return `生存 ${quest.target.days} 天`;
      }
      return '生存下去';
    default:
      return '完成任务';
  }
}

// 选择任务
function selectQuest(quest: Quest) {
  selectedQuest.value = quest;
}

// 切换任务面板
function toggleQuestPanel() {
  showQuestPanel.value = !showQuestPanel.value;
}

// 发出关闭事件
const emit = defineEmits<{
  (e: 'close'): void;
}>();

function closePanel() {
  emit('close');
}
</script>

<template>
  <div class="quest-panel">
    <div class="panel-header">
      <h2 class="panel-title">📋 任务</h2>
      <button class="close-btn" @click="closePanel">✕</button>
    </div>
    
    <div class="quest-content">
      <!-- 任务列表 -->
      <div class="quest-list">
        <div class="list-header">
          <h3 class="section-title">进行中 ({{ activeQuests.length }})</h3>
        </div>
        
        <div 
          v-for="quest in activeQuests" 
          :key="quest.id"
          class="quest-item"
          :class="{ selected: selectedQuest?.id === quest.id }"
          @click="selectQuest(quest)"
        >
          <div class="quest-header">
            <h4 class="quest-title">{{ quest.title }}</h4>
            <span class="quest-progress">
              {{ quest.progress }}/{{ quest.maxProgress }}
            </span>
          </div>
          
          <div class="quest-progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: (quest.progress / quest.maxProgress * 100) + '%' }"
            ></div>
          </div>
        </div>
        
        <div v-if="activeQuests.length === 0" class="no-quests">
          <p>暂无进行中的任务</p>
        </div>
        
        <!-- 已完成任务 -->
        <div v-if="completedQuests.length > 0" class="completed-section">
          <div class="list-header">
            <h3 class="section-title">已完成 ({{ completedQuests.length }})</h3>
          </div>
          
          <div 
            v-for="quest in completedQuests" 
            :key="quest.id"
            class="quest-item completed"
          >
            <div class="quest-header">
              <h4 class="quest-title">{{ quest.title }}</h4>
              <span class="quest-completed">✓ 已完成</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 任务详情 -->
      <div class="quest-details">
        <template v-if="selectedQuest">
          <div class="detail-header">
            <h3 class="detail-title">{{ selectedQuest.title }}</h3>
            <span class="detail-type">{{ getQuestTypeLabel(selectedQuest.type) }}</span>
          </div>
          
          <p class="detail-description">{{ selectedQuest.description }}</p>
          
          <div class="detail-target">
            <h4 class="sub-title">目标</h4>
            <p class="target-text">{{ getQuestTargetDescription(selectedQuest) }}</p>
            <div class="target-progress">
              <span>进度: {{ selectedQuest.progress }}/{{ selectedQuest.maxProgress }}</span>
              <div class="progress-bar">
                <div 
                  class="progress-fill" 
                  :style="{ width: (selectedQuest.progress / selectedQuest.maxProgress * 100) + '%' }"
                ></div>
              </div>
            </div>
          </div>
          
          <div class="detail-rewards">
            <h4 class="sub-title">奖励</h4>
            <div class="rewards-list">
              <div 
                v-for="(reward, index) in selectedQuest.rewards" 
                :key="index"
                class="reward-item"
              >
                <span class="reward-icon">{{ getItemIcon(reward.itemType) }}</span>
                <span class="reward-name">{{ getItemName(reward.itemType) }}</span>
                <span class="reward-count">x{{ reward.count }}</span>
              </div>
            </div>
          </div>
        </template>
        
        <template v-else>
          <div class="no-selection">
            <p>选择一个任务查看详情</p>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { QuestType } from '../types';

// 获取任务类型标签
export function getQuestTypeLabel(type: QuestType): string {
  switch (type) {
    case 'gather':
      return '采集';
    case 'craft':
      return '制作';
    case 'build':
      return '建造';
    case 'survive':
      return '生存';
    default:
      return '任务';
  }
}
</script>

<style scoped>
.quest-panel {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(52, 73, 94, 0.98);
  border-radius: 16px;
  padding: 20px;
  width: 700px;
  max-height: 80vh;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.7);
  border: 2px solid rgba(255, 255, 255, 0.1);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.panel-title {
  font-size: 1.5rem;
  color: #42b883;
  margin: 0;
}

.close-btn {
  width: 30px;
  height: 30px;
  background-color: rgba(231, 76, 60, 0.8);
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background-color: rgba(192, 57, 43, 0.9);
  transform: scale(1.1);
}

.quest-content {
  display: flex;
  gap: 15px;
  flex: 1;
  overflow: hidden;
}

/* 任务列表 */
.quest-list {
  width: 300px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 10px;
  overflow-y: auto;
}

.list-header {
  margin-bottom: 10px;
}

.section-title {
  font-size: 1.1rem;
  color: #FFD700;
  margin: 0;
}

.quest-item {
  padding: 12px;
  background-color: rgba(44, 62, 80, 0.8);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 8px;
  border: 2px solid transparent;
}

.quest-item:hover {
  background-color: rgba(52, 73, 94, 0.9);
  transform: translateX(3px);
}

.quest-item.selected {
  border-color: #FFD700;
  background-color: rgba(66, 184, 131, 0.3);
}

.quest-item.completed {
  opacity: 0.6;
  cursor: default;
}

.quest-item.completed:hover {
  transform: none;
}

.quest-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.quest-title {
  font-size: 0.95rem;
  color: #ffffff;
  margin: 0;
  flex: 1;
}

.quest-progress {
  font-size: 0.85rem;
  color: #b8b8b8;
  margin-left: 10px;
}

.quest-completed {
  font-size: 0.85rem;
  color: #42b883;
  margin-left: 10px;
}

.quest-progress-bar {
  height: 6px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #42b883 0%, #3aa876 100%);
  transition: width 0.3s ease;
}

.no-quests {
  text-align: center;
  color: #b8b8b8;
  padding: 20px;
}

.completed-section {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

/* 任务详情 */
.quest-details {
  flex: 1;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 15px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
}

.detail-title {
  font-size: 1.3rem;
  color: #42b883;
  margin: 0;
}

.detail-type {
  font-size: 0.9rem;
  color: #FFD700;
  background-color: rgba(255, 215, 0, 0.2);
  padding: 4px 10px;
  border-radius: 12px;
}

.detail-description {
  color: #e0e0e0;
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.detail-target,
.detail-rewards {
  margin-bottom: 20px;
}

.sub-title {
  font-size: 1.1rem;
  color: #FFD700;
  margin: 0 0 12px 0;
}

.target-text {
  color: #e0e0e0;
  font-size: 1rem;
  margin-bottom: 10px;
}

.target-progress {
  color: #b8b8b8;
  font-size: 0.9rem;
}

.target-progress .progress-bar {
  margin-top: 8px;
  height: 8px;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  overflow: hidden;
}

.rewards-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.reward-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background-color: rgba(44, 62, 80, 0.8);
  border-radius: 8px;
}

.reward-icon {
  font-size: 1.5rem;
}

.reward-name {
  flex: 1;
  color: #e0e0e0;
  font-size: 0.95rem;
}

.reward-count {
  color: #FFD700;
  font-size: 0.95rem;
  font-weight: bold;
}

.no-selection {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #b8b8b8;
}
</style>
