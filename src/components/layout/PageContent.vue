<template>
    <main class="content-area">
      <div class="page-content">
        <h2>{{ contentTitle }}</h2>
        <p>Content for <span>{{ pageName }}</span> will go here.</p>
        <p v-if="!navigationStore.currentSubButton">
          Select a category to view specific content and filters.
        </p>
        <div v-if="navigationStore.availableFilters.length > 1" class="swipe-hint">
          ← Swipe to navigate filters →
        </div>
      </div>
    </main>
  </template>
  
  <script>
  import { computed } from 'vue'
  import { useNavigationStore } from '../../stores/navigationStore'
  
  export default {
    name: 'PageContent',
    setup() {
      const navigationStore = useNavigationStore()
  
      const contentTitle = computed(() => {
        if (navigationStore.currentFilter && navigationStore.currentSubButton) {
          return `${navigationStore.currentSubButton} - ${navigationStore.currentFilter} Page`
        } else if (navigationStore.currentSubButton) {
          return `${navigationStore.currentSubButton} Page`
        } else if (navigationStore.activeMainButton) {
          return `${navigationStore.activeMainButton} Page`
        }
        return 'Bet Stuff Page'
      })
  
      const pageName = computed(() => {
        if (navigationStore.currentFilter && navigationStore.currentSubButton) {
          return `${navigationStore.currentSubButton} - ${navigationStore.currentFilter}`
        } else if (navigationStore.currentSubButton) {
          return navigationStore.currentSubButton
        } else if (navigationStore.activeMainButton) {
          return navigationStore.activeMainButton
        }
        return 'Bet Stuff'
      })
  
      return {
        navigationStore,
        contentTitle,
        pageName
      }
    }
  }
  </script>
  
  <style scoped>
  .content-area {
    flex: 1;
    padding: 1rem;
    overflow-y: auto;
    background: linear-gradient(135deg, #2c2c2c 0%, #f0f0f0 100%);
    position: relative;
    margin-bottom: -15vh;
    padding-bottom: calc(1rem + 15vh);
  }
  
  .page-content {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    min-height: 100%;
    position: relative;
    overflow: hidden;
  }
  
  .swipe-hint {
    position: absolute;
    bottom: 1rem;
    right: 1rem;
    background: rgba(0, 0, 0, 0.1);
    padding: 0.5rem;
    border-radius: 8px;
    font-size: 0.8rem;
    color: #666;
  }
  </style>