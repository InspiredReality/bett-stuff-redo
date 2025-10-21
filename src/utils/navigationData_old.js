export const navigationData = {
    'My Stuff': [
      { 
        name: 'Account', 
        filters: ['Profile', 'Settings'],
        description: 'Manage your profile and account settings'
      },
      { 
        name: 'Ledger', 
        filters: ['Me', 'All'],
        description: 'View transaction history and balances'
      },
      { 
        name: 'History', 
        filters: ['Me', 'All'],
        description: 'Browse your betting history and statistics'
      }
    ],
    'Bet Stuff': [
      { 
        name: 'Open', 
        filters: ['Mine', 'All'],
        description: 'View and manage open betting opportunities'
      },
      { 
        name: 'Live', 
        filters: ['Mine', 'All'],
        description: 'Follow live bets and real-time updates'
      },
      { 
        name: 'Done', 
        filters: ['Mine', 'All'],
        description: 'Review completed bets and results'
      }
    ],
    'League Stuff': [
      { 
        name: 'Stats', 
        filters: ['Week', 'Season', 'All Time'],
        description: 'Analyze performance and league statistics'
      },
      { 
        name: 'Maps', 
        filters: ['2025', '2024', '2023'],
        description: 'Explore interactive betting maps by year'
      },
      { 
        name: 'Chats', 
        filters: ['Board', 'Parlays', 'Dues'],
        description: 'Participate in league discussions and chat rooms'
      }
    ]
  }
  
  // Page metadata for advanced features
  export const pageMetadata = {
    'My Stuff': {
      'Account': {
        'Profile': { 
          title: 'My Profile',
          icon: '👤',
          requiresAuth: true,
          preloadData: ['user-profile', 'user-stats']
        },
        'Settings': { 
          title: 'Account Settings',
          icon: '⚙️',
          requiresAuth: true,
          preloadData: ['user-settings', 'notification-preferences']
        }
      },
      'Ledger': {
        'Me': { 
          title: 'My Transactions',
          icon: '💳',
          requiresAuth: true,
          preloadData: ['user-transactions'],
          realtime: false
        },
        'All': { 
          title: 'All Transactions',
          icon: '🌐',
          requiresAuth: true,
          preloadData: ['all-transactions'],
          realtime: true
        }
      },
      'History': {
        'Me': { 
          title: 'My Betting History',
          icon: '📊',
          requiresAuth: true,
          preloadData: ['user-betting-history']
        },
        'All': { 
          title: 'League Betting History',
          icon: '🏆',
          requiresAuth: true,
          preloadData: ['league-betting-history']
        }
      }
    },
    'Bet Stuff': {
      'Open': {
        'Mine': { 
          title: 'My Open Bets',
          icon: '🎯',
          requiresAuth: true,
          preloadData: ['user-open-bets'],
          realtime: true
        },
        'All': { 
          title: 'All Open Bets',
          icon: '🌎',
          preloadData: ['all-open-bets'],
          realtime: true,
          infiniteScroll: true
        }
      },
      'Live': {
        'Mine': { 
          title: 'My Live Bets',
          icon: '🔴',
          requiresAuth: true,
          preloadData: ['user-live-bets'],
          realtime: true,
          refreshInterval: 5000
        },
        'All': { 
          title: 'All Live Bets',
          icon: '📺',
          preloadData: ['all-live-bets'],
          realtime: true,
          refreshInterval: 5000
        }
      },
      'Done': {
        'Mine': { 
          title: 'My Completed Bets',
          icon: '✅',
          requiresAuth: true,
          preloadData: ['user-completed-bets'],
          infiniteScroll: true
        },
        'All': { 
          title: 'All Completed Bets',
          icon: '🏁',
          preloadData: ['all-completed-bets'],
          infiniteScroll: true
        }
      }
    },
    'League Stuff': {
      'Stats': {
        'Week': { 
          title: 'Weekly Statistics',
          icon: '📊',
          preloadData: ['week-stats', 'week-rankings'],
          refreshInterval: 30000
        },
        'Season': { 
          title: 'Season Statistics',
          icon: '🏟️',
          preloadData: ['season-stats', 'season-rankings']
        },
        'All Time': { 
          title: 'All-Time Statistics',
          icon: '🌟',
          preloadData: ['alltime-stats', 'hall-of-fame']
        }
      },
      'Maps': {
        '2025': { 
          title: '2025 Betting Map',
          icon: '🗺️',
          preloadData: ['2025-map-data', 'current-locations']
        },
        '2024': { 
          title: '2024 Betting Map',
          icon: '🗺️',
          preloadData: ['2024-map-data', 'historical-locations']
        },
        '2023': { 
          title: '2023 Betting Map',
          icon: '🗺️',
          preloadData: ['2023-map-data', 'archived-locations']
        }
      },
      'Chats': {
        'Board': { 
          title: 'General Discussion',
          icon: '💬',
          requiresAuth: true,
          preloadData: ['board-messages'],
          realtime: true
        },
        'Parlays': { 
          title: 'Parlay Chat',
          icon: '🎰',
          requiresAuth: true,
          preloadData: ['parlay-messages'],
          realtime: true
        },
        'Dues': { 
          title: 'League Dues',
          icon: '💰',
          requiresAuth: true,
          preloadData: ['dues-messages', 'payment-status'],
          realtime: true
        }
      }
    }
  }