<template>
    <div class="week-stats-page">
      <div class="page-header">
        <h3>📊 This Week's Performance</h3>
        <div class="week-selector">
          <button @click="previousWeek" class="week-nav">‹</button>
          <span class="current-week">{{ currentWeekLabel }}</span>
          <button @click="nextWeek" :disabled="isCurrentWeek" class="week-nav">›</button>
        </div>
      </div>
  
      <div class="week-overview">
        <div class="overview-card primary">
          <div class="card-header">
            <span class="card-title">Weekly Profit</span>
            <span class="trend-indicator" :class="{ positive: weeklyProfit >= 0, negative: weeklyProfit < 0 }">
              {{ weeklyProfit >= 0 ? '↗' : '↘' }}
            </span>
          </div>
          <div class="card-value">
            <span class="currency">$</span>{{ Math.abs(weeklyProfit) }}
          </div>
          <div class="card-subtitle">
            {{ weeklyProfit >= 0 ? '+' : '-' }}${{ Math.abs(weeklyProfit - lastWeekProfit) }} from last week
          </div>
        </div>
  
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">🎯</div>
            <div class="stat-content">
              <div class="stat-value">{{ weekStats.betsWon }}/{{ weekStats.totalBets }}</div>
              <div class="stat-label">Bets Won</div>
              <div class="stat-percentage">{{ winRate }}% win rate</div>
            </div>
          </div>
  
          <div class="stat-card">
            <div class="stat-icon">💰</div>
            <div class="stat-content">
              <div class="stat-value">${{ weekStats.totalWagered }}</div>
              <div class="stat-label">Total Wagered</div>
              <div class="stat-percentage">{{ betsPerDay }} bets/day avg</div>
            </div>
          </div>
  
          <div class="stat-card">
            <div class="stat-icon">🏆</div>
            <div class="stat-content">
              <div class="stat-value">#{{ weekStats.leagueRank }}</div>
              <div class="stat-label">League Rank</div>
              <div class="stat-percentage">{{ rankChange >= 0 ? '+' : '' }}{{ rankChange }} this week</div>
            </div>
          </div>
        </div>
      </div>
  
      <div class="daily-breakdown">
        <h4>Daily Breakdown</h4>
        <div class="daily-chart">
          <div 
            v-for="day in dailyStats" 
            :key="day.date" 
            class="day-bar"
            :style="{ height: getBarHeight(day.profit) + '%' }"
          >
            <div class="day-label">{{ day.dayName }}</div>
            <div class="day-value">${{ day.profit }}</div>
          </div>
        </div>
      </div>
  
      <div class="recent-bets">
        <h4>This Week's Bets</h4>
        <div class="bet-timeline">
          <div 
            v-for="bet in weeklyBets" 
            :key="bet.id" 
            :class="['timeline-bet', bet.status]"
          >
            <div class="bet-dot"></div>
            <div class="bet-info">
              <div class="bet-title">{{ bet.title }}</div>
              <div class="bet-meta">
                <span class="bet-date">{{ formatDate(bet.settledAt || bet.createdAt) }}</span>
                <span class="bet-amount" :class="bet.status">
                  {{ bet.status === 'won' ? '+' : '-' }}${{ bet.amount }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
  
      <div class="week-insights">
        <h4>💡 Week Insights</h4>
        <div class="insights-list">
          <div v-for="insight in weekInsights" :key="insight.id" class="insight-item">
            <div class="insight-icon">{{ insight.icon }}</div>
            <div class="insight-content">
              <div class="insight-title">{{ insight.title }}</div>
              <div class="insight-description">{{ insight.description }}</div>
            </div>
          </div>
        </div>
      </div>


    <div class="matchups-section">
      <h4>🏆 This Week's Matchups</h4>
      <div class="matchups-grid">
        <MatchupCard 
          v-for="matchup in weeklyMatchups" 
          :key="matchup.id"
          :team1="matchup.team1"
          :team2="matchup.team2"
          :probability-data="matchup.probabilityData"
          :status="matchup.status"
          :game-time="matchup.gameTime"
          :winner="matchup.winner"
          :animate-chart="true"
        />
      </div>
    </div>
  </div>
</template>  
  <script>
  import { ref, computed, onMounted } from 'vue'
  
  export default {
    name: 'WeekStatsPage',
    setup() {
      const currentWeek = ref(new Date())
      const weekStats = ref({
        totalBets: 0,
        betsWon: 0,
        totalWagered: 0,
        leagueRank: 0
      })
      const dailyStats = ref([])
      const weeklyBets = ref([])
      const weekInsights = ref([])
      const lastWeekProfit = ref(0)
  
      const currentWeekLabel = computed(() => {
        const start = new Date(currentWeek.value)
        start.setDate(start.getDate() - start.getDay()) // Start of week (Sunday)
        const end = new Date(start)
        end.setDate(start.getDate() + 6) // End of week (Saturday)
        
        return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
      })
  
      const isCurrentWeek = computed(() => {
        const now = new Date()
        const weekStart = new Date(currentWeek.value)
        weekStart.setDate(weekStart.getDate() - weekStart.getDay())
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekStart.getDate() + 6)
        
        return now >= weekStart && now <= weekEnd
      })
  
      const weeklyProfit = computed(() => {
        return dailyStats.value.reduce((sum, day) => sum + day.profit, 0)
      })
  
      const winRate = computed(() => {
        if (weekStats.value.totalBets === 0) return 0
        return Math.round((weekStats.value.betsWon / weekStats.value.totalBets) * 100)
      })
  
      const betsPerDay = computed(() => {
        return (weekStats.value.totalBets / 7).toFixed(1)
      })
  
      const rankChange = computed(() => {
        // This would come from API - mock data
        return -2 // Moved up 2 positions
      })
  
      const getBarHeight = (profit) => {
        const maxProfit = Math.max(...dailyStats.value.map(d => Math.abs(d.profit)))
        return maxProfit === 0 ? 0 : (Math.abs(profit) / maxProfit) * 100
      }
  
      const loadWeekData = async () => {
        try {
          const weekStart = new Date(currentWeek.value)
          weekStart.setDate(weekStart.getDate() - weekStart.getDay())
          
          // Mock API calls - replace with real endpoints
          const response = await fetch(`/api/stats/week?start=${weekStart.toISOString()}`)
          const data = await response.json()
          
          weekStats.value = data.summary
          dailyStats.value = data.dailyStats
          weeklyBets.value = data.bets
          weekInsights.value = data.insights
          lastWeekProfit.value = data.lastWeekProfit
        } catch (error) {
          console.error('Failed to load week data:', error)
          // Mock data for demo
          loadMockData()
        }
      }
  
      const loadMockData = () => {
        weekStats.value = {
          totalBets: 12,
          betsWon: 8,
          totalWagered: 850,
          leagueRank: 3
        }
  
        dailyStats.value = [
          { date: '2024-01-07', dayName: 'Sun', profit: 45 },
          { date: '2024-01-08', dayName: 'Mon', profit: -20 },
          { date: '2024-01-09', dayName: 'Tue', profit: 75 },
          { date: '2024-01-10', dayName: 'Wed', profit: 30 },
          { date: '2024-01-11', dayName: 'Thu', profit: -15 },
          { date: '2024-01-12', dayName: 'Fri', profit: 90 },
          { date: '2024-01-13', dayName: 'Sat', profit: 25 }
        ]
  
        weeklyBets.value = [
          {
            id: 1,
            title: 'Chiefs vs Bills',
            status: 'won',
            amount: 50,
            createdAt: '2024-01-12T19:00:00Z'
          },
          {
            id: 2,
            title: 'Lakers vs Warriors',
            status: 'lost',
            amount: 25,
            createdAt: '2024-01-11T20:30:00Z'
          }
        ]
  
        weekInsights.value = [
          {
            id: 1,
            icon: '🔥',
            title: 'Hot Streak!',
            description: 'You\'ve won 4 bets in a row. Keep the momentum going!'
          },
          {
            id: 2,
            icon: '📈',
            title: 'Best Day',
            description: 'Friday was your most profitable day with +$90'
          }
        ]
  
        lastWeekProfit.value = 180
      }
  
      const previousWeek = () => {
        const newWeek = new Date(currentWeek.value)
        newWeek.setDate(newWeek.getDate() - 7)
        currentWeek.value = newWeek
        loadWeekData()
      }
  
      const nextWeek = () => {
        if (!isCurrentWeek.value) {
          const newWeek = new Date(currentWeek.value)
          newWeek.setDate(newWeek.getDate() + 7)
          currentWeek.value = newWeek
          loadWeekData()
        }
      }
  
      const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        })
      }
  
      onMounted(() => {
        loadWeekData()
      })
  
      return {
        currentWeek,
        currentWeekLabel,
        isCurrentWeek,
        weekStats,
        dailyStats,
        weeklyBets,
        weekInsights,
        weeklyProfit,
        winRate,
        betsPerDay,
        rankChange,
        getBarHeight,
        previousWeek,
        nextWeek,
        formatDate
      }
    }
  }
  </script>
  
  <style scoped>
  .week-stats-page {
    padding: 1rem;
  }
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
  }
  
  .week-selector {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  
  .week-nav {
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    transition: all 0.2s;
  }
  
  .week-nav:hover:not(:disabled) {
    background: #e9ecef;
  }
  
  .week-nav:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  .current-week {
    font-weight: 500;
    color: #333;
    min-width: 140px;
    text-align: center;
  }
  
  .week-overview {
    margin-bottom: 2rem;
  }
  
  .overview-card {
    background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
    color: white;
    padding: 1.5rem;
    border-radius: 12px;
    margin-bottom: 1rem;
    box-shadow: 0 4px 16px rgba(0,123,255,0.3);
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }
  
  .card-title {
    font-size: 1rem;
    opacity: 0.9;
  }
  
  .trend-indicator {
    font-size: 1.5rem;
  }
  
  .trend-indicator.positive {
    color: #28a745;
  }
  
  .trend-indicator.negative {
    color: #dc3545;
  }
  
  .card-value {
    font-size: 2.5rem;
    font-weight: bold;
    margin-bottom: 0.5rem;
  }
  
  .currency {
    font-size: 1.8rem;
    opacity: 0.8;
  }
  
  .card-subtitle {
    opacity: 0.8;
    font-size: 0.9rem;
  }
  
  </style>