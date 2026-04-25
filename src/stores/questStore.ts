import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import { Quest, QuestType, ItemType, ItemReward } from '../types';
import { QUESTS, getQuestById } from '../data/quests';
import { useGameStore } from './gameStore';
import { useInventoryStore } from './inventoryStore';

// 任务store
export const useQuestStore = defineStore('quest', () => {
  const gameStore = useGameStore();
  const inventoryStore = useInventoryStore();
  
  // 任务列表
  const quests = ref<Quest[]>([...QUESTS]);
  
  // 计算属性
  const activeQuests = computed(() => quests.value.filter(q => q.isActive && !q.isCompleted));
  const completedQuests = computed(() => quests.value.filter(q => q.isCompleted));
  
  // 监听背包物品变化，更新采集任务进度
  watch(() => inventoryStore.items, () => {
    updateGatherQuestProgress();
  }, { deep: true });
  
  // 监听天数变化，更新生存任务进度
  watch(() => gameStore.day, () => {
    updateSurviveQuestProgress();
  });
  
  // 更新采集任务进度
  function updateGatherQuestProgress() {
    for (const quest of quests.value) {
      if (quest.type === QuestType.GATHER && quest.isActive && !quest.isCompleted && quest.target.itemType) {
        const itemCount = inventoryStore.getItemCount(quest.target.itemType as any);
        quest.progress = Math.min(quest.maxProgress, itemCount);
        
        // 检查任务是否完成
        checkQuestCompletion(quest);
      }
    }
  }
  
  // 更新生存任务进度
  function updateSurviveQuestProgress() {
    for (const quest of quests.value) {
      if (quest.type === QuestType.SURVIVE && quest.isActive && !quest.isCompleted && quest.target.days) {
        quest.progress = Math.min(quest.maxProgress, gameStore.day);
        
        // 检查任务是否完成
        checkQuestCompletion(quest);
      }
    }
  }
  
  // 更新制作任务进度
  function updateCraftQuestProgress(itemType: ItemType) {
    for (const quest of quests.value) {
      if (quest.type === QuestType.CRAFT && quest.isActive && !quest.isCompleted && quest.target.itemType === itemType) {
        quest.progress++;
        
        // 检查任务是否完成
        checkQuestCompletion(quest);
      }
    }
  }
  
  // 更新建造任务进度
  function updateBuildQuestProgress(buildingType: any) {
    for (const quest of quests.value) {
      if (quest.type === QuestType.BUILD && quest.isActive && !quest.isCompleted && quest.target.buildingType === buildingType) {
        quest.progress++;
        
        // 检查任务是否完成
        checkQuestCompletion(quest);
      }
    }
  }
  
  // 检查任务是否完成
  function checkQuestCompletion(quest: Quest) {
    if (quest.progress >= quest.maxProgress && !quest.isCompleted) {
      // 任务完成
      quest.isCompleted = true;
      
      // 发放奖励
      giveQuestRewards(quest.rewards);
      
      // 激活下一个相关任务
      activateNextQuest(quest);
    }
  }
  
  // 发放任务奖励
  function giveQuestRewards(rewards: ItemReward[]) {
    for (const reward of rewards) {
      inventoryStore.addItem(reward.itemType as any, reward.count);
    }
  }
  
  // 激活下一个任务
  function activateNextQuest(completedQuest: Quest) {
    // 这里可以根据任务ID或类型激活下一个相关任务
    // 暂时简单处理，激活所有未激活的任务
    for (const quest of quests.value) {
      if (!quest.isActive && !quest.isCompleted) {
        // 可以添加条件判断，比如根据任务类型或ID
        quest.isActive = true;
        break;
      }
    }
  }
  
  // 获取任务
  function getQuest(questId: string): Quest | undefined {
    return quests.value.find(q => q.id === questId);
  }
  
  // 重置任务
  function resetQuests() {
    quests.value = [...QUESTS];
  }
  
  return {
    // 状态
    quests,
    
    // 计算属性
    activeQuests,
    completedQuests,
    
    // 方法
    updateCraftQuestProgress,
    updateBuildQuestProgress,
    getQuest,
    resetQuests,
  };
});
