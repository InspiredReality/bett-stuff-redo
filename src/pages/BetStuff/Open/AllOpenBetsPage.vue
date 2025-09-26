<template>
    <div class="all-open-bets-page">
      <div class="page-header">
        <h3>🌎 All Open Bets</h3>
        <div class="header-controls">
          <select v-model="sortBy" @change="sortBets" class="sort-select">
            <option value="newest">Newest First</option>
            <option value="ending-soon">Ending Soon</option>
            <option value="most-popular">Most Popular</option>
            <option value="highest-stakes">Highest Stakes</option>
          </select>
          <button @click="showFilters = !showFilters" class="filter-toggle">
            🔍 Filters
          </button>
        </div>
      </div>
  
      <!-- Advanced Filters -->
      <Transition name="slide-down">
        <div v-if="showFilters" class="filters-panel">
          <div class="filter-row">
            <label>
              <span>Category:</span>
              <select v-model="categoryFilter">
                <option value="">All Categories</option>
                <option value="sports">Sports</option>
                <option value="politics">Politics</option>
                <option value="entertainment">Entertainment</option>
                <option value="crypto">Cryptocurrency</option>
              </select>
            </label>
            
            <label>
              <span>Stake Range:</span>
              <div class="range-inputs">
                <input v-model.number="minStake" type="number" placeholder="Min $" />
                <input v-model.number="maxStake" type="number" placeholder="Max $" />
              </div>
            </label>
          </div>
          
          <div class="filter-row">
            <label>
              <input v-model="showOnlyJoinable" type="checkbox" />
              Only show bets I can join
            </label>
            <label>
              <input v-model="showFriendsBets" type="checkbox" />
              Only show friends' bets
            </label>
          </div>
        </div>
      </Transition>
  
      <div class="bets-summary">
        <div class="summary-card">
          <span class="summary-number">{{ filteredBets.length }}</span>
          <span class="summary-label">Available Bets</span>
        </div>
        <div class="summary-card">
          <span class="summary-number">${{ totalValue }}</span>
          <span class="summary-label">Total Pool</span>
        </div>
        <div class="summary-card">
          <span class="summary-number">{{ joinableBets }}</span>
          <span class="summary-label">Can Join</span>
        </div>
      </div>
  
      <div v-if="loading" class="loading">Discovering bets...</div>
      <div v-else-if="!filteredBets.length" class="empty-state">
        <div class="empty-icon">🔍</div>
        <h4>No Matching Bets</h4>
        <p>Try adjusting your filters or check back later for new bets.</p>
        <button @click="clearFilters" class="clear-filters-btn">Clear All Filters</button>
      </div>
  
      <div v-else class="all-bets-grid">
        <div 
          v-for="bet in filteredBets" 
          :key="bet.id" 
          :class="['community-bet-card', { 
            'friends-bet': bet.isFromFriend, 
            'trending': bet.isTrending,
            'ending-soon': bet.endingSoon 
          }]"
        >
          <div class="bet-badges">
            <span v-if="bet.isFromFriend" class="badge friend-badge">👥 Friend</span>
            <span v-if="bet.isTrending" class="badge trending-badge">🔥 Trending</span>
            <span v-if="bet.endingSoon" class="badge urgent-badge">⏰ Ending Soon</span>
          </div>
  
          <div class="bet-creator">
            <img :src="bet.creator.avatar" :alt="bet.creator.name" class="creator-avatar" />
            <div class="creator-info">
              <span class="creator-name">{{ bet.creator.name }}</span>
              <span class="creator-stats">{{ bet.creator.winRate }}% win rate</span>
            </div>
          </div>
  
          <div class="bet-content">
            <h4 class="bet-title">{{ bet.title }}</h4>
            <p class="bet-description">{{ bet.description }}</p>
            
            <div class="bet-meta">
              <span class="category-tag">{{ bet.category }}</span>
              <span class="deadline">{{ formatTimeLeft(bet.deadline) }}</span>
            </div>
          </div>
  
          <div class="bet-stats">
            <div class="stat-row">
              <div class="stat">
                <span class="stat-value">${{ bet.entryFee }}</span>
                <span class="stat-label">Entry Fee</span>
              </div>
              <div class="stat">
                <span class="stat-value">{{ bet.participants.length }}/{{ bet.maxParticipants }}</span>
                <span class="stat-label">Participants</span>
              </div>
              <div class="stat">
                <span class="stat-value">${{ bet.totalPool }}</span>
                <span class="stat-label">Total Pool</span>
              </div>
            </div>
            
            <div class="participation-progress">
              <div 
                class="progress-fill" 
                :style="{ width: (bet.participants.length / bet.maxParticipants) * 100 + '%' }"
              ></div>
            </div>
          </div>
  
          <div class="bet-actions">
            <button 
              v-if="canJoin(bet)" 
              @click="joinBet(bet)" 
              class="join-btn"
            >
              💰 Join for ${{ bet.entryFee }}
            </button>
            <button 
              v-else-if="bet.alreadyJoined" 
              disabled 
              class="joined-btn"
            >
              ✅ Already Joined
            </button>
            <button 
              v-else 
              disabled 
              class="full-btn"
            >
              🚫 Bet Full
            </button>
            
            <button @click="viewBetDetails(bet)" class="details-btn">
              📋 Details
            </button>
          </div>
        </div>
      </div>
  
      <!-- Load More Button -->
      <div v-if="hasMoreBets" class="load-more-container">
        <button @click="loadMoreBets" :disabled="loadingMore" class="load-more-btn">
          {{ loadingMore ? 'Loading...' : 'Load More Bets' }}
        </button>
      </div>
    </div>
  </template>
  
  <script>
  import { ref, computed, onMounted, watch } from 'vue'
  
  export default {
    name: 'AllOpenBetsPage',
    setup() {
      const allBets = ref([])
      const loading = ref(false)
      const loadingMore = ref(false)
      const currentPage = ref(1)
      const hasMoreBets = ref(true)
      
      // Filter controls
      const showFilters = ref(false)
      const sortBy = ref('newest')
      const categoryFilter = ref('')
      const minStake = ref('')
      const maxStake = ref('')
      const showOnlyJoinable = ref(false)
      const showFriendsBets = ref(false)
  
      const filteredBets = computed(() => {
        let filtered = [...allBets.value]
        
        // Category filter
        if (categoryFilter.value) {
          filtered = filtered.filter(bet => bet.category === categoryFilter.value)
        }
        
        // Stake range filter
        if (minStake.value) {
          filtered = filtered.filter(bet => bet.entryFee >= minStake.value)
        }
        if (maxStake.value) {
          filtered = filtered.filter(bet => bet.entryFee <= maxStake.value)
        }
        
        // Joinable filter
        if (showOnlyJoinable.value) {
          filtered = filtered.filter(bet => canJoin(bet))
        }
        
        // Friends filter
        if (showFriendsBets.value) {
          filtered = filtered.filter(bet => bet.isFromFriend)
        }
        
        // Sort
        switch (sortBy.value) {
          case 'ending-soon':
            filtered.sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
            break
          case 'most-popular':
            filtered.sort((a, b) => b.participants.length - a.participants.length)
            break
          case 'highest-stakes':
            filtered.sort((a, b) => b.totalPool - a.totalPool)
            break
          default: // newest
            filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        }
        
        return filtered
      })
  
      const totalValue = computed(() => {
        return filteredBets.value.reduce((sum, bet) => sum + bet.totalPool, 0)
      })
  
      const joinableBets = computed(() => {
        return filteredBets.value.filter(bet => canJoin(bet)).length
      })
  
      const loadBets = async (page = 1) => {
        if (page === 1) {
          loading.value = true
        } else {
          loadingMore.value = true
        }
        
        try {
          const response = await fetch(`/api/bets/open?page=${page}&limit=20`)
          const result = await response.json()
          
          if (page === 1) {
            allBets.value = result.bets
          } else {
            allBets.value.push(...result.bets)
          }
          
          hasMoreBets.value = result.hasMore
          currentPage.value = page
        } catch (error) {
          console.error('Failed to load bets:', error)
        } finally {
          loading.value = false
          loadingMore.value = false
        }
      }
  
      const loadMoreBets = () => {
        loadBets(currentPage.value + 1)
      }
  
      const sortBets = () => {
        // Sorting handled by computed property
      }
  
      const canJoin = (bet) => {
        return !bet.alreadyJoined && 
               bet.participants.length < bet.maxParticipants &&
               !bet.endingSoon
      }
  
      const joinBet = async (bet) => {
        try {
          const response = await fetch(`/api/bets/${bet.id}/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: bet.entryFee })
          })
          
          if (response.ok) {
            // Update the bet in our local state
            const betIndex = allBets.value.findIndex(b => b.id === bet.id)
            if (betIndex !== -1) {
              allBets.value[betIndex].alreadyJoined = true
              allBets.value[betIndex].participants.push({
                id: 'current-user',
                name: 'You',
                avatar: '/current-user-avatar.jpg'
              })
            }
          }
        } catch (error) {
          console.error('Failed to join bet:', error)
          alert('Failed to join bet. Please try again.')
        }
      }
  
      const viewBetDetails = (bet) => {
        // Navigate to detailed bet view
        console.log('Viewing details for bet:', bet.id)
      }
  
      const formatTimeLeft = (deadline) => {
        const now = new Date()
        const diff = new Date(deadline) - now
        const hours = Math.floor(diff / (1000 * 60 * 60))
        
        if (hours < 24) return `${hours}h left`
        const days = Math.floor(hours / 24)
        return `${days}d left`
      }
  
      const clearFilters = () => {
        categoryFilter.value = ''
        minStake.value = ''
        maxStake.value = ''
        showOnlyJoinable.value = false
        showFriendsBets.value = false
        sortBy.value = 'newest'
      }
  
      onMounted(() => {
        loadBets()
      })
  
      return {
        allBets,
        filteredBets,
        loading,
        loadingMore,
        hasMoreBets,
        showFilters,
        sortBy,
        categoryFilter,
        minStake,
        maxStake,
        showOnlyJoinable,
        showFriendsBets,
        totalValue,
        joinableBets,
        loadMoreBets,
        sortBets,
        canJoin,
        joinBet,
        viewBetDetails,
        formatTimeLeft,
        clearFilters
      }
    }
  }
  </script>
  
  <style scoped>
  .all-open-bets-page {
    padding: 1rem;
  }
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }
  
  .header-controls {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
  
  .sort-select {
    padding: 0.5rem;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 0.9rem;
  }
  
  .filter-toggle {
    padding: 0.5rem 1rem;
    border: 1px solid #007bff;
    background: transparent;
    color: #007bff;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.9rem;
  }
  
  .filters-panel {
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 8px;
    padding: 1rem;
    margin-bottom: 1rem;
  }
  
  .filter-row {
    display: flex;
    gap: 1rem;
    margin-bottom: 1rem;
    flex-wrap: wrap;
  }
  
  .filter-row:last-child {
    margin-bottom: 0;
  }
  
  .filter-row label {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.9rem;
  }
  
  .range-inputs {
    display: flex;
    gap: 0.5rem;
  }
  
  .range-inputs input {
    width: 80px;
    padding: 0.25rem;
    border: 1px solid #ddd;
    border-radius: 4px;
  }
  
  .bets-summary {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    margin-bottom: 1.5rem;
  }
  
  .summary-card {
    background: white;
    padding: 1rem;
    border-radius: 8px;
    text-align: center;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }
  
  .summary-number {
    display: block;
    font-size: 1.5rem;
    font-weight: bold;
    color: #333;
  }
  
  .summary-label {
    display: block;
    font-size: 0.8rem;
    color: #666;
    margin-top: 0.25rem;
  }
  
  .all-bets-grid {
    display: grid;
    gap: 1rem;
    margin-bottom: 2rem;
  }
  
  .community-bet-card {
    background: white;
    border-radius: 12px;
    padding: 1rem;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
  }
  
  .community-bet-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
  }
  
  .community-bet-card.friends-bet {
    border-left: 4px solid #28a745;
  }
  
  .community-bet-card.trending {
    border-left: 4px solid #ff6b35;
  }
  
  .community-bet-card.ending-soon {
    border-left: 4px solid #dc3545;
    animation: subtle-glow 2s infinite;
  }
  
  @keyframes subtle-glow {
    0%, 100% { box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    50% { box-shadow: 0 4px 16px rgba(220, 53, 69, 0.3); }
  }
  
  .bet-badges {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 1rem;
    flex-wrap: wrap;
  }
  
  .badge {
    padding: 0.25rem 0.5rem;
    border-radius: 12px;
    font-size: 0.7rem;
    font-weight: 500;
  }
  
  .friend-badge {
    background: #d4edda;
    color: #155724;
  }
  
  .trending-badge {
    background: #fff3cd;
    color: #856404;
  }
  
  .urgent-badge {
    background: #f8d7da;
    color: #721c24;
  }
  
  .bet-creator {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid #eee;
  }
  
  .creator-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
  }
  
  .creator-info {
    flex: 1;
  }
  
  .creator-name {
    display: block;
    font-weight: 600;
    color: #333;
    margin-bottom: 0.25rem;
  }
  
  .creator-stats {
    display: block;
    font-size: 0.8rem;
    color: #666;
  }
  
  .bet-content {
    margin-bottom: 1rem;
  }
  
  .bet-title {
    margin: 0 0 0.5rem 0;
    font-size: 1.1rem;
    color: #333;
    line-height: 1.3;
  }
  
  .bet-description {
    color: #666;
    margin: 0 0 0.75rem 0;
    font-size: 0.9rem;
    line-height: 1.4;
  }
  
  .bet-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .category-tag {
    background: #e9ecef;
    color: #495057;
    padding: 0.25rem 0.5rem;
    border-radius: 12px;
    font-size: 0.7rem;
    text-transform: uppercase;
    font-weight: 500;
  }
  
  .deadline {
    font-size: 0.8rem;
    color: #dc3545;
    font-weight: 500;
  }
  
  .bet-stats {
    background: #f8f9fa;
    padding: 1rem;
    border-radius: 8px;
    margin-bottom: 1rem;
  }
  
  .stat-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    margin-bottom: 0.75rem;
  }
  
  .stat {
    text-align: center;
  }
  
  .stat-value {
    display: block;
    font-weight: bold;
    color: #333;
    font-size: 1rem;
  }
  
  .stat-label {
    display: block;
    font-size: 0.7rem;
    color: #666;
    margin-top: 0.25rem;
  }
  
  .participation-progress {
    background: #dee2e6;
    height: 4px;
    border-radius: 2px;
    overflow: hidden;
  }
  
  .progress-fill {
    background: linear-gradient(90deg, #007bff 0%, #28a745 100%);
    height: 100%;
    transition: width 0.3s ease;
  }
  
  .bet-actions {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 0.5rem;
  }
  
  .join-btn {
    background: #28a745;
    color: white;
    border: none;
    padding: 0.75rem;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s;
  }
  
  .join-btn:hover {
    background: #218838;
  }
  
  .joined-btn {
    background: #6c757d;
    color: white;
    border: none;
    padding: 0.75rem;
    border-radius: 6px;
    font-weight: 500;
  }
  
  .full-btn {
    background: #dc3545;
    color: white;
    border: none;
    padding: 0.75rem;
    border-radius: 6px;
    font-weight: 500;
  }
  
  .details-btn {
    background: #007bff;
    color: white;
    border: none;
    padding: 0.75rem;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s;
  }
  
  .details-btn:hover {
    background: #0056b3;
  }
  
  .load-more-container {
    text-align: center;
  }
  
  .load-more-btn {
    background: #f8f9fa;
    border: 2px dashed #dee2e6;
    color: #6c757d;
    padding: 1rem 2rem;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s;
  }
  
  .load-more-btn:hover:not(:disabled) {
    background: #e9ecef;
    border-color: #adb5bd;
  }
  
  .load-more-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  .slide-down-enter-active, .slide-down-leave-active {
    transition: all 0.3s ease;
  }
  
  .slide-down-enter-from {
    transform: translateY(-100%);
    opacity: 0;
  }
  
  .slide-down-leave-to {
    transform: translateY(-100%);
    opacity: 0;
  }
  
  .loading, .empty-state {
    text-align: center;
    padding: 3rem 1rem;
  }
  
  .empty-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
  }
  
  .clear-filters-btn {
    background: #007bff;
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    margin-top: 1rem;
  }
  </style>