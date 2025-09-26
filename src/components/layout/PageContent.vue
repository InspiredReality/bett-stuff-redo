<template>
    <main class="content-area">
      <div class="page-content">
        <Transition 
          :name="transitionName" 
          mode="out-in"
          @before-enter="onBeforeEnter"
          @after-enter="onAfterEnter"
        >
          <component 
            :is="currentPageComponent" 
            :key="pageKey"
            class="page-component"
          />
        </Transition>
        
        <!-- Loading overlay for page transitions -->
        <div v-if="isTransitioning" class="transition-loader">
          <div class="loader-spinner"></div>
        </div>
      </div>
    </main>
  </template>
  
  <script>
  import { computed, ref, watch } from 'vue'
  import { useNavigationStore } from '../../stores/navigationStore'
  import { useSwipeHandler } from '../../composables/useSwipeHandler'
  
  // Import Default Page
  import DefaultPage from '../../pages/DefaultPage.vue'
  
  // Import My Stuff pages
  import ProfilePage from '../../pages/MyStuff/Account/ProfilePage.vue'
  import SettingsPage from '../../pages/MyStuff/Account/SettingsPage.vue'
  import MeLedgerPage from '../../pages/MyStuff/Ledger/MeLedgerPage.vue'
  import AllLedgerPage from '../../pages/MyStuff/Ledger/AllLedgerPage.vue'
  import MyHistoryPage from '../../pages/MyStuff/History/MyHistoryPage.vue'
  import AllHistoryPage from '../../pages/MyStuff/History/AllHistoryPage.vue'
  
  // Import Bet Stuff pages
  import MyOpenBetsPage from '../../pages/BetStuff/Open/MyOpenBetsPage.vue'
  import AllOpenBetsPage from '../../pages/BetStuff/Open/AllOpenBetsPage.vue'
  import MyLiveBetsPage from '../../pages/BetStuff/Live/MyLiveBetsPage.vue'
  import AllLiveBetsPage from '../../pages/BetStuff/Live/AllLiveBetsPage.vue'
  import MyDoneBetsPage from '../../pages/BetStuff/Done/MyDoneBetsPage.vue'
  import AllDoneBetsPage from '../../pages/BetStuff/Done/AllDoneBetsPage.vue'
  
  // Import League Stuff pages
  import WeekStatsPage from '../../pages/LeagueStuff/Stats/WeekStatsPage.vue'
  import SeasonStatsPage from '../../pages/LeagueStuff/Stats/SeasonStatsPage.vue'
  import AllTimeStatsPage from '../../pages/LeagueStuff/Stats/AllTimeStatsPage.vue'
  import Maps2025Page from '../../pages/LeagueStuff/Maps/Maps2025Page.vue'
  import Maps2024Page from '../../pages/LeagueStuff/Maps/Maps2024Page.vue'
  import Maps2023Page from '../../pages/LeagueStuff/Maps/Maps2023Page.vue'
  import BoardChatsPage from '../../pages/LeagueStuff/Chats/BoardChatsPage.vue'
  import ParlaysChatsPage from '../../pages/LeagueStuff/Chats/ParlaysChatsPage.vue'
  import DuesChatsPage from '../../pages/LeagueStuff/Chats/DuesChatsPage.vue'
  
  export default {
    name: 'PageContent',
    components: {
      DefaultPage,
      // My Stuff
      ProfilePage,
      SettingsPage,
      MeLedgerPage,
      AllLedgerPage,
      MyHistoryPage,
      AllHistoryPage,
      // Bet Stuff
      MyOpenBetsPage,
      AllOpenBetsPage,
      MyLiveBetsPage,
      AllLiveBetsPage,
      MyDoneBetsPage,
      AllDoneBetsPage,
      // League Stuff
      WeekStatsPage,
      SeasonStatsPage,
      AllTimeStatsPage,
      Maps2025Page,
      Maps2024Page,
      Maps2023Page,
      BoardChatsPage,
      ParlaysChatsPage,
      DuesChatsPage
    },
    setup() {
      const navigationStore = useNavigationStore()
      const isTransitioning = ref(false)
      const previousPage = ref(null)
      
      useSwipeHandler()
  
      // Three-tier page component mapping: Main > Sub > Filter
      const pageComponentMap = {
        'My Stuff': {
          'Account': {
            'Profile': 'ProfilePage',
            'Settings': 'SettingsPage'
          },
          'Ledger': {
            'Me': 'MeLedgerPage',
            'All': 'AllLedgerPage'
          },
          'History': {
            'Me': 'MyHistoryPage',
            'All': 'AllHistoryPage'
          }
        },
        'Bet Stuff': {
          'Open': {
            'Mine': 'MyOpenBetsPage',
            'All': 'AllOpenBetsPage'
          },
          'Live': {
            'Mine': 'MyLiveBetsPage',
            'All': 'AllLiveBetsPage'
          },
          'Done': {
            'Mine': 'MyDoneBetsPage',
            'All': 'AllDoneBetsPage'
          }
        },
        'League Stuff': {
          'Stats': {
            'Week': 'WeekStatsPage',
            'Season': 'SeasonStatsPage',
            'All Time': 'AllTimeStatsPage'
          },
          'Maps': {
            '2025': 'Maps2025Page',
            '2024': 'Maps2024Page',
            '2023': 'Maps2023Page'
          },
          'Chats': {
            'Board': 'BoardChatsPage',
            'Parlays': 'ParlaysChatsPage',
            'Dues': 'DuesChatsPage'
          }
        }
      }
  
      const currentPageComponent = computed(() => {
        const { activeMainButton, currentSubButton, currentFilter } = navigationStore
        
        // Default page when no navigation is active
        if (!activeMainButton) {
          return 'DefaultPage'
        }
        
        // Navigate to specific filter page when all three levels are selected
        if (activeMainButton && currentSubButton && currentFilter) {
          const mainSection = pageComponentMap[activeMainButton]
          if (mainSection) {
            const subSection = mainSection[currentSubButton]
            if (subSection && subSection[currentFilter]) {
              return subSection[currentFilter]
            }
          }
        }
        
        // Fallback to default page
        return 'DefaultPage'
      })
  
      // Unique key for component transitions based on full navigation path
      const pageKey = computed(() => {
        const { activeMainButton, currentSubButton, currentFilter } = navigationStore
        return `${activeMainButton || 'default'}-${currentSubButton || 'none'}-${currentFilter || 'none'}`
      })
  
      // Smart transition direction detection
      const transitionName = computed(() => {
        const current = currentPageComponent.value
        const previous = previousPage.value
        
        if (!previous) return 'fade'
        
        const { currentFilterIndex, availableFilters } = navigationStore
        
        // Filter-level transitions (horizontal)
        if (availableFilters.length > 1) {
          if (isFilterTransition(previous, current)) {
            return currentFilterIndex === 0 ? 'slide-right' : 'slide-left'
          }
        }
        
        // Hierarchical transitions (vertical)
        if (isNavigatingDown(previous, current)) return 'slide-down'
        if (isNavigatingUp(previous, current)) return 'slide-up'
        
        return 'fade'
      })
  
      const isFilterTransition = (from, to) => {
        // Check if we're switching between filter pages of the same sub-section
        const { activeMainButton, currentSubButton } = navigationStore
        
        if (!activeMainButton || !currentSubButton) return false
        
        const subSection = pageComponentMap[activeMainButton]?.[currentSubButton]
        if (!subSection) return false
        
        return Object.values(subSection).includes(from) && Object.values(subSection).includes(to)
      }
  
      const isNavigatingDown = (from, to) => {
        return from === 'DefaultPage' && to !== 'DefaultPage'
      }
  
      const isNavigatingUp = (from, to) => {
        return from !== 'DefaultPage' && to === 'DefaultPage'
      }
  
      const onBeforeEnter = () => {
        isTransitioning.value = true
      }
  
      const onAfterEnter = () => {
        isTransitioning.value = false
      }
  
      // Track page changes for transition logic
      watch(currentPageComponent, (newPage, oldPage) => {
        previousPage.value = oldPage
      }, { immediate: true })
  
      return {
        currentPageComponent,
        pageKey,
        transitionName,
        isTransitioning,
        onBeforeEnter,
        onAfterEnter
      }
    }
  }
  </script>