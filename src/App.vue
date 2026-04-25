<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from './stores/gameStore';
import StartPage from './components/StartPage.vue';
import GameScreen from './components/GameScreen.vue';
import PauseScreen from './components/PauseScreen.vue';
import GameOverScreen from './components/GameOverScreen.vue';

const gameStore = useGameStore();

const showStartPage = computed(() => gameStore.isStart);
const showGameScreen = computed(() => gameStore.isPlaying || gameStore.isPaused);
const showPauseScreen = computed(() => gameStore.isPaused);
const showGameOverScreen = computed(() => gameStore.isGameOver);
</script>

<template>
  <div id="app">
    <!-- 开始页面 -->
    <StartPage v-if="showStartPage" />
    
    <!-- 游戏主界面 -->
    <template v-else-if="showGameScreen">
      <GameScreen />
      
      <!-- 暂停界面 -->
      <PauseScreen v-if="showPauseScreen" />
    </template>
    
    <!-- 游戏结束界面 -->
    <GameOverScreen v-else-if="showGameOverScreen" />
  </div>
</template>

<style scoped>
#app {
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background-color: #1a1a1a;
}
</style>
