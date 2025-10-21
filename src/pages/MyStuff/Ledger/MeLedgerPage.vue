<template>
    <div class="me-ledger-page">
      <div class="ledger-header">
        <h3>💳 My Transaction History</h3>
        <div class="balance-card">
          <div class="balance-info">
            <span class="balance-label">Current Balance</span>
            <span class="balance-amount">${{ currentBalance }}</span>
          </div>
          <div class="balance-actions">
            <button @click="showAddFunds = true" class="add-funds-btn">
              + Add Funds
            </button>
            <button @click="showWithdraw = true" class="withdraw-btn">
              💸 Withdraw
            </button>
          </div>
        </div>
      </div>
  
      <div class="ledger-controls">
        <div class="time-filters">
          <button 
            v-for="period in timePeriods" 
            :key="period.value"
            @click="selectedPeriod = period.value; loadTransactions()"
            :class="['period-btn', { active: selectedPeriod === period.value }]"
          >
            {{ period.label }}
          </button>
        </div>
        
        <div class="type-filter">
          <select v-model="selectedType" @change="loadTransactions">
            <option value="">All Transactions</option>
            <option value="bet_placed">Bets Placed</option>
            <option value="bet_won">Winnings</option>
            <option value="bet_lost">Losses</option>
            <option value="deposit">Deposits</option>
            <option value="withdrawal">Withdrawals</option>
            <option value="refund">Refunds</option>
          </select>
        </div>
      </div>
  
      <div class="period-summary" v-if="periodSummary">
        <div class="summary-stats">
          <div class="summary-card positive">
            <div class="summary-icon">📈</div>
            <div class="summary-content">
              <span class="summary-value">+${{ periodSummary.totalIn }}</span>
              <span class="summary-label">Money In</span>
            </div>
          </div>
  
          <div class="summary-card negative">
            <div class="summary-icon">📉</div>
            <div class="summary-content">
              <span class="summary-value">-${{ periodSummary.totalOut }}</span>
              <span class="summary-label">Money Out</span>
            </div>
          </div>
  
          <div class="summary-card net" :class="{ positive: periodSummary.net >= 0, negative: periodSummary.net < 0 }">
            <div class="summary-icon">{{ periodSummary.net >= 0 ? '✅' : '❌' }}</div>
            <div class="summary-content">
              <span class="summary-value">{{ periodSummary.net >= 0 ? '+' : '' }}${{ periodSummary.net }}</span>
              <span class="summary-label">Net Change</span>
            </div>
          </div>
        </div>
      </div>
  
      <div v-if="loading" class="loading">
        <div class="loading-spinner"></div>
        <p>Loading transactions...</p>
      </div>
  
      <div v-else-if="!transactions.length" class="empty-state">
        <div class="empty-icon">📊</div>
        <h4>No Transactions Found</h4>
        <p>No transactions match your current filters. Try adjusting the time period or transaction type.</p>
      </div>
  
      <div v-else class="transactions-list">
        <div class="transactions-header">
          <h4>Transaction History</h4>
          <button @click="exportTransactions" class="export-btn">
            📄 Export CSV
          </button>
        </div>
  
        <div class="transaction-groups">
          <div v-for="group in groupedTransactions" :key="group.date" class="transaction-group">
            <div class="group-header">
              <span class="group-date">{{ formatGroupDate(group.date) }}</span>
              <span class="group-total" :class="{ positive: group.total >= 0, negative: group.total < 0 }">
                {{ group.total >= 0 ? '+' : '' }}${{ Math.abs(group.total) }}
              </span>
            </div>
  
            <div class="group-transactions">
              <div 
                v-for="transaction in group.transactions" 
                :key="transaction.id"
                :class="['transaction-item', transaction.type]"
              >
                <div class="transaction-icon">
                  {{ getTransactionIcon(transaction.type) }}
                </div>
  
                <div class="transaction-details">
                  <div class="transaction-description">
                    {{ transaction.description }}
                  </div>
                  <div class="transaction-meta">
                    <span class="transaction-time">{{ formatTime(transaction.created_at) }}</span>
                    <span v-if="transaction.bet_id" class="transaction-bet">
                      Bet #{{ transaction.bet_id }}
                    </span>
                  </div>
                </div>
  
                <div class="transaction-amount" :class="getAmountClass(transaction.type)">
                  <span class="amount">{{ formatAmount(transaction.amount) }}</span>
                  <span class="balance">Balance: ${{ transaction.balance_after }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
  
        <!-- Load More -->
        <div v-if="hasMoreTransactions" class="load-more-container">
          <button @click="loadMoreTransactions" :disabled="loadingMore" class="load-more-btn">
            {{ loadingMore ? 'Loading...' : 'Load More Transactions' }}
          </button>
        </div>
      </div>
  
      <!-- Add Funds Modal -->
      <div v-if="showAddFunds" class="modal-overlay" @click="showAddFunds = false">
        <div class="modal" @click.stop>
          <h3>💳 Add Funds</h3>
          <div class="quick-amounts">
            <button 
              v-for="amount in [25, 50, 100, 250]" 
              :key="amount"
              @click="fundAmount = amount"
              :class="['quick-amount', { active: fundAmount === amount }]"
            >
              ${{ amount }}
            </button>
          </div>
          <div class="form-group">
            <label>Amount</label>
            <div class="amount-input">
              <span class="currency">$</span>
              <input 
                v-model.number="fundAmount" 
                type="number" 
                min="1" 
                max="10000"
                placeholder="Enter amount"
              />
            </div>
          </div>
          <div class="form-group">
            <label>Payment Method</label>
            <select v-model="paymentMethod">
              <option value="card">Credit Card</option>
              <option value="bank">Bank Transfer</option>
              <option value="paypal">PayPal</option>
            </select>
          </div>
          <div class="modal-actions">
            <button @click="showAddFunds = false">Cancel</button>
            <button @click="addFunds" :disabled="!fundAmount || fundAmount < 1">
              Add ${{ fundAmount || 0 }}
            </button>
          </div>
        </div>
      </div>
  
      <!-- Withdraw Modal -->
      <div v-if="showWithdraw" class="modal-overlay" @click="showWithdraw = false">
        <div class="modal" @click.stop>
          <h3>💸 Withdraw Funds</h3>
          <div class="withdraw-info">
            <p>Available Balance: <strong>${{ currentBalance }}</strong></p>
            <p class="withdraw-note">Withdrawals typically take 2-3 business days to process.</p>
          </div>
          <div class="form-group">
            <label>Amount</label>
            <div class="amount-input">
              <span class="currency">$</span>
              <input 
                v-model.number="withdrawAmount" 
                type="number" 
                :min="1" 
                :max="currentBalance"
                placeholder="Enter amount"
              />
            </div>
          </div>
          <div class="form-group">
            <label>Withdrawal Method</label>
            <select v-model="withdrawMethod">
              <option value="bank">Bank Transfer</option>
              <option value="paypal">PayPal</option>
              <option value="check">Check</option>
            </select>
          </div>
          <div class="modal-actions">
            <button @click="showWithdraw = false">Cancel</button>
            <button 
              @click="withdrawFunds" 
              :disabled="!withdrawAmount || withdrawAmount < 1 || withdrawAmount > currentBalance"
            >
              Withdraw ${{ withdrawAmount || 0 }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { ref, computed, onMounted } from 'vue'
  
  export default {
    name: 'MeLedgerPage',
    setup() {
      const transactions = ref([])
      const loading = ref(false)
      const loadingMore = ref(false)
      const hasMoreTransactions = ref(true)
      const currentPage = ref(1)
      const currentBalance = ref(0)
      const periodSummary = ref(null)
      
      const selectedPeriod = ref('month')
      const selectedType = ref('')
      
      const showAddFunds = ref(false)
      const showWithdraw = ref(false)
      const fundAmount = ref(50)
      const withdrawAmount = ref('')
      const paymentMethod = ref('card')
      const withdrawMethod = ref('bank')
  
      const timePeriods = [
        { label: 'This Week', value: 'week' },
        { label: 'This Month', value: 'month' },
        { label: 'Last 3 Months', value: '3months' },
        { label: 'This Year', value: 'year' },
        { label: 'All Time', value: 'all' }
      ]
  
      const groupedTransactions = computed(() => {
        const groups = {}
        
        transactions.value.forEach(transaction => {
          const date = new Date(transaction.created_at).toDateString()
          
          if (!groups[date]) {
            groups[date] = {
              date,
              transactions: [],
              total: 0
            }
          }
          
          groups[date].transactions.push(transaction)
          groups[date].total += transaction.amount
        })
        
        return Object.values(groups).sort((a, b) => new Date(b.date) - new Date(a.date))
      })
  
      const loadTransactions = async (page = 1) => {
        if (page === 1) {
          loading.value = true
          transactions.value = []
        } else {
          loadingMore.value = true
        }
        
        try {
          const params = new URLSearchParams({
            page: page.toString(),
            period: selectedPeriod.value,
            type: selectedType.value,
            limit: '20'
          })
          
          const response = await fetch(`/api/user/transactions?${params}`)
          const data = await response.json()
          
          if (page === 1) {
            transactions.value = data.transactions
            currentBalance.value = data.currentBalance
            periodSummary.value = data.periodSummary
          } else {
            transactions.value.push(...data.transactions)
          }
          
          hasMoreTransactions.value = data.hasMore
          currentPage.value = page
        } catch (error) {
          console.error('Failed to load transactions:', error)
          
          // Mock data for demo
          if (page === 1) {
            mockTransactionData()
          }
        } finally {
          loading.value = false
          loadingMore.value = false
        }
      }
  
      const mockTransactionData = () => {
        currentBalance.value = 1847.50
        periodSummary.value = {
          totalIn: 650,
          totalOut: 425,
          net: 225
        }
        
        transactions.value = [
          {
            id: 1,
            type: 'bet_won',
            amount: 150,
            balance_after: 1847.50,
            description: 'Won bet: "Chiefs vs Bills"',
            bet_id: 'BT001',
            created_at: '2024-01-12T15:30:00Z'
          },
          {
            id: 2,
            type: 'bet_placed',
            amount: -50,
            balance_after: 1697.50,
            description: 'Joined bet: "Super Bowl MVP"',
            bet_id: 'BT002',
            created_at: '2024-01-11T09:15:00Z'
          },
          {
            id: 3,
            type: 'deposit',
            amount: 200,
            balance_after: 1747.50,
            description: 'Added funds via Credit Card',
            created_at: '2024-01-10T14:22:00Z'
          },
          {
            id: 4,
            type: 'bet_lost',
            amount: -25,
            balance_after: 1547.50,
            description: 'Lost bet: "Lakers vs Warriors"',
            bet_id: 'BT003',
            created_at: '2024-01-09T20:45:00Z'
          }
        ]
      }
  
      const loadMoreTransactions = () => {
        loadTransactions(currentPage.value + 1)
      }
  
      const getTransactionIcon = (type) => {
        const icons = {
          bet_placed: '🎯',
          bet_won: '🏆',
          bet_lost: '💔',
          deposit: '💳',
          withdrawal: '💸',
          refund: '🔄'
        }
        return icons[type] || '📄'
      }
  
      const getAmountClass = (type) => {
        if (['bet_won', 'deposit', 'refund'].includes(type)) return 'positive'
        if (['bet_placed', 'bet_lost', 'withdrawal'].includes(type)) return 'negative'
        return 'neutral'
      }
  
      const formatAmount = (amount) => {
        const absAmount = Math.abs(amount)
        const sign = amount >= 0 ? '+' : '-'
        return `${sign}${absAmount.toFixed(2)}`
      }
  
      const formatGroupDate = (dateString) => {
        const date = new Date(dateString)
        const today = new Date()
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)
        
        if (date.toDateString() === today.toDateString()) return 'Today'
        if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
        
        return date.toLocaleDateString('en-US', { 
          weekday: 'long',
          month: 'short', 
          day: 'numeric' 
        })
      }
  
      const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('en-US', { 
          hour: 'numeric',
          minute: '2-digit',
          hour12: true 
        })
      }
  
      const addFunds = async () => {
        try {
          const response = await fetch('/api/user/deposit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: fundAmount.value,
              paymentMethod: paymentMethod.value
            })
          })
          
          if (response.ok) {
            showAddFunds.value = false
            loadTransactions() // Refresh transactions
          }
        } catch (error) {
          console.error('Failed to add funds:', error)
        }
      }
  
      const withdrawFunds = async () => {
        try {
          const response = await fetch('/api/user/withdraw', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: withdrawAmount.value,
              method: withdrawMethod.value
            })
          })
          
          if (response.ok) {
            showWithdraw.value = false
            loadTransactions() // Refresh transactions
          }
        } catch (error) {
          console.error('Failed to withdraw funds:', error)
        }
      }
  
      const exportTransactions = async () => {
        try {
          const params = new URLSearchParams({
            period: selectedPeriod.value,
            type: selectedType.value,
            format: 'csv'
          })
          
          const response = await fetch(`/api/user/transactions/export?${params}`)
          
          if (response.ok) {
            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `transactions-${selectedPeriod.value}.csv`
            a.click()
            window.URL.revokeObjectURL(url)
          }
        } catch (error) {
          console.error('Failed to export transactions:', error)
        }
      }
  
      onMounted(() => {
        loadTransactions()
      })
  
      return {
        transactions,
        loading,# Missing Page Components
  
  ## My Stuff Pages
  
  ### 1. `src/pages/MyStuff/Account/ProfilePage.vue`
  ```vue
  <template>
    <div class="profile-page">
      <div class="profile-header">
        <div class="avatar-section">
          <div class="avatar-container">
            <img :src="profile.avatar" :alt="profile.name" class="profile-avatar" />
            <button @click="showAvatarUpload = true" class="avatar-edit-btn">
              📷
            </button>
          </div>
          <div class="profile-info">
            <h2>{{ profile.name }}</h2>
            <p class="username">@{{ profile.username }}</p>
            <p class="member-since">Member since {{ formatDate(profile.joinDate) }}</p>
          </div>
        </div>
        
        <div class="profile-stats">
          <div class="stat-item">
            <span class="stat-value">{{ profile.totalBets }}</span>
            <span class="stat-label">Total Bets</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ profile.winRate }}%</span>
            <span class="stat-label">Win Rate</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${{ profile.totalWinnings }}</span>
            <span class="stat-label">Total Winnings</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">#{{ profile.leagueRank }}</span>
            <span class="stat-label">League Rank</span>
          </div>
        </div>
      </div>
  
      <div class="profile-sections">
        <div class="section">
          <h3>🏆 Achievements</h3>
          <div class="achievements-grid">
            <div 
              v-for="achievement in profile.achievements" 
              :key="achievement.id"
              :class="['achievement-badge', { unlocked: achievement.unlocked }]"
            >
              <div class="achievement-icon">{{ achievement.icon }}</div>
              <div class="achievement-info">
                <div class="achievement-name">{{ achievement.name }}</div>
                <div class="achievement-description">{{ achievement.description }}</div>
                <div v-if="achievement.unlocked" class="achievement-date">
                  Unlocked {{ formatDate(achievement.unlockedAt) }}
                </div>
              </div>
            </div>
          </div>
        </div>
  
        <div class="section">
          <h3>📊 Recent Activity</h3>
          <div class="activity-feed">
            <div 
              v-for="activity in profile.recentActivity" 
              :key="activity.id"
              class="activity-item"
            >
              <div class="activity-icon">{{ activity.icon }}</div>
              <div class="activity-content">
                <p class="activity-text">{{ activity.text }}</p>
                <span class="activity-time">{{ formatTimeAgo(activity.timestamp) }}</span>
              </div>
              <div v-if="activity.amount" class="activity-amount" :class="activity.type">
                {{ activity.amount > 0 ? '+' : '' }}${{ activity.amount }}
              </div>
            </div>
          </div>
        </div>
  
        <div class="section">
          <h3>🎯 Betting Patterns</h3>
          <div class="patterns-grid">
            <div class="pattern-card">
              <h4>Favorite Categories</h4>
              <div class="category-list">
                <div 
                  v-for="category in profile.favoriteCategories" 
                  :key="category.name"
                  class="category-item"
                >
                  <span class="category-name">{{ category.name }}</span>
                  <span class="category-percentage">{{ category.percentage }}%</span>
                </div>
              </div>
            </div>
  
            <div class="pattern-card">
              <h4>Best Days</h4>
              <div class="day-stats">
                <div 
                  v-for="day in profile.bestDays" 
                  :key="day.day"
                  class="day-item"
                >
                  <span class="day-name">{{ day.day }}</span>
                  <span class="day-winrate">{{ day.winRate }}% win rate</span>
                </div>
              </div>
            </div>
  
            <div class="pattern-card">
              <h4>Average Bet Size</h4>
              <div class="bet-size-chart">
                <div class="size-stat">
                  <span class="size-value">${{ profile.avgBetSize }}</span>
                  <span class="size-trend" :class="{ positive: profile.betSizeTrend > 0 }">
                    {{ profile.betSizeTrend > 0 ? '↗' : '↘' }} {{ Math.abs(profile.betSizeTrend) }}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  
      <!-- Avatar Upload Modal -->
      <div v-if="showAvatarUpload" class="modal-overlay" @click="showAvatarUpload = false">
        <div class="modal" @click.stop>
          <h3>Update Profile Picture</h3>
          <div class="upload-area">
            <input 
              type="file" 
              ref="fileInput" 
              @change="handleAvatarUpload" 
              accept="image/*"
              style="display: none"
            />
            <button @click="$refs.fileInput.click()" class="upload-btn">
              Choose Image
            </button>
            <p>or drag and drop an image here</p>
          </div>
          <div class="modal-actions">
            <button @click="showAvatarUpload = false">Cancel</button>
            <button @click="saveAvatar" :disabled="!newAvatar">Save</button>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { ref, onMounted } from 'vue'
  
  export default {
    name: 'ProfilePage',
    setup() {
      const profile = ref({})
      const showAvatarUpload = ref(false)
      const newAvatar = ref(null)
      
      const loadProfile = async () => {
        try {
          const response = await fetch('/api/user/profile')
          profile.value = await response.json()
        } catch (error) {
          console.error('Failed to load profile:', error)
          // Mock data for demo
          profile.value = {
            name: 'John Smith',
            username: 'johnsmith23',
            avatar: '/avatars/john.jpg',
            joinDate: '2023-01-15',
            totalBets: 147,
            winRate: 68.2,
            totalWinnings: 2340.50,
            leagueRank: 3,
            avgBetSize: 75.25,
            betSizeTrend: 12.5,
            achievements: [
              {
                id: 1,
                name: 'First Blood',
                description: 'Won your first bet',
                icon: '🎯',
                unlocked: true,
                unlockedAt: '2023-01-20'
              },
              {
                id: 2,
                name: 'Hot Streak',
                description: 'Win 5 bets in a row',
                icon: '🔥',
                unlocked: true,
                unlockedAt: '2023-03-15'
              },
              {
                id: 3,
                name: 'High Roller',
                description: 'Place a bet over $500',
                icon: '💎',
                unlocked: false
              }
            ],
            recentActivity: [
              {
                id: 1,
                icon: '✅',
                text: 'Won bet: "Chiefs vs Bills"',
                timestamp: '2024-01-12T15:30:00Z',
                amount: 150,
                type: 'win'
              },
              {
                id: 2,
                icon: '🎯',
                text: 'Joined bet: "Super Bowl MVP"',
                timestamp: '2024-01-11T09:15:00Z',
                amount: -50,
                type: 'bet'
              }
            ],
            favoriteCategories: [
              { name: 'Sports', percentage: 65 },
              { name: 'Politics', percentage: 20 },
              { name: 'Entertainment', percentage: 15 }
            ],
            bestDays: [
              { day: 'Sunday', winRate: 75 },
              { day: 'Friday', winRate: 72 },
              { day: 'Saturday', winRate: 68 }
            ]
          }
        }
      }
  
      const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long' 
        })
      }
  
      const formatTimeAgo = (timestamp) => {
        const now = new Date()
        const time = new Date(timestamp)
        const diffInHours = Math.floor((now - time) / (1000 * 60 * 60))
        
        if (diffInHours < 24) return `${diffInHours}h ago`
        const diffInDays = Math.floor(diffInHours / 24)
        return `${diffInDays}d ago`
      }
  
      const handleAvatarUpload = (event) => {
        const file = event.target.files[0]
        if (file) {
          newAvatar.value = file
        }
      }
  
      const saveAvatar = async () => {
        if (!newAvatar.value) return
        
        const formData = new FormData()
        formData.append('avatar', newAvatar.value)
        
        try {
          const response = await fetch('/api/user/avatar', {
            method: 'POST',
            body: formData
          })
          
          if (response.ok) {
            const result = await response.json()
            profile.value.avatar = result.avatarUrl
            showAvatarUpload.value = false
            newAvatar.value = null
          }
        } catch (error) {
          console.error('Failed to upload avatar:', error)
        }
      }
  
      onMounted(() => {
        loadProfile()
      })
  
      return {
        profile,
        showAvatarUpload,
        newAvatar,
        formatDate,
        formatTimeAgo,
        handleAvatarUpload,
        saveAvatar
      }
    }
  }
  </script>
  
  <style scoped>
  .profile-page {
    padding: 1rem;
  }
  
  .profile-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 2rem;
    border-radius: 16px;
    margin-bottom: 2rem;
  }
  
  .avatar-section {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    margin-bottom: 2rem;
  }
  
  .avatar-container {
    position: relative;
  }
  
  .profile-avatar {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    border: 4px solid rgba(255,255,255,0.3);
    object-fit: cover;
  }
  
  .avatar-edit-btn {
    position: absolute;
    bottom: 0;
    right: 0;
    background: rgba(255,255,255,0.9);
    border: none;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    cursor: pointer;
    font-size: 0.8rem;
  }
  
  .profile-info h2 {
    margin: 0 0 0.5rem 0;
    font-size: 2rem;
  }
  
  .username {
    opacity: 0.8;
    margin: 0 0 0.5rem 0;
    font-size: 1.1rem;
  }
  
  .member-since {
    opacity: 0.7;
    margin: 0;
    font-size: 0.9rem;
  }
  
  .profile-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
  }
  
  .stat-item {
    text-align: center;
    background: rgba(255,255,255,0.15);
    padding: 1rem;
    border-radius: 12px;
    backdrop-filter: blur(10px);
  }
  
  .stat-value {
    display: block;
    font-size: 1.5rem;
    font-weight: bold;
    margin-bottom: 0.25rem;
  }
  
  .stat-label {
    display: block;
    opacity: 0.8;
    font-size: 0.9rem;
  }
  
  .section {
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    margin-bottom: 1.5rem;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }
  
  .section h3 {
    margin: 0 0 1.5rem 0;
    color: #333;
  }
  
  .achievements-grid {
    display: grid;
    gap: 1rem;
  }
  
  .achievement-badge {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    border-radius: 8px;
    transition: all 0.3s ease;
  }
  
  .achievement-badge.unlocked {
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    border-left: 4px solid #28a745;
  }
  
  .achievement-badge:not(.unlocked) {
    background: #f8f9fa;
    opacity: 0.6;
    border-left: 4px solid #dee2e6;
  }
  
  .achievement-icon {
    font-size: 2rem;
    width: 48px;
    text-align: center;
  }
  
  .achievement-info {
    flex: 1;
  }
  
  .achievement-name {
    font-weight: 600;
    color: #333;
    margin-bottom: 0.25rem;
  }
  
  .achievement-description {
    color: #666;
    font-size: 0.9rem;
    margin-bottom: 0.25rem;
  }
  
  .achievement-date {
    color: #28a745;
    font-size: 0.8rem;
    font-weight: 500;
  }
  
  .activity-feed {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  
  .activity-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background: #f8f9fa;
    border-radius: 8px;
  }
  
  .activity-icon {
    font-size: 1.5rem;
    width: 40px;
    text-align: center;
  }
  
  .activity-content {
    flex: 1;
  }
  
  .activity-text {
    margin: 0 0 0.25rem 0;
    color: #333;
  }
  
  .activity-time {
    color: #666;
    font-size: 0.8rem;
  }
  
  .activity-amount {
    font-weight: bold;
    font-size: 1.1rem;
  }
  
  .activity-amount.win {
    color: #28a745;
  }
  
  .activity-amount.bet {
    color: #dc3545;
  }
  
  .patterns-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1rem;
  }
  
  .pattern-card {
    background: #f8f9fa;
    padding: 1rem;
    border-radius: 8px;
  }
  
  .pattern-card h4 {
    margin: 0 0 1rem 0;
    color: #333;
  }
  
  .category-list, .day-stats {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .category-item, .day-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem;
    background: white;
    border-radius: 6px;
  }
  
  .category-name, .day-name {
    font-weight: 500;
    color: #333;
  }
  
  .category-percentage, .day-winrate {
    color: #007bff;
    font-weight: 600;
  }
  
  .size-stat {
    text-align: center;
  }
  
  .size-value {
    display: block;
    font-size: 2rem;
    font-weight: bold;
    color: #333;
    margin-bottom: 0.5rem;
  }
  
  .size-trend {
    color: #dc3545;
    font-weight: 600;
  }
  
  .size-trend.positive {
    color: #28a745;
  }
  
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }
  
  .modal {
    background: white;
    padding: 2rem;
    border-radius: 12px;
    width: 90%;
    max-width: 400px;
  }
  
  .upload-area {
    text-align: center;
    padding: 2rem;
    border: 2px dashed #dee2e6;
    border-radius: 8px;
    margin: 1rem 0;
  }
  
  .upload-btn {
    background: #007bff;
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    cursor: pointer;
    margin-bottom: 1rem;
  }
  
  .modal-actions {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
  }
  
  .modal-actions button {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  }
  
  .modal-actions button:first-child {
    background: #6c757d;
    color: white;
  }
  
  .modal-actions button:last-child {
    background: #007bff;
    color: white;
  }
  
  .modal-actions button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  </style>