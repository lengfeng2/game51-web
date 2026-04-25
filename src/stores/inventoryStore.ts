import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { InventoryItem, Item, ItemType } from '../types';
import { getItemByType } from '../data/items';

// 背包store
export const useInventoryStore = defineStore('inventory', () => {
  // 背包物品
  const items = ref<InventoryItem[]>([]);
  const maxSlots = ref<number>(20);
  const selectedItemIndex = ref<number | null>(null);
  
  // 计算属性
  const isFull = computed(() => items.value.length >= maxSlots.value);
  const isEmpty = computed(() => items.value.length === 0);
  const freeSlots = computed(() => maxSlots.value - items.value.length);
  
  const selectedItem = computed(() => {
    if (selectedItemIndex.value === null) return null;
    return items.value[selectedItemIndex.value] || null;
  });
  
  // 添加物品到背包
  function addItem(itemType: ItemType, count: number = 1): boolean {
    const item = getItemByType(itemType);
    if (!item) return false;
    
    // 如果物品可堆叠，尝试找到已有物品堆叠
    if (item.stackable) {
      const existingItem = items.value.find(invItem => invItem.item.type === itemType);
      if (existingItem) {
        const newCount = existingItem.count + count;
        if (newCount <= item.maxStack) {
          existingItem.count = newCount;
          return true;
        } else {
          // 超过堆叠上限，先填满当前槽位
          const remaining = newCount - item.maxStack;
          existingItem.count = item.maxStack;
          // 递归添加剩余的物品
          return addItem(itemType, remaining);
        }
      }
    }
    
    // 检查背包是否已满
    if (isFull.value) return false;
    
    // 添加新物品
    const inventoryItem: InventoryItem = {
      item,
      count,
      durability: item.durability,
    };
    
    items.value.push(inventoryItem);
    return true;
  }
  
  // 从背包移除物品
  function removeItem(itemType: ItemType, count: number = 1): boolean {
    const itemIndex = items.value.findIndex(invItem => invItem.item.type === itemType);
    if (itemIndex === -1) return false;
    
    const inventoryItem = items.value[itemIndex];
    
    if (inventoryItem.count > count) {
      inventoryItem.count -= count;
      return true;
    } else {
      items.value.splice(itemIndex, 1);
      // 如果移除的是选中的物品，清除选中状态
      if (selectedItemIndex.value === itemIndex) {
        selectedItemIndex.value = null;
      } else if (selectedItemIndex.value !== null && selectedItemIndex.value > itemIndex) {
        // 如果选中的物品索引大于移除的索引，减1
        selectedItemIndex.value--;
      }
      return true;
    }
  }
  
  // 获取物品数量
  function getItemCount(itemType: ItemType): number {
    const inventoryItem = items.value.find(invItem => invItem.item.type === itemType);
    return inventoryItem ? inventoryItem.count : 0;
  }
  
  // 检查是否有足够的物品
  function hasItem(itemType: ItemType, count: number = 1): boolean {
    return getItemCount(itemType) >= count;
  }
  
  // 选择物品
  function selectItem(index: number) {
    if (index >= 0 && index < items.value.length) {
      selectedItemIndex.value = index;
    } else {
      selectedItemIndex.value = null;
    }
  }
  
  // 取消选择
  function deselectItem() {
    selectedItemIndex.value = null;
  }
  
  // 使用选中的物品
  function useSelectedItem(): boolean {
    if (!selectedItem.value) return false;
    
    const { item, count } = selectedItem.value;
    
    // 这里可以添加不同类型物品的使用逻辑
    // 例如：食物可以食用，工具可以使用等
    
    // 暂时简单处理：消耗一个物品
    if (count > 1) {
      const index = selectedItemIndex.value!;
      items.value[index].count--;
    } else {
      if (selectedItemIndex.value !== null) {
        items.value.splice(selectedItemIndex.value, 1);
        selectedItemIndex.value = null;
      }
    }
    
    return true;
  }
  
  // 清空背包
  function clearInventory() {
    items.value = [];
    selectedItemIndex.value = null;
  }
  
  // 扩展背包容量
  function expandInventory(slots: number) {
    maxSlots.value += slots;
  }
  
  return {
    // 状态
    items,
    maxSlots,
    selectedItemIndex,
    
    // 计算属性
    isFull,
    isEmpty,
    freeSlots,
    selectedItem,
    
    // 方法
    addItem,
    removeItem,
    getItemCount,
    hasItem,
    selectItem,
    deselectItem,
    useSelectedItem,
    clearInventory,
    expandInventory,
  };
});
