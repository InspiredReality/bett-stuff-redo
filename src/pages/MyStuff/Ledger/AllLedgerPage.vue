<template>
    <div class="all-ledger-page">
      <div class="ledger-header">
        <h3>🌐 League Transaction Activity</h3>
        <p class="header-subtitle">View all league members' transaction activity and trends</p>
      </div>
  
      <div class="league-overview">
        <div class="overview-stats">
          <div class="stat-card">
            <div class="stat-icon">💰</div>
            <div class="stat-content">
              <span class="stat-value">${{ leagueStats.totalVolume }}</span>
              <span class="stat-label">Total Volume Today</span>
            </div>
          </div>
  
          <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-content">
              <span class="stat-value">{{ leagueStats.activeUsers }}</span>
              <span class="stat-label">Active Users</span>
            </div>
          </div>
  
          <div class="stat-card">
            <div class="stat-icon">🎯</div>
            <div class="stat-content">
              <span class="stat-value">{{ leagueStats.activeBets }}</span>
              <span class="stat-label">Active Bets</span>
            </div>
          </div>
  
          <div class="stat-card">
            <div class="stat-icon">🏆</div>
            <div class="stat-content">
              <span class="stat-value">${{ leagueStats.biggestWin }}</span>
              <span class="stat-label">Biggest Win Today</span>
            </div>
          </div>
        </div>
      </div>
  
      <div class="activity-filters">
        <div class="filter-group">
          <label>Time Period:</label>
          <select v-model="selectedPeriod" @change="loadActivity">
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
  
        <div class="filter-group">
          <label>Activity Type:</label>
          <select v-model="selectedType" @change="loadActivity">
            <option value="">All Activity</option>
            <option value="bets">Betting Activity</option>
            <option value="winnings">Winnings</option>
            <option value="deposits">Deposits</option>
          </select>
        </div>
  
        <div class="filter-group">
          <label>Minimum Amount:</label>
          <select v-model="minAmount" @change="loadActivity">
            <option value="0">Any Amount</option>
            <option value="50">$50+</option>
            <option value="100">$100+</option>
            <option value="250">$250+</option>
          </select>
        </div>
      </div>
  
      <div class="activity-sections">
        <!-- Top Movers -->
        <div class="section">
          <h4>📈 Top Movers</h4>
          <div class="top-movers">
            <div 
              v-for="(mover, index) in topMovers" 
              :key="mover.userId"
              class="mover-item"
            >
              <div class="mover-rank">{{ index + 1 }}</div>
              <img :src="mover.avatar" :alt="mover.name" class="mover-avatar" />
              <div class="mover-info">
                <span class="mover-name">{{ mover.name }}</span>
                <span class="mover-activity">{{ mover.activityCount }} transactions</span>
              </div>
              <div class="mover-amount" :class="{ positive: mover.netChange >= 0, negative: mover.netChange < 0 }">
                {{ mover.netChange >= 0 ? '+' : '' }}${{ Math.abs(mover.netChange) }}
              </div>
            </div>
          </div>
        </div>
  
        <!-- Live Activity Feed -->
        <div class="section">
          <div class="section-header">
            <h4>📡 Live Activity Feed</h4>
            <div class="live-indicator">
              <span class="live-dot"></span>
              <span>LIVE</span>
            </div>
          </div>
  
          <div v-if="loading" class="loading">
            <div class="loading-spinner"></div>
            <p>Loading activity...</p>
          </div>
  
          <div v-else-if="!activities.length" class="empty-state">
            <div class="empty-icon">📊</div>
            <h4>No Activity Found</h4>
            <p>No transactions match your current filters.</p>
          </div>
  
          <div v-else class="activity-feed">
            <div 
              v-for="activity in activities" 
              :key="activity.id"
              :class="['activity-item', activity.type]"
            >
              <div class="activity-avatar">
                <img :src="activity.user.avatar" :alt="activity.user.name" />
              </div>
  
              <div class="activity-content">
                <div class="activity-header">
                  <span class="activity-user">{{ activity.user.name }}</span>
                  <span class="activity-time">{{ formatTimeAgo(activity.timestamp) }}</span>
                </div>
  
                <div class="activity-description">
                  {{ getActivityDescription(activity) }}
                </div>
  
                <div v-if="activity.bet" class="activity-bet-info">
                  <span class="bet-title">{{ activity.bet.title }}</span>
                  <span class="bet-participants">{{ activity.bet.participants }} participants</span>
                </div>
              </div>
  
              <div class="activity-amount" :class="getAmountClass(activity.type)">
                <span class="amount">{{ formatAmount(activity.amount) }}</span>
                <div v-if="activity.type === 'bet_won'" class="win-streak">
                  🔥 {{ activity.winStreak }}x streak
                </div>
              </div>
            </div>
  
            <!-- Load More -->
            <div v-if="hasMoreActivity" class="load-more-container">
              <button @click="loadMoreActivity" :disabled="loadingMore" class="load-more-btn">
                {{ loadingMore ? 'Loading...' : 'Load More Activity' }}
              </button>
            </div>
          </div>
        </div>
  
        <!-- Volume Chart -->
        <div class="section">
          <h4>📊 Transaction Volume</h4>
          <div class="volume-chart">
            <div class="chart-container">
              <div 
                v-for="hour in volumeChart" 
                :key="hour.time"
                class="chart-bar"
                :style="{ height: getBarHeight(hour.volume) + '%' }"
                :title="`${hour.time}: ${hour.volume}`"
              >
                <div class="bar-value">${{ hour.volume > 1000 ? (hour.volume/1000).toFixed(1) + 'k' : hour.volume }}</div>
              </div>
            </div>
            <div class="chart-labels">
              <span v-for="hour in volumeChart" :key="hour.time" class="chart-label">
                {{ hour.time }}
              </span>
            </div>
          </div>
        </div>
  
        <!-- Recent Big Wins -->
        <div class="section">
          <h4>🏆 Recent Big Wins</h4>
          <div class="big-wins">
            <div 
              v-for="win in bigWins" 
              :key="win.id"
              class="win-item"
            >
              <div class="win-user">
                <img :src="win.user.avatar" :alt="win.user.name" class="win-avatar" />
                <div class="win-info">
                  <span class="win-name">{{ win.user.name }}</span>
                  <span class="win-time">{{ formatTimeAgo(win.timestamp) }}</span>
                </div>
              </div>
  
              <div class="win-details">
                <div class="win-bet">{{ win.bet.title }}</div>
                <div class="win-odds">{{ win.odds }}x odds</div>
              </div>
  
              <div class="win-amount">
                <span class="amount">+${{ win.amount }}</span>
                <span class="return">{{ win.returnMultiplier }}x return</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { ref, computed, onMounted, onUnmounted } from 'vue'
  
  export default {
    name: 'AllLedgerPage',
    setup() {
      const activities = ref([])
      const topMovers = ref([])
      const bigWins = ref([])
      const volumeChart = ref([])
      const leagueStats = ref({})
      const loading = ref(false)
      const loadingMore = ref(false)
      const hasMoreActivity = ref(true)
      const currentPage = ref(1)
      
      const selectedPeriod = ref('today')
      const selectedType = ref('')
      const minAmount = ref('0')
      
      let websocket = null
  
      const loadActivity = async (page = 1) => {
        if (page === 1) {
          loading.value = true
          activities.value = []
        } else {
          loadingMore.value = true
        }
  
        try {
          const params = new URLSearchParams({
            page: page.toString(),
            period: selectedPeriod.value,
            type: selectedType.value,
            minAmount: minAmount.value,
            limit: '20'
          })
  
          const response = await fetch(`/api/league/activity?${params}`)
          const data = await response.json()
  
          if (page === 1) {
            activities.value = data.activities
            topMovers.value = data.topMovers
            bigWins.value = data.bigWins
            volumeChart.value = data.volumeChart
            leagueStats.value = data.leagueStats
          } else {
            activities.value.push(...data.activities)
          }
  
          hasMoreActivity.value = data.hasMore
          currentPage.value = page
        } catch (error) {
          console.error('Failed to load activity:', error)
          mockActivityData()
        } finally {
          loading.value = false
          loadingMore.value = false
        }
      }
  
      const mockActivityData = () => {
        leagueStats.value = {
          totalVolume: 12450,
          activeUsers: 23,
          activeBets: 8,
          biggestWin: 850
        }
  
        topMovers.value = [
          {
            userId: 1,
            name: 'Sarah Johnson',
            avatar: '/avatars/sarah.jpg',
            activityCount: 12,
            netChange: 425
          },
          {
            userId: 2,
            name: 'Mike Chen',
            avatar: '/avatars/mike.jpg',
            activityCount: 8,
            netChange: 380
          },
          {
            userId: 3,
            name: 'Alex Rivera',
            avatar: '/avatars/alex.jpg',
            activityCount: 15,
            netChange: -150
          }
        ]
  
        activities.value = [
          {
            id: 1,
            type: 'bet_won',
            amount: 250,
            user: { name: 'Sarah Johnson', avatar: '/avatars/sarah.jpg' },
            bet: { title: 'Chiefs vs Bills', participants: 8 },
            timestamp: '2024-01-12T15:30:00Z',
            winStreak: 3
          },
          {
            id: 2,
            type: 'bet_placed',
            amount: 100,
            user: { name: 'Mike Chen', avatar: '/avatars/mike.jpg' },
            bet: { title: 'Super Bowl MVP', participants: 12 },
            timestamp: '2024-01-12T14:45:00Z'
          }
        ]
  
        bigWins.value = [
          {
            id: 1,
            user: { name: 'Sarah Johnson', avatar: '/avatars/sarah.jpg' },
            bet: { title: 'Chiefs vs Bills' },
            amount: 850,
            odds: 3.4,
            returnMultiplier: 3.4,
            timestamp: '2024-01-12T15:30:00Z'
          }
        ]
  
        volumeChart.value = Array.from({ length: 12 }, (_, i) => ({
          time: `${i + 8}:00`,
          volume: Math.floor(Math.random() * 2000) + 500
        }))
      }
  
      const loadMoreActivity = () => {
        loadActivity(currentPage.value + 1)
      }
  
      const getActivityDescription = (activity) => {
        const descriptions = {
          bet_placed: `placed a ${activity.amount} bet on`,
          bet_won: `won ${activity.amount} from`,
          bet_lost: `lost ${activity.amount} on`,
          deposit: `added ${activity.amount} to their account`
        }
        return descriptions[activity.type] || 'had activity'
      }
  
      const getAmountClass = (type) => {
        if (['bet_won', 'deposit'].includes(type)) return 'positive'
        if (['bet_placed', 'bet_lost'].includes(type)) return 'negative'
        return 'neutral'
      }
  
      const formatAmount = (amount) => {
        return `${Math.abs(amount)}`
      }
  
      const formatTimeAgo = (timestamp) => {
        const now = new Date()
        const time = new Date(timestamp)
        const diffInMinutes = Math.floor((now - time) / (1000 * 60))
        
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`
        const diffInHours = Math.floor(diffInMinutes / 60)
        if (diffInHours < 24) return `${diffInHours}h ago`
        const diffInDays = Math.floor(diffInHours / 24)
        return `${diffInDays}d ago`
      }
  
      const getBarHeight = (volume) => {
        const maxVolume = Math.max(...volumeChart.value.map(h => h.volume))
        return maxVolume === 0 ? 0 : (volume / maxVolume) * 100
      }
  
      const setupWebSocket = () => {
        websocket = new WebSocket('wss://api.yourapp.com/league/activity')
        
        websocket.onmessage = (event) => {
          const newActivity = JSON.parse(event.data)
          
          // Add new activity to the top of the list
          activities.value.unshift(newActivity)
          
          // Keep only the most recent 50 items to prevent memory issues
          if (activities.value.length > 50) {
            activities.value = activities.value.slice(0, 50)
          }
          
          // Update stats if needed
          if (newActivity.type === 'bet_won' && newActivity.amount > leagueStats.value.biggestWin) {
            leagueStats.value.biggestWin = newActivity.amount
          }
        }
  
        websocket.onerror = (error) => {
          console.error('WebSocket error:', error)
        }
      }
  
      onMounted(() => {
        loadActivity()
        setupWebSocket()
      })
  
      onUnmounted(() => {
        if (websocket) {
          websocket.close()
        }
      })
  
      return {
        activities,
        topMovers,
        bigWins,
        volumeChart,
        leagueStats,
        loading,
        loadingMore,
        hasMoreActivity,
        selectedPeriod,
        selectedType,
        minAmount,
        loadActivity,
        loadMoreActivity,
        getActivityDescription,
        getAmountClass,
        formatAmount,
        formatTimeAgo,
        getBarHeight
      }
    }
  }
  </script>
  
  <style scoped>
  .all-ledger-page {
    padding: 1rem;
  }
  
  .ledger-header {
    margin-bottom: 2rem;
  }
  
  .ledger-header h3 {
    margin: 0 0 0.5rem 0;
    color: #333;
  }
  
  .header-subtitle {
    color: #666;
    margin: 0;
    font-size: 0.9rem;
  }
  
  .league-overview {
    margin-bottom: 2rem;
  }
  
  .overview-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
  }
  
  .stat-card {
    background: white;
    padding: 1rem;
    border-radius: 8px        privacy: {
            publicProfile: true,
            showStats: false,
            showHistory: false
          },
          betting: {
            defaultAmount: 50,
            autoJoinInvites: false,
            requireConfirmation: true
          },
          security: {
            twoFactorEnabled: false
          }
        })
  
        const showChangePassword = ref(false)
        const showDeleteConfirm = ref(false)
        const showSessions = ref(false)
        const deleteConfirmText = ref('')
  
        const passwordForm = ref({
          current: '',
          new: '',
          confirm: ''
        })
  
        const saveStatus = ref({
          show: false,
          type: 'success',
          message: ''
        })
  
        const isPasswordFormValid = computed(() => {
          return passwordForm.value.current &&
                 passwordForm.value.new &&
                 passwordForm.value.confirm &&
                 passwordForm.value.new === passwordForm.value.confirm &&
                 passwordForm.value.new.length >= 8
        })
  
        const loadSettings = async () => {
          try {
            const response = await fetch('/api/user/settings')
            if (response.ok) {
              settings.value = await response.json()
            }
          } catch (error) {
            console.error('Failed to load settings:', error)
          }
        }
  
        const saveSettings = async () => {
          try {
            const response = await fetch('/api/user/settings', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(settings.value)
            })
  
            if (response.ok) {
              showSaveStatus('Settings saved successfully', 'success')
            } else {
              showSaveStatus('Failed to save settings', 'error')
            }
          } catch (error) {
            console.error('Failed to save settings:', error)
            showSaveStatus('Failed to save settings', 'error')
          }
        }
  
        const toggle2FA = async () => {
          try {
            const response = await fetch('/api/user/2fa/toggle', {
              method: 'POST'
            })
  
            if (response.ok) {
              settings.value.security.twoFactorEnabled = !settings.value.security.twoFactorEnabled
              showSaveStatus(
                settings.value.security.twoFactorEnabled 
                  ? '2FA enabled successfully' 
                  : '2FA disabled successfully', 
                'success'
              )
            }
          } catch (error) {
            console.error('Failed to toggle 2FA:', error)
            showSaveStatus('Failed to update 2FA', 'error')
          }
        }
  
        const changePassword = async () => {
          if (!isPasswordFormValid.value) return
  
          try {
            const response = await fetch('/api/user/password', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                currentPassword: passwordForm.value.current,
                newPassword: passwordForm.value.new
              })
            })
  
            if (response.ok) {
              showChangePassword.value = false
              passwordForm.value = { current: '', new: '', confirm: '' }
              showSaveStatus('Password changed successfully', 'success')
            } else {
              const error = await response.json()
              showSaveStatus(error.message || 'Failed to change password', 'error')
            }
          } catch (error) {
            console.error('Failed to change password:', error)
            showSaveStatus('Failed to change password', 'error')
          }
        }
  
        const exportData = async () => {
          try {
            const response = await fetch('/api/user/export', {
              method: 'POST'
            })
  
            if (response.ok) {
              const blob = await response.blob()
              const url = window.URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = 'betting-data-export.json'
              a.click()
              window.URL.revokeObjectURL(url)
              showSaveStatus('Data export started', 'success')
            }
          } catch (error) {
            console.error('Failed to export data:', error)
            showSaveStatus('Failed to export data', 'error')
          }
        }
  
        const deleteAccount = async () => {
          try {
            const response = await fetch('/api/user/account', {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ confirmation: deleteConfirmText.value })
            })
  
            if (response.ok) {
              // Redirect to logout/goodbye page
              window.location.href = '/goodbye'
            } else {
              showSaveStatus('Failed to delete account', 'error')
            }
          } catch (error) {
            console.error('Failed to delete account:', error)
            showSaveStatus('Failed to delete account', 'error')
          }
        }
  
        const showSaveStatus = (message, type) => {
          saveStatus.value = { show: true, message, type }
          setTimeout(() => {
            saveStatus.value.show = false
          }, 3000)
        }
  
        onMounted(() => {
          loadSettings()
        })
  
        return {
          settings,
          showChangePassword,
          showDeleteConfirm,
          showSessions,
          deleteConfirmText,
          passwordForm,
          saveStatus,
          isPasswordFormValid,
          saveSettings,
          toggle2FA,
          changePassword,
          exportData,
          deleteAccount
        }
      }
    }
  </script>
  
  <style scoped>
  .settings-page {
    padding: 1rem;
    max-width: 800px;
    margin: 0 auto;
  }
  
  .settings-header {
    margin-bottom: 2rem;
  }
  
  .settings-header h2 {
    margin: 0 0 0.5rem 0;
    color: #333;
  }
  
  .settings-header p {
    color: #666;
    margin: 0;
  }
  
  .settings-sections {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  
  .settings-section {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }
  
  .settings-section.danger-zone {
    border: 2px solid #dc3545;
    background: #fff5f5;
  }
  
  .settings-section h3 {
    margin: 0 0 1.5rem 0;
    color: #333;
    font-size: 1.2rem;
  }
  
  .setting-group {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  
  .setting-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;
    background: #f8f9fa;
    border-radius: 8px;
  }
  
  .setting-info {
    flex: 1;
  }
  
  .setting-label {
    font-weight: 600;
    color: #333;
    display: block;
    margin-bottom: 0.25rem;
  }
  
  .setting-description {
    color: #666;
    font-size: 0.9rem;
    margin: 0;
    line-height: 1.4;
  }
  
  .setting-control {
    display: flex;
    align-items: center;
    min-width: 120px;
    justify-content: flex-end;
  }
  
  .toggle-switch {
    position: relative;
    display: inline-block;
    width: 48px;
    height: 24px;
    cursor: pointer;
  }
  
  .toggle-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }
  
  .toggle-slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    transition: 0.3s;
    border-radius: 24px;
  }
  
  .toggle-slider:before {
    position: absolute;
    content: "";
    height: 18px;
    width: 18px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    transition: 0.3s;
    border-radius: 50%;
  }
  
  .toggle-switch input:checked + .toggle-slider {
    background-color: #007bff;
  }
  
  .toggle-switch input:checked + .toggle-slider:before {
    transform: translateX(24px);
  }
  
  .toggle-switch input:disabled + .toggle-slider {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  .amount-input {
    display: flex;
    align-items: center;
    background: white;
    border: 1px solid #ddd;
    border-radius: 6px;
    padding: 0.5rem;
  }
  
  .currency {
    color: #666;
    margin-right: 0.25rem;
  }
  
  .amount-input input {
    border: none;
    outline: none;
    width: 80px;
    text-align: right;
  }
  
  .setting-control select {
    padding: 0.5rem;
    border: 1px solid #ddd;
    border-radius: 6px;
    background: white;
    min-width: 120px;
  }
  
  .security-btn, .export-btn, .delete-btn {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s;
  }
  
  .security-btn {
    background: #007bff;
    color: white;
  }
  
  .security-btn.enabled {
    background: #28a745;
  }
  
  .export-btn {
    background: #6c757d;
    color: white;
  }
  
  .delete-btn {
    background: #dc3545;
    color: white;
  }
  
  .security-btn:hover, .export-btn:hover, .delete-btn:hover {
    opacity: 0.9;
    transform: translateY(-1px);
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
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  }
  
  .modal.danger-modal {
    border: 2px solid #dc3545;
  }
  
  .modal h3 {
    margin: 0 0 1rem 0;
    color: #333;
  }
  
  .form-group {
    margin-bottom: 1rem;
  }
  
  .form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
    color: #333;
  }
  
  .form-group input {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 1rem;
  }
  
  .form-group input:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
  }
  
  .modal-actions {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    margin-top: 1.5rem;
  }
  
  .modal-actions button {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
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
  
  .save-toast {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    box-shadow: 0 4px 16px rgba(0,0,0,0.2);
    z-index: 1000;
    animation: slide-up 0.3s ease;
  }
  
  .save-toast.success {
    background: #28a745;
  }
  
  .save-toast.error {
    background: #dc3545;
  }
  
  @keyframes slide-up {
    from {
      transform: translateY(100%);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
  
  @media (max-width: 768px) {
    .setting-item {
      flex-direction: column;
      align-items: flex-start;
    }
    
    .setting-control {
      align-self: stretch;
      justify-content: flex-start;
      margin-top: 0.5rem;
    }
  }
  </style>