<template>
    <div class="weekly-winners-card">
      <!-- Week Header -->
      <div class="week-header">
        <h4 class="week-title">{{ weekTitle }}</h4>
        <div v-if="weekDate" class="week-date">{{ weekDate }}</div>
      </div>
  
      <!-- Winners Display -->
      <div class="winners-container">
        <!-- Top 5 Team Winners -->
        <div 
          v-for="(winner, index) in sortedWinners" 
          :key="winner.teamId"
          class="winner-item team-winner"
          :class="{ 'first-place': index === 0, 'podium': index < 3 }"
        >
          <!-- Team Icon Circle -->
          <div class="team-circle" :style="{ borderColor: winner.teamColor }">
            <img 
              v-if="winner.teamLogo" 
              :src="winner.teamLogo" 
              :alt="winner.teamName"
              class="team-logo"
            />
            <div v-else class="team-initial" :style="{ color: winner.teamColor }">
              {{ winner.teamName.charAt(0) }}
            </div>
            
            <!-- Rank indicator for top 3 -->
            <div v-if="index < 3" class="rank-indicator" :class="getRankClass(index)">
              {{ index + 1 }}
            </div>
          </div>
  
          <!-- Score below circle -->
          <div class="score-display">
            {{ winner.score }}
          </div>
  
          <!-- Team name (optional, for smaller screens) -->
          <div v-if="showTeamNames" class="team-name">
            {{ winner.teamName }}
          </div>
        </div>
  
        <!-- Average Score Bar -->
        <div class="winner-item avg-winner">
          <!-- Average Bar -->
          <div class="avg-bar" :style="{ backgroundColor: avgBarColor }">
            <div class="avg-label">AVG</div>
            <div class="avg-indicator">
              <svg viewBox="0 0 24 24" class="avg-icon">
                <path fill="currentColor" d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4M11,17H13V16H11V17M11,15H13V8H11V15Z"/>
              </svg>
            </div>
          </div>
  
          <!-- Average Score below bar -->
          <div class="score-display avg-score">
            {{ Math.round(averageScore) }}
          </div>
  
          <!-- Label -->
          <div v-if="showTeamNames" class="team-name">
            League Avg
          </div>
        </div>
      </div>
  
      <!-- Week Statistics (Optional) -->
      <div v-if="showStats" class="week-stats">
        <div class="stat-item">
          <span class="stat-label">High Score:</span>
          <span class="stat-value">{{ highScore }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Low Score:</span>
          <span class="stat-value">{{ lowScore }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Spread:</span>
          <span class="stat-value">{{ scoreSpread }}</span>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { computed } from 'vue'
  
  export default {
    name: 'WeeklyWinners',
    props: {
      // Week information
      weekNumber: {
        type: [Number, String],
        required: true
      },
      weekDate: {
        type: String,
        default: ''
      },
      
      // Winners data (top 5 teams)
      winners: {
        type: Array,
        required: true,
        validator: (winners) => {
          return winners.every(winner => 
            winner.hasOwnProperty('teamId') &&
            winner.hasOwnProperty('teamName') &&
            winner.hasOwnProperty('score')
          )
        }
        // Expected format:
        // [
        //   { teamId: 'team1', teamName: 'Warriors', teamLogo: '/logo1.png', teamColor: '#1f77b4', score: 190 },
        //   { teamId: 'team2', teamName: 'Lakers', teamLogo: '/logo2.png', teamColor: '#ff7f0e', score: 180 },
        //   ...
        // ]
      },
      
      // Display options
      showTeamNames: {
        type: Boolean,
        default: false
      },
      showStats: {
        type: Boolean,
        default: true
      },
      
      // Styling
      avgBarColor: {
        type: String,
        default: '#6c757d'
      }
    },
  
    setup(props) {
      // Sort winners by score (highest to lowest) and take top 5
      const sortedWinners = computed(() => {
        return [...props.winners]
          .sort((a, b) => b.score - a.score)
          .slice(0, 5)
      })
  
      // Calculate average score from all winners
      const averageScore = computed(() => {
        if (props.winners.length === 0) return 0
        const total = props.winners.reduce((sum, winner) => sum + winner.score, 0)
        return total / props.winners.length
      })
  
      // Week title
      const weekTitle = computed(() => {
        return `Week ${props.weekNumber}`
      })
  
      // Statistics
      const highScore = computed(() => {
        if (props.winners.length === 0) return 0
        return Math.max(...props.winners.map(w => w.score))
      })
  
      const lowScore = computed(() => {
        if (props.winners.length === 0) return 0
        return Math.min(...props.winners.map(w => w.score))
      })
  
      const scoreSpread = computed(() => {
        return highScore.value - lowScore.value
      })
  
      // Helper function for rank classes
      const getRankClass = (index) => {
        const classes = ['gold', 'silver', 'bronze']
        return classes[index] || ''
      }
  
      // Sort all items (winners + average) by score for proper ordering
      const allItems = computed(() => {
        const items = [
          ...sortedWinners.value.map(winner => ({
            ...winner,
            type: 'team',
            sortScore: winner.score
          })),
          {
            type: 'average',
            sortScore: averageScore.value
          }
        ]
        
        return items.sort((a, b) => b.sortScore - a.sortScore)
      })
  
      return {
        sortedWinners,
        averageScore,
        weekTitle,
        highScore,
        lowScore,
        scoreSpread,
        getRankClass,
        allItems
      }
    }
  }
  </script>
  
  <style scoped>
  .weekly-winners-card {
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    padding: 1.5rem;
    margin-bottom: 1rem;
    transition: all 0.3s ease;
  }
  
  .weekly-winners-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.15);
  }
  
  .week-header {
    text-align: center;
    margin-bottom: 1.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 2px solid #e9ecef;
  }
  
  .week-title {
    margin: 0 0 0.25rem 0;
    font-size: 1.3rem;
    font-weight: 700;
    color: #333;
  }
  
  .week-date {
    font-size: 0.9rem;
    color: #666;
    font-weight: 500;
  }
  
  .winners-container {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 0.75rem;
    margin-bottom: 1rem;
  }
  
  .winner-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
    transition: all 0.3s ease;
  }
  
  .winner-item:hover {
    transform: translateY(-3px);
  }
  
  /* Team Winner Styles */
  .team-winner .team-circle {
    width: 60px;
    height: 60px;
    border: 3px solid #ddd;
    border-radius: 50%;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    transition: all 0.3s ease;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }
  
  .team-winner.first-place .team-circle {
    width: 70px;
    height: 70px;
    border-width: 4px;
    box-shadow: 0 4px 16px rgba(255,215,0,0.4);
    transform: scale(1.1);
  }
  
  .team-winner.podium .team-circle {
    border-width: 3px;
  }
  
  .team-logo {
    width: 40px;
    height: 40px;
    object-fit: contain;
    border-radius: 50%;
  }
  
  .team-initial {
    font-size: 1.5rem;
    font-weight: bold;
  }
  
  .rank-indicator {
    position: absolute;
    top: -8px;
    right: -8px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    font-weight: bold;
    color: white;
    border: 2px solid white;
  }
  
  .rank-indicator.gold {
    background: linear-gradient(135deg, #ffd700, #ffed4e);
    color: #8b6914;
  }
  
  .rank-indicator.silver {
    background: linear-gradient(135deg, #c0c0c0, #e8e8e8);
    color: #666;
  }
  
  .rank-indicator.bronze {
    background: linear-gradient(135deg, #cd7f32, #daa555);
    color: #5d4037;
  }
  
  /* Average Bar Styles */
  .avg-winner .avg-bar {
    width: 50px;
    height: 60px;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    transition: all 0.3s ease;
  }
  
  .avg-winner:hover .avg-bar {
    transform: scale(1.05);
  }
  
  .avg-label {
    color: white;
    font-size: 0.8rem;
    font-weight: bold;
    margin-bottom: 0.25rem;
  }
  
  .avg-icon {
    width: 20px;
    height: 20px;
    color: white;
  }
  
  /* Score Display */
  .score-display {
    margin-top: 0.5rem;
    font-size: 1.1rem;
    font-weight: bold;
    color: #333;
    text-align: center;
    min-height: 1.5rem;
  }
  
  .team-winner.first-place .score-display {
    font-size: 1.3rem;
    color: #ffd700;
    text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
  }
  
  .avg-score {
    color: #666;
  }
  
  .team-name {
    margin-top: 0.25rem;
    font-size: 0.75rem;
    color: #666;
    text-align: center;
    font-weight: 500;
    max-width: 60px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  /* Week Statistics */
  .week-stats {
    display: flex;
    justify-content: space-around;
    align-items: center;
    background: #f8f9fa;
    padding: 0.75rem;
    border-radius: 8px;
    margin-top: 1rem;
  }
  
  .stat-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
  }
  
  .stat-label {
    font-size: 0.8rem;
    color: #666;
    font-weight: 500;
  }
  
  .stat-value {
    font-size: 1rem;
    font-weight: bold;
    color: #333;
  }
  
  /* Responsive Design */
  @media (max-width: 768px) {
    .winners-container {
      gap: 0.5rem;
    }
    
    .team-circle {
      width: 50px !important;
      height: 50px !important;
    }
    
    .team-winner.first-place .team-circle {
      width: 55px !important;
      height: 55px !important;
    }
    
    .team-logo {
      width: 30px;
      height: 30px;
    }
    
    .team-initial {
      font-size: 1.2rem;
    }
    
    .avg-bar {
      width: 40px !important;
      height: 50px !important;
    }
    
    .score-display {
      font-size: 1rem;
    }
    
    .team-winner.first-place .score-display {
      font-size: 1.1rem;
    }
    
    .week-stats {
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .stat-item {
      flex-direction: row;
      justify-content: space-between;
      width: 100%;
    }
  }
  
  @media (max-width: 480px) {
    .weekly-winners-card {
      padding: 1rem;
    }
    
    .week-title {
      font-size: 1.1rem;
    }
    
    .winners-container {
      gap: 0.25rem;
    }
    
    .team-name {
      display: none;
    }
  }
  
  /* Animation for new entries */
  .winner-item {
    animation: slideUp 0.6s ease-out;
  }
  
  .winner-item:nth-child(1) { animation-delay: 0.1s; }
  .winner-item:nth-child(2) { animation-delay: 0.2s; }
  .winner-item:nth-child(3) { animation-delay: 0.3s; }
  .winner-item:nth-child(4) { animation-delay: 0.4s; }
  .winner-item:nth-child(5) { animation-delay: 0.5s; }
  .winner-item:nth-child(6) { animation-delay: 0.6s; }
  
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  </style>