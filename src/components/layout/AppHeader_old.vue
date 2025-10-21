<template>
    <header :class="headerClass">
      <h1 class="main-title" @click="navigationStore.resetToDefault">
        {{ pageTitle }}
      </h1>
      <div v-if="navigationStore.availableFilters.length > 0" class="filter-buttons">
        <button 
          v-for="(filter, index) in navigationStore.availableFilters"
          :key="filter"
          :class="['filter-button', { active: index === navigationStore.currentFilterIndex }]"
          @click="navigationStore.selectFilter(index)"
        >
          {{ filter }}
        </button>
      </div>
    </header>
  </template>
  
  <script>
  import { computed } from 'vue'
  import { useNavigationStore } from '../../stores/navigationStore'
  
  export default {
    name: 'AppHeader',
    setup() {
      const navigationStore = useNavigationStore()
  
      const pageTitle = computed(() => {
        if (navigationStore.currentFilter && navigationStore.currentSubButton) {
          return `${navigationStore.activeMainButton} - ${navigationStore.currentSubButton}`
        } else if (navigationStore.currentSubButton) {
          return `${navigationStore.activeMainButton} - ${navigationStore.currentSubButton}`
        } else if (navigationStore.activeMainButton) {
          return navigationStore.activeMainButton
        }
        return 'Bet Stuff'
      })
  
      const headerClass = computed(() => {
        const baseClass = 'header'
        if (navigationStore.activeMainButton === 'My Stuff') return `${baseClass} my-stuff`
        if (navigationStore.activeMainButton === 'Bet Stuff') return `${baseClass} bet-stuff`
        if (navigationStore.activeMainButton === 'League Stuff') return `${baseClass} league-stuff`
        return `${baseClass} default`
      })
  
      return {
        navigationStore,
        pageTitle,
        headerClass
      }
    }
  }
  </script>
  
  <style scoped>
  .header {
    backdrop-filter: blur(10px);
    padding: 0.5rem 1rem;
    text-align: center;
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    height: 10vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    transition: background-color 0.3s ease;
  }
  
  .main-title {
    font-size: 1.2rem;
    font-weight: 600;
    transition: color 0.3s ease, text-shadow 0.3s ease;
    cursor: pointer;
    margin-bottom: 0.25rem;
  }
  
  .filter-buttons {
    display: flex;
    justify-content: space-around;
    align-items: center;
    height: 2rem;
  }
  
  .filter-button {
    border: none;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 15px;
    padding: 0.25rem 0.75rem;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    flex: 0 0 30%;
    max-width: 33%;
  }
  
  .filter-button:hover {
    background: rgba(255, 255, 255, 0.5);
  }
  
  .filter-button.active {
    background: rgba(255, 255, 255, 0.8);
    transform: scale(1.05);
  }
  
  .header.my-stuff {
    background: rgba(255, 255, 255, 0.9);
  }
  
  .header.my-stuff .main-title {
    color: #333;
    text-shadow: none;
  }
  
  .header.my-stuff .filter-button {
    color: #333;
    border: 1px solid rgba(0, 0, 0, 0.2);
  }
  
  .header.bet-stuff {
    background: rgba(128, 128, 128, 0.9);
  }
  
  .header.bet-stuff .main-title {
    color: white;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  }
  
  .header.bet-stuff .filter-button {
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.3);
  }
  
  .header.league-stuff {
    background: rgba(0, 0, 0, 0.9);
  }
  
  .header.league-stuff .main-title {
    color: white;
    text-shadow: 0 1px 2px rgba(255, 255, 255, 0.2);
  }
  
  .header.league-stuff .filter-button {
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.3);
  }
  
  .header.default {
    background: rgba(128, 128, 128, 0.9);
  }
  
  .header.default .main-title {
    color: white;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  }
  </style>