<script setup lang="ts">
import { computed, ref } from 'vue';
import { useInventoryStore } from '../stores/inventoryStore';
import { BuildingRecipe, BuildingType, ItemType } from '../types';
import { BUILDING_RECIPES, getUnlockedBuildingRecipes } from '../data/buildingRecipes';
import { getItemByType } from '../data/items';

const inventoryStore = useInventoryStore();

// 建筑配方列表
const buildingRecipes = computed(() => getUnlockedBuildingRecipes());

// 选中的建筑配方
const selectedBuilding = ref<BuildingRecipe | null>(null);

// 检查是否有足够的材料
function hasEnoughMaterials(recipe: BuildingRecipe): boolean {
  return recipe.materials.every(material => 
    inventoryStore.hasItem(material.itemType as any, material.count)
  );
}

// 选择建筑
function selectBuilding(recipe: BuildingRecipe) {
  selectedBuilding.value = recipe;
}

// 建造建筑
function buildStructure() {
  if (!selectedBuilding.value || !hasEnoughMaterials(selectedBuilding.value)) return;
  
  const recipe = selectedBuilding.value;
  
  // 消耗材料
  for (const material of recipe.materials) {
    inventoryStore.removeItem(material.itemType as any, material.count);
  }
  
  // 这里可以添加建造逻辑，比如在地图上放置建筑
  
  // 重置选中的建筑
  selectedBuilding.value = null;
}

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

// 获取建筑图标
function getBuildingIcon(type: BuildingType): string {
  switch (type) {
    case BuildingType.CAMPFIRE:
      return '🔥';
    case BuildingType.SHELTER:
      return '🏕️';
    case BuildingType.STORAGE:
      return '📦';
    case BuildingType.WORKBENCH:
      return '🔨';
    case BuildingType.WATER_COLLECTOR:
      return '💧';
    default:
      return '🏠';
  }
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
  <div class="building-panel">
    <div class="panel-header">
      <h2 class="panel-title">🏠 建造</h2>
      <button class="close-btn" @click="closePanel">✕</button>
    </div>
    
    <div class="building-content">
      <!-- 建筑列表 -->
      <div class="building-list">
        <div 
          v-for="recipe in buildingRecipes" 
          :key="recipe.id"
          class="building-item"
          :class="{ 
            selected: selectedBuilding?.id === recipe.id,
            canBuild: hasEnoughMaterials(recipe)
          }"
          @click="selectBuilding(recipe)"
        >
          <div class="building-icon">
            {{ getBuildingIcon(recipe.type) }}
          </div>
          <div class="building-info">
            <h3 class="building-name">{{ recipe.name }}</h3>
            <p class="building-desc">{{ recipe.description }}</p>
          </div>
          <div class="building-status">
            <span :class="hasEnoughMaterials(recipe) ? 'available' : 'unavailable'">
              {{ hasEnoughMaterials(recipe) ? '✓' : '✗' }}
            </span>
          </div>
        </div>
        
        <div v-if="buildingRecipes.length === 0" class="no-buildings">
          <p>暂无可用建筑</p>
        </div>
      </div>
      
      <!-- 建筑详情 -->
      <div class="building-details">
        <template v-if="selectedBuilding">
          <div class="detail-header">
            <span class="detail-icon">{{ getBuildingIcon(selectedBuilding.type) }}</span>
            <div class="detail-info">
              <h3 class="detail-name">{{ selectedBuilding.name }}</h3>
            </div>
          </div>
          
          <p class="detail-description">{{ selectedBuilding.description }}</p>
          
          <div class="materials-section">
            <h4 class="section-title">所需材料</h4>
            <div class="materials-list">
              <div 
                v-for="(material, index) in selectedBuilding.materials" 
                :key="index"
                class="material-item"
                :class="{ 
                  hasEnough: inventoryStore.hasItem(material.itemType as any, material.count) 
                }"
              >
                <span class="material-icon">{{ getItemIcon(material.itemType) }}</span>
                <span class="material-name">{{ getItemName(material.itemType) }}</span>
                <span class="material-count">
                  {{ inventoryStore.getItemCount(material.itemType as any) }}/{{ material.count }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="effects-section">
            <h4 class="section-title">建筑效果</h4>
            <ul class="effects-list">
              <li v-for="(effect, index) in selectedBuilding.effects" :key="index">
                ✓ {{ effect }}
              </li>
            </ul>
          </div>
          
          <button 
            class="build-btn" 
            @click="buildStructure"
            :disabled="!hasEnoughMaterials(selectedBuilding)"
          >
            建造建筑
          </button>
        </template>
        
        <template v-else>
          <div class="no-selection">
            <p>选择一个建筑查看详情</p>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.building-panel {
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

/* 建造内容 */
.building-content {
  display: flex;
  gap: 15px;
  flex: 1;
  overflow: hidden;
}

/* 建筑列表 */
.building-list {
  width: 250px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 10px;
  overflow-y: auto;
}

.building-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px;
  background-color: rgba(44, 62, 80, 0.8);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 8px;
  border: 2px solid transparent;
}

.building-item:hover {
  background-color: rgba(52, 73, 94, 0.9);
  transform: translateX(3px);
}

.building-item.selected {
  border-color: #FFD700;
  background-color: rgba(66, 184, 131, 0.3);
}

.building-item.canBuild {
  border-left: 4px solid #42b883;
}

.building-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.building-info {
  flex: 1;
  min-width: 0;
}

.building-name {
  font-size: 1rem;
  color: #ffffff;
  margin: 0 0 3px 0;
}

.building-desc {
  font-size: 0.8rem;
  color: #b8b8b8;
  margin: 0;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.building-status {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.building-status span {
  font-size: 1.2rem;
  font-weight: bold;
}

.building-status span.available {
  color: #42b883;
}

.building-status span.unavailable {
  color: #E74C3C;
}

.no-buildings {
  text-align: center;
  color: #b8b8b8;
  padding: 20px;
}

/* 建筑详情 */
.building-details {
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
  gap: 15px;
  margin-bottom: 15px;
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
  margin: 0;
}

.detail-description {
  color: #e0e0e0;
  font-size: 0.95rem;
  line-height: 1.5;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.materials-section,
.effects-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 1.1rem;
  color: #FFD700;
  margin: 0 0 12px 0;
}

.materials-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.material-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background-color: rgba(44, 62, 80, 0.8);
  border-radius: 8px;
  border-left: 4px solid #E74C3C;
}

.material-item.hasEnough {
  border-left-color: #42b883;
}

.material-icon {
  font-size: 1.5rem;
}

.material-name {
  flex: 1;
  color: #e0e0e0;
  font-size: 0.95rem;
}

.material-count {
  color: #b8b8b8;
  font-size: 0.95rem;
}

.material-item.hasEnough .material-count {
  color: #42b883;
}

.effects-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.effects-list li {
  color: #e0e0e0;
  font-size: 0.95rem;
  padding: 8px 0;
  padding-left: 10px;
  border-left: 3px solid #42b883;
  margin-bottom: 5px;
}

.build-btn {
  margin-top: auto;
  padding: 15px;
  background: linear-gradient(135deg, #42b883 0%, #3aa876 100%);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.build-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(66, 184, 131, 0.4);
}

.build-btn:disabled {
  background-color: rgba(100, 100, 100, 0.5);
  cursor: not-allowed;
  opacity: 0.6;
}

.no-selection {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #b8b8b8;
}
</style>
