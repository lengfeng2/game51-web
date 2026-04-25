<script setup lang="ts">
import { computed, ref } from 'vue';
import { useInventoryStore } from '../stores/inventoryStore';
import { Recipe, RecipeCategory, ItemType } from '../types';
import { RECIPES, getRecipesByCategory } from '../data/recipes';
import { getItemByType } from '../data/items';

const inventoryStore = useInventoryStore();

// 当前选中的分类
const selectedCategory = ref<RecipeCategory>(RecipeCategory.TOOLS);

// 配方列表
const recipes = computed(() => getRecipesByCategory(selectedCategory.value));

// 选中的配方
const selectedRecipe = ref<Recipe | null>(null);

// 分类列表
const categories = [
  { value: RecipeCategory.TOOLS, label: '🔧 工具' },
  { value: RecipeCategory.FOOD, label: '🍖 食物' },
  { value: RecipeCategory.BUILDING, label: '🏠 建筑材料' },
  { value: RecipeCategory.MISCELLANEOUS, label: '📦 其他' },
];

// 检查是否有足够的材料
function hasEnoughMaterials(recipe: Recipe): boolean {
  return recipe.ingredients.every(ingredient => 
    inventoryStore.hasItem(ingredient.itemType as any, ingredient.count)
  );
}

// 选择配方
function selectRecipe(recipe: Recipe) {
  selectedRecipe.value = recipe;
}

// 合成物品
function craftItem() {
  if (!selectedRecipe.value || !hasEnoughMaterials(selectedRecipe.value)) return;
  
  const recipe = selectedRecipe.value;
  
  // 消耗材料
  for (const ingredient of recipe.ingredients) {
    inventoryStore.removeItem(ingredient.itemType as any, ingredient.count);
  }
  
  // 添加合成物品
  inventoryStore.addItem(recipe.result.itemType as any, recipe.result.count);
  
  // 重置选中的配方
  selectedRecipe.value = null;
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

// 发出关闭事件
const emit = defineEmits<{
  (e: 'close'): void;
}>();

function closePanel() {
  emit('close');
}
</script>

<template>
  <div class="crafting-panel">
    <div class="panel-header">
      <h2 class="panel-title">🔧 合成</h2>
      <button class="close-btn" @click="closePanel">✕</button>
    </div>
    
    <!-- 分类选择 -->
    <div class="category-tabs">
      <button 
        v-for="category in categories" 
        :key="category.value"
        class="category-tab"
        :class="{ active: selectedCategory === category.value }"
        @click="selectedCategory = category.value"
      >
        {{ category.label }}
      </button>
    </div>
    
    <div class="crafting-content">
      <!-- 配方列表 -->
      <div class="recipe-list">
        <div 
          v-for="recipe in recipes" 
          :key="recipe.id"
          class="recipe-item"
          :class="{ 
            selected: selectedRecipe?.id === recipe.id,
            canCraft: hasEnoughMaterials(recipe)
          }"
          @click="selectRecipe(recipe)"
        >
          <div class="recipe-icon">
            {{ getItemIcon(recipe.result.itemType) }}
          </div>
          <div class="recipe-info">
            <h3 class="recipe-name">{{ recipe.name }}</h3>
            <p class="recipe-output">产出: x{{ recipe.result.count }}</p>
          </div>
          <div class="recipe-status">
            <span :class="hasEnoughMaterials(recipe) ? 'available' : 'unavailable'">
              {{ hasEnoughMaterials(recipe) ? '✓' : '✗' }}
            </span>
          </div>
        </div>
        
        <div v-if="recipes.length === 0" class="no-recipes">
          <p>暂无可用配方</p>
        </div>
      </div>
      
      <!-- 配方详情 -->
      <div class="recipe-details">
        <template v-if="selectedRecipe">
          <div class="detail-header">
            <span class="detail-icon">{{ getItemIcon(selectedRecipe.result.itemType) }}</span>
            <div class="detail-info">
              <h3 class="detail-name">{{ selectedRecipe.name }}</h3>
              <p class="detail-output">产出: {{ getItemName(selectedRecipe.result.itemType) }} x{{ selectedRecipe.result.count }}</p>
            </div>
          </div>
          
          <p class="detail-description">{{ selectedRecipe.description }}</p>
          
          <div class="ingredients-section">
            <h4 class="section-title">所需材料</h4>
            <div class="ingredients-list">
              <div 
                v-for="(ingredient, index) in selectedRecipe.ingredients" 
                :key="index"
                class="ingredient-item"
                :class="{ 
                  hasEnough: inventoryStore.hasItem(ingredient.itemType as any, ingredient.count) 
                }"
              >
                <span class="ingredient-icon">{{ getItemIcon(ingredient.itemType) }}</span>
                <span class="ingredient-name">{{ getItemName(ingredient.itemType) }}</span>
                <span class="ingredient-count">
                  {{ inventoryStore.getItemCount(ingredient.itemType as any) }}/{{ ingredient.count }}
                </span>
              </div>
            </div>
          </div>
          
          <button 
            class="craft-btn" 
            @click="craftItem"
            :disabled="!hasEnoughMaterials(selectedRecipe)"
          >
            合成物品
          </button>
        </template>
        
        <template v-else>
          <div class="no-selection">
            <p>选择一个配方查看详情</p>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.crafting-panel {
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

/* 分类标签 */
.category-tabs {
  display: flex;
  gap: 5px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.category-tab {
  padding: 8px 16px;
  background-color: rgba(44, 62, 80, 0.8);
  border: 2px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  color: #b8b8b8;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-tab:hover {
  border-color: #42b883;
  color: #ffffff;
}

.category-tab.active {
  background-color: rgba(66, 184, 131, 0.8);
  border-color: #42b883;
  color: #ffffff;
}

/* 合成内容 */
.crafting-content {
  display: flex;
  gap: 15px;
  flex: 1;
  overflow: hidden;
}

/* 配方列表 */
.recipe-list {
  width: 250px;
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 10px;
  overflow-y: auto;
}

.recipe-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background-color: rgba(44, 62, 80, 0.8);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 8px;
  border: 2px solid transparent;
}

.recipe-item:hover {
  background-color: rgba(52, 73, 94, 0.9);
  transform: translateX(3px);
}

.recipe-item.selected {
  border-color: #FFD700;
  background-color: rgba(66, 184, 131, 0.3);
}

.recipe-item.canCraft {
  border-left: 4px solid #42b883;
}

.recipe-icon {
  font-size: 2rem;
}

.recipe-info {
  flex: 1;
}

.recipe-name {
  font-size: 1rem;
  color: #ffffff;
  margin: 0 0 3px 0;
}

.recipe-output {
  font-size: 0.85rem;
  color: #b8b8b8;
  margin: 0;
}

.recipe-status {
  display: flex;
  align-items: center;
}

.recipe-status span {
  font-size: 1.2rem;
  font-weight: bold;
}

.recipe-status span.available {
  color: #42b883;
}

.recipe-status span.unavailable {
  color: #E74C3C;
}

.no-recipes {
  text-align: center;
  color: #b8b8b8;
  padding: 20px;
}

/* 配方详情 */
.recipe-details {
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
  margin: 0 0 5px 0;
}

.detail-output {
  font-size: 0.95rem;
  color: #b8b8b8;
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

.ingredients-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 1.1rem;
  color: #FFD700;
  margin: 0 0 12px 0;
}

.ingredients-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ingredient-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background-color: rgba(44, 62, 80, 0.8);
  border-radius: 8px;
  border-left: 4px solid #E74C3C;
}

.ingredient-item.hasEnough {
  border-left-color: #42b883;
}

.ingredient-icon {
  font-size: 1.5rem;
}

.ingredient-name {
  flex: 1;
  color: #e0e0e0;
  font-size: 0.95rem;
}

.ingredient-count {
  color: #b8b8b8;
  font-size: 0.95rem;
}

.ingredient-item.hasEnough .ingredient-count {
  color: #42b883;
}

.craft-btn {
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

.craft-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(66, 184, 131, 0.4);
}

.craft-btn:disabled {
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
