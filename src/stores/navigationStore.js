import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useNavigationStore = defineStore('navigation', () => {
  const activeMainButton = ref(null)
  const currentSubButton = ref(null)
  const currentFilter = ref(null)
  const currentFilterIndex = ref(0)
  const availableFilters = ref([])

  // Memory system for last viewed filters per sub-item
  const lastViewedFilters = ref({
    'My Stuff': {
      'Account': 0,
      'Ledger': 0,
      'History': 0
    },
    'Bet Stuff': {
      'Open': 1, // Default to "All" (index 1)
      'Live': 0,
      'Done': 0
    },
    'League Stuff': {
      'Stats': 0,
      'Maps': 0,
      'Chats': 0
    }
  })

  const resetToDefault = () => {
    if (activeMainButton.value) {
      currentSubButton.value = null
      currentFilter.value = null
      currentFilterIndex.value = 0
      availableFilters.value = []
    } else {
      activeMainButton.value = null
      currentSubButton.value = null
      currentFilter.value = null
      currentFilterIndex.value = 0
      availableFilters.value = []
    }
  }

  const toggleMainButton = (buttonName) => {
    if (activeMainButton.value === buttonName) {
      activeMainButton.value = null
      currentSubButton.value = null
      currentFilter.value = null
      currentFilterIndex.value = 0
      availableFilters.value = []
    } else {
      activeMainButton.value = buttonName
      currentSubButton.value = null
      currentFilter.value = null
      currentFilterIndex.value = 0
      availableFilters.value = []
    }
  }

  const selectSubButton = (mainButton, subButton, filters) => {
    activeMainButton.value = mainButton
    currentSubButton.value = subButton
    availableFilters.value = filters
    
    const rememberedIndex = lastViewedFilters.value[mainButton][subButton]
    currentFilterIndex.value = rememberedIndex
    currentFilter.value = availableFilters.value[currentFilterIndex.value]
  }

  const selectFilter = (index) => {
    currentFilterIndex.value = index
    currentFilter.value = availableFilters.value[index]
    
    if (activeMainButton.value && currentSubButton.value) {
      lastViewedFilters.value[activeMainButton.value][currentSubButton.value] = index
    }
  }

  return {
    activeMainButton,
    currentSubButton,
    currentFilter,
    currentFilterIndex,
    availableFilters,
    lastViewedFilters,
    resetToDefault,
    toggleMainButton,
    selectSubButton,
    selectFilter
  }
})