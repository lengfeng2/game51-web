<script setup lang="ts">
import { computed } from 'vue';
import { useInventoryStore } from '../stores/inventoryStore';
import { usePlayerStore } from '../stores/playerStore';
import { InventoryItem, Item } from '../types';

const inventoryStore = useInventoryStore();
const playerStore = usePlayerStore();

// 计算属性
const items = computed(() => inventoryStore.items);
const selectedItem = computed(() => inventoryStore.selectedItem);
const freeSlots = computed(() => inventoryStore.freeSlots);
const maxSlots = computed(() => inventoryStore.maxSlots);

// 选择物品
function selectItem(index: number) {
  inventoryStore.selectItem(index);
}

// 使用物品
function useItem() {
  if (!selectedItem.value) return;
  
  const { item, count } = selectedItem.value;
  
  // 检查物品类型，执行相应的操作
  if (isFood(item) || item.type === 'freshWater' || item.type === 'dirtyWater') {
    // 食物或水
    playerStore.eatFood(item);
    inventoryStore.useSelectedItem();
  } else if (item.type === 'herb') {
    // 草药
    playerStore.eatFood(item);
    inventoryStore.useSelectedItem();
  }
}

// 检查是否是食物
function isFood(item: Item): boolean {
  return [
    'rawFish',
    'rawMeat',
    'cookedFish',
    'cookedMeat',
    'fruit',
  ].includes(item.type);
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
  <div class="inventory-panel">
    <div class="panel-header">
      <h2 class="panel-title">🎒 背包</h2>
      <button class="close-btn" @click="closePanel">✕</button>
    </div>
    
    <div class="inventory-info">
      <span>物品: {{ items.length }}/{{ maxSlots }}</span>
      <span>空格: {{ freeSlots }}</span>
    </div>
    
    <div class="inventory-grid">
      <!-- 已有物品 -->
      <div 
        v-for="(inventoryItem, index) in items" 
        :key="index"
        class="item-slot"
        :class="{ selected: selectedItemIndex === index }"
        @click="selectItem(index)"
      >
        <span class="item-icon">{{ inventoryItem.item.icon }}</span>
        <span v-if="inventoryItem.count > 1" class="item-count">
          {{ inventoryItem.count }}
        </span>
        <span v-if="inventoryItem.durability !== undefined" class="item-durability">
          {{ inventoryItem.durability }}%
        </span>
      </div>
      
      <!-- 空槽位 -->
      <div 
        v-for="i in freeSlots" 
        :key="'empty-' + i"
        class="item-slot empty-slot"
      >
        <span class="empty-icon">-</span>
      </div>
    </div>
    
    <!-- 选中物品详情 -->
    <div v-if="selectedItem" class="item-details">
      <div class="detail-header">
        <span class="detail-icon">{{ selectedItem.item.icon }}</span>
        <div class="detail-info">
          <h3 class="detail-name">{{ selectedItem.item.name }}</h3>
          <p class="detail-count">数量: {{ selectedItem.count }}</p>
        </div>
      </div>
      <p class="detail-description">{{ selectedItem.item.description }}</p>
      
      <!-- 物品属性 -->
      <div v-if="selectedItem.item.hunger || selectedItem.item.thirst || selectedItem.item.health" class="item-stats">
        <div v-if="selectedItem.item.hunger" class="stat-row">
          <span>🍖 恢复饥饿:</span>
          <span>{{ selectedItem.item.hunger }}</span>
        </div>
        <div v-if="selectedItem.item.thirst" class="stat-row">
          <span>💧 恢复口渴:</span>
          <span>{{ selectedItem.item.thirst }}</span>
        </div>
        <div v-if="selectedItem.item.health" class="stat-row">
          <span>❤️ 恢复生命:</span>
          <span>{{ selectedItem.item.health > 0 ? '+' : '' }}{{ selectedItem.item.health }}</span>
        </div>
      </div>
      
      <!-- 使用按钮 -->
      <button 
        class="use-btn" 
        @click="useItem"
        :disabled="!canUseItem(selectedItem.item)"
      >
        使用物品
      </button>
    </div>
    
    <!-- 未选中物品时的提示 -->
    <div v-else class="no-selection">
      <p>点击物品查看详情</p>
    </div>
  </div>
</template>

<script lang="ts">
import { Item, ItemType } from '../types';

// 计算选中物品的索引
export function selectedItemIndex(index: number): boolean {
  const inventoryStore = useInventoryStore();
  return inventoryStore.selectedItemIndex === index;
}

// 检查是否可以使用物品
export function canUseItem(item: Item): boolean {
  // 食物、水、草药可以使用
  const usableTypes = [
    'rawFish',
    'rawMeat',
    'cookedFish',
    'cookedMeat',
    'fruit',
    'freshWater',
    'dirtyWater',
    'herb',
  ];
  
  return usableTypes.includes(item.type);
}
</script>

<style scoped>
.inventory-panel {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(52, 73, 94, 0.98);
  border-radius: 16px;
  padding: 20px;
  min-width: 500px;
  max-width: 600px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.7);
  border: 2px solid rgba(255, 255, 255, 0.1);
  z-index: 1000;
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

.inventory-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  padding: 10px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  color: #b8b8b8;
  font-size: 0.95rem;
}

.inventory-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  margin-bottom: 15px;
  padding: 10px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
}

.item-slot {
  width: 100%;
  aspect-ratio: 1;
  background-color: rgba(44, 62, 80, 0.9);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;
}

.item-slot:hover {
  border-color: #42b883;
  transform: translateY(-2px);
}

.item-slot.selected {
  border-color: #FFD700;
  box-shadow: 0 0 10px #FFD700;
}

.empty-slot {
  background-color: rgba(44, 62, 80, 0.5);
  border-style: dashed;
}

.item-icon {
  font-size: 2rem;
}

.empty-icon {
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.3);
}

.item-count {
  position: absolute;
  bottom: 4px;
  right: 4px;
  font-size: 0.8rem;
  color: #ffffff;
  background-color: rgba(0, 0, 0, 0.7);
  padding: 2px 6px;
  border-radius: 4px;
}

.item-durability {
  position: absolute;
  bottom: 4px;
  left: 4px;
  font-size: 0.7rem;
  color: #FFD700;
  background-color: rgba(0, 0, 0, 0.7);
  padding: 2px 4px;
  border-radius: 4px;
}

/* 物品详情 */
.item-details {
  padding: 15px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
}

.detail-icon {
  font-size: 3rem;
}

.detail-info {
  flex: 1;
}

.detail-name {
  font-size: 1.3rem;
  color: #42b883;
  margin: 0 0 5px 0;
}

.detail-count {
  font-size: 0.95rem;
  color: #b8b8b8;
  margin: 0;
}

.detail-description {
  color: #e0e0e0;
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 15px;
}

.item-stats {
  margin-bottom: 15px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  padding: 5px 0;
  color: #e0e0e0;
  font-size: 0.95rem;
}

.stat-row:not(:last-child) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.use-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #42b883 0%, #3aa876 100%);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.use-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(66, 184, 131, 0.4);
}

.use-btn:disabled {
  background-color: rgba(100, 100, 100, 0.5);
  cursor: not-allowed;
  opacity: 0.6;
}

.no-selection {
  padding: 20px;
  text-align: center;
  color: #b8b8b8;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
}
</style>
