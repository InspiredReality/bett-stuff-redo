<template>
    <nav class="navigation">
      <NavigationSection
        v-for="(subItems, sectionName) in navigationData"
        :key="sectionName"
        :sectionName="sectionName"
        :subItems="subItems"
      />
    </nav>
  </template>
  
  <script>
  import NavigationSection from '../navigation/NavigationSection.vue'
  import { navigationData } from '../../utils/navigationData'
  
  export default {
    name: 'AppNavigation',
    components: {
      NavigationSection
    },
    setup() {
      return {
        navigationData
      }
    }
  }
  </script>
  
  <style scoped>
  .navigation {
    height: 15vh;
    display: flex;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    position: relative;
    z-index: 10;
  }
  </style>