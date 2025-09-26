import { ref, computed, watch, onMounted } from 'vue'
import { useNavigationStore } from '../stores/navigationStore'
import { pageMetadata } from '../utils/navigationData'

export function usePageManager() {
  const navigationStore = useNavigationStore()
  const pageHistory = ref([])
  const preloadedPages = ref(new Set())
  
  const currentPageMeta = computed(() => {
    const { activeMainButton, currentSubButton, currentFilter } = navigationStore
    
    if (activeMainButton && currentSubButton && currentFilter) {
      return pageMetadata[activeMainButton]?.[currentSubButton]?.[currentFilter] || {}
    }
    
    return {}
  })

  const shouldPreloadPage = (main, sub, filter) => {
    const pageKey = `${main}-${sub}-${filter}`
    return !preloadedPages.value.has(pageKey)
  }

  const preloadAdjacentPages = async () => {
    const { activeMainButton, currentSubButton, availableFilters, currentFilterIndex } = navigationStore
    
    if (!activeMainButton || !currentSubButton || !availableFilters.length) return

    // Preload adjacent filter pages
    const adjacentIndexes = []
    if (currentFilterIndex > 0) adjacentIndexes.push(currentFilterIndex - 1)
    if (currentFilterIndex < availableFilters.length - 1) adjacentIndexes.push(currentFilterIndex + 1)

    for (const index of adjacentIndexes) {
      const filter = availableFilters[index]
      const pageKey = `${activeMainButton}-${currentSubButton}-${filter}`
      
      if (shouldPreloadPage(activeMainButton, currentSubButton, filter)) {
        const meta = pageMetadata[activeMainButton]?.[currentSubButton]?.[filter]
        if (meta?.preloadData) {
          try {
            await preloadPageData(meta.preloadData)
            preloadedPages.value.add(pageKey)
          } catch (error) {
            console.warn(`Failed to preload page ${pageKey}:`, error)
          }
        }
      }
    }
  }

  const preloadPageData = async (dataTypes) => {
    const promises = dataTypes.map(type => {
      switch (type) {
        case 'user-profile':
          return fetch('/api/user/profile').then(r => r.json())
        case 'user-stats':
          return fetch('/api/user/stats').then(r => r.json())
        case 'user-open-bets':
          return fetch('/api/bets/open?owner=me').then(r => r.json())
        case 'all-open-bets':
          return fetch('/api/bets/open?limit=20').then(r => r.json())
        case 'week-stats':
          return fetch('/api/stats/week').then(r => r.json())
        // Add more data loaders as needed
        default:
          return Promise.resolve(null)
      }
    })

    return Promise.all(promises)
  }

  const addToHistory = (pageInfo) => {
    const { activeMainButton, currentSubButton, currentFilter } = navigationStore
    const historyEntry = {
      main: activeMainButton,
      sub: currentSubButton,
      filter: currentFilter,
      timestamp: Date.now(),
      scrollPosition: window.scrollY || 0
    }
    
    // Don't add duplicate entries
    const lastEntry = pageHistory.value[pageHistory.value.length - 1]
    if (!lastEntry || 
        lastEntry.main !== historyEntry.main ||
        lastEntry.sub !== historyEntry.sub ||
        lastEntry.filter !== historyEntry.filter) {
      pageHistory.value.push(historyEntry)
      
      // Keep history manageable
      if (pageHistory.value.length > 20) {
        pageHistory.value = pageHistory.value.slice(-10)
      }
    }
  }

  const canGoBack = computed(() => pageHistory.value.length > 1)

  const goBack = () => {
    if (canGoBack.value) {
      // Remove current page
      pageHistory.value.pop()
      
      // Get previous page
      const previousPage = pageHistory.value[pageHistory.value.length - 1]
      
      if (previousPage) {
        // Navigate to previous page
        navigationStore.activeMainButton = previousPage.main
        navigationStore.currentSubButton = previousPage.sub
        navigationStore.currentFilter = previousPage.filter
        
        // Restore scroll position after navigation
        setTimeout(() => {
          window.scrollTo(0, previousPage.scrollPosition || 0)
        }, 100)
      }
    }
  }

  // Watch for navigation changes
  watch(
    () => [navigationStore.activeMainButton, navigationStore.currentSubButton, navigationStore.currentFilter],
    () => {
      addToHistory()
      preloadAdjacentPages()
    }
  )

  return {
    currentPageMeta,
    pageHistory: computed(() => pageHistory.value),
    canGoBack,
    goBack,
    preloadAdjacentPages
  }
}