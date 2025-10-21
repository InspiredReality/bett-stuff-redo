<template>
    <div :class="sectionClass">
      <button 
        v-if="showMainButton"
        class="nav-button"
        @click="navigationStore.toggleMainButton(sectionName)"
      >
        {{ sectionName }}
      </button>
      
      <div 
        v-if="showSubButtons"
        class="sub-buttons-container"
      >
        <button 
          v-for="subItem in subItems"
          :key="subItem.name"
          :class="['nav-button', 'sub-button', { active: isSubButtonActive(subItem) }]"
          @click="handleSubButtonClick(subItem)"
        >
          {{ subItem.name }}
        </button>
      </div>
    </div>
  </template>
  
  <script>
  import { computed } from 'vue'
  import { useNavigationStore } from '../../stores/navigationStore'
  
  export default {
    name: 'NavigationSection',
    props: {
      sectionName: {
        type: String,
        required: true
      },
      subItems: {
        type: Array,
        required: true
      }
    },
    setup(props) {
      const navigationStore = useNavigationStore()
  
      const isExpanded = computed(() => navigationStore.activeMainButton === props.sectionName)
      const isCollapsed = computed(() => navigationStore.activeMainButton && navigationStore.activeMainButton !== props.sectionName)
  
      const sectionClass = computed(() => {
        const baseClass = `${props.sectionName.toLowerCase().replace(' ', '-')}-section main-button`
        if (isExpanded.value) return `${baseClass} expanded`
        if (isCollapsed.value) return `${baseClass} collapsed`
        return baseClass
      })
  
      const showMainButton = computed(() => !isExpanded.value)
      const showSubButtons = computed(() => isExpanded.value)
  
      const handleSubButtonClick = (subItem) => {
        navigationStore.selectSubButton(props.sectionName, subItem.name, subItem.filters)
      }
  
      const isSubButtonActive = (subItem) => {
        return navigationStore.currentSubButton === subItem.name
      }
  
      return {
        navigationStore,
        sectionClass,
        showMainButton,
        showSubButtons,
        handleSubButtonClick,
        isSubButtonActive
      }
    }
  }
  </script>
  
  <style scoped>
  .main-button {
    border-right: 1px solid rgba(255, 255, 255, 0.2);
    transition: all 0.3s ease;
    flex: 0 0 33.33%;
    display: flex;
  }
  
  .main-button:last-child {
    border-right: none;
  }
  
  .main-button.expanded {
    flex: 0 0 60%;
  }
  
  .main-button.collapsed {
    flex: 0 0 20%;
  }
  
  .sub-buttons-container {
    display: flex;
    width: 100%;
    height: 100%;
  }
  
  .sub-button {
    flex: 1;
    border-right: 1px solid rgba(255, 255, 255, 0.2);
  }
  
  .sub-button:last-child {
    border-right: none;
  }
  
  .nav-button {
    border: none;
    font-size: 1rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    border-radius: 8px;
    margin: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    width: calc(100% - 8px);
    height: calc(100% - 8px);
  }
  
  .my-stuff-section .nav-button {
    background: rgba(255, 255, 255, 0.9);
    color: #333;
    text-shadow: none;
  }
  
  .my-stuff-section .nav-button:hover {
    background: rgba(255, 255, 255, 1);
  }
  
  .my-stuff-section .nav-button.active {
    background: white;
    border-top: 3px solid #333;
  }
  
  .bet-stuff-section .nav-button {
    background: rgba(128, 128, 128, 0.9);
    color: white;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  }
  
  .bet-stuff-section .nav-button:hover {
    background: rgba(128, 128, 128, 1);
  }
  
  .bet-stuff-section .nav-button.active {
    background: #808080;
    border-top: 3px solid #fff;
  }
  
  .league-stuff-section .nav-button {
    background: rgba(0, 0, 0, 0.9);
    color: white;
    text-shadow: 0 1px 2px rgba(255, 255, 255, 0.2);
  }
  
  .league-stuff-section .nav-button:hover {
    background: rgba(0, 0, 0, 1);
  }
  
  .league-stuff-section .nav-button.active {
    background: black;
    border-top: 3px solid #fff;
  }
  </style>