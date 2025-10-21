<template>
    <div class="matchup-card" :class="{ 'game-live': isLive, 'game-completed': isCompleted }">
      <!-- Team 1 Score Bar -->
      <div class="score-bar top-score" :style="{ backgroundColor: team1.color }">
        <div class="score-content">
          <span class="team-name">{{ team1.name }}</span>
          <span class="score">{{ team1.score }}</span>
        </div>
        <div v-if="isLive" class="live-indicator">LIVE</div>
      </div>
  
      <!-- Main Matchup Area -->
      <div class="matchup-area">
        <!-- Team 1 Icon -->
        <div class="team-icon top-icon" :style="{ borderColor: team1.color }">
          <img 
            v-if="team1.logo" 
            :src="team1.logo" 
            :alt="team1.name"
            class="team-logo"
          />
          <div v-else class="team-initial" :style="{ color: team1.color }">
            {{ team1.name.charAt(0) }}
          </div>
        </div>
  
        <!-- Win Probability Chart -->
        <div class="probability-chart">
          <svg 
            viewBox="0 0 300 200" 
            class="chart-svg"
            :class="{ 'animated': animateChart }"
          >
            <!-- Background -->
            <rect x="0" y="0" width="300" height="200" fill="transparent" />
            
            <!-- Grid lines -->
            <g class="grid-lines" opacity="0.1">
              <line x1="0" y1="50" x2="300" y2="50" stroke="currentColor" stroke-width="1"/>
              <line x1="0" y1="100" x2="300" y2="100" stroke="currentColor" stroke-width="1"/>
              <line x1="0" y1="150" x2="300" y2="150" stroke="currentColor" stroke-width="1"/>
              <line x1="75" y1="0" x2="75" y2="200" stroke="currentColor" stroke-width="1"/>
              <line x1="150" y1="0" x2="150" y2="200" stroke="currentColor" stroke-width="1"/>
              <line x1="225" y1="0" x2="225" y2="200" stroke="currentColor" stroke-width="1"/>
            </g>
  
            <!-- Team 1 Probability Area (Top) -->
            <path 
              :d="team1ProbabilityPath" 
              :fill="team1.color" 
              :opacity="isCompleted ? 0.3 : 0.6"
              class="probability-area team1-area"
            />
  
            <!-- Team 2 Probability Area (Bottom) -->
            <path 
              :d="team2ProbabilityPath" 
              :fill="team2.color" 
              :opacity="isCompleted ? 0.3 : 0.6"
              class="probability-area team2-area"
            />
  
            <!-- Center line (50/50) -->
            <line 
              x1="0" 
              y1="100" 
              x2="300" 
              y2="100" 
              stroke="#666" 
              stroke-width="2" 
              stroke-dasharray="5,5"
              opacity="0.5"
            />
  
            <!-- Probability Line -->
            <path 
              :d="probabilityLinePath" 
              stroke="#333" 
              stroke-width="3" 
              fill="none"
              class="probability-line"
            />
  
            <!-- Data points -->
            <g class="data-points">
              <circle 
                v-for="(point, index) in chartData" 
                :key="index"
                :cx="point.x" 
                :cy="point.y"
                r="4"
                :fill="point.team1Prob > 50 ? team1.color : team2.color"
                class="data-point"
                @mouseover="showTooltip($event, point, index)"
                @mouseout="hideTooltip"
              />
            </g>
  
            <!-- Current probability indicators -->
            <g v-if="!isCompleted" class="current-indicators">
              <text 
                x="280" 
                y="25" 
                text-anchor="end" 
                :fill="team1.color" 
                font-size="16" 
                font-weight="bold"
                class="prob-text"
              >
                {{ Math.round(currentTeam1Prob) }}%
              </text>
              <text 
                x="280" 
                y="185" 
                text-anchor="end" 
                :fill="team2.color" 
                font-size="16" 
                font-weight="bold"
                class="prob-text"
              >
                {{ Math.round(currentTeam2Prob) }}%
              </text>
            </g>
  
            <!-- Final result indicator -->
            <g v-if="isCompleted" class="final-result">
              <text 
                x="150" 
                y="105" 
                text-anchor="middle" 
                fill="#333" 
                font-size="14" 
                font-weight="bold"
              >
                FINAL
              </text>
            </g>
          </svg>
  
          <!-- Tooltip -->
          <div 
            v-if="tooltip.show" 
            class="chart-tooltip"
            :style="{ left: tooltip.x + 'px', top: tooltip.y + 'px' }"
          >
            <div class="tooltip-content">
              <div class="tooltip-time">{{ tooltip.time }}</div>
              <div class="tooltip-probs">
                <div class="tooltip-prob">
                  <span class="prob-team" :style="{ color: team1.color }">{{ team1.name }}</span>
                  <span class="prob-value">{{ Math.round(tooltip.team1Prob) }}%</span>
                </div>
                <div class="tooltip-prob">
                  <span class="prob-team" :style="{ color: team2.color }">{{ team2.name }}</span>
                  <span class="prob-value">{{ Math.round(tooltip.team2Prob) }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
  
        <!-- Team 2 Icon -->
        <div class="team-icon bottom-icon" :style="{ borderColor: team2.color }">
          <img 
            v-if="team2.logo" 
            :src="team2.logo" 
            :alt="team2.name"
            class="team-logo"
          />
          <div v-else class="team-initial" :style="{ color: team2.color }">
            {{ team2.name.charAt(0) }}
          </div>
        </div>
      </div>
  
      <!-- Team 2 Score Bar -->
      <div class="score-bar bottom-score" :style="{ backgroundColor: team2.color }">
        <div class="score-content">
          <span class="team-name">{{ team2.name }}</span>
          <span class="score">{{ team2.score }}</span>
        </div>
        <div v-if="isCompleted && winner" class="winner-indicator">
          {{ winner === team1.id ? 'W' : winner === team2.id ? 'W' : '' }}
        </div>
      </div>
  
      <!-- Game Status -->
      <div class="game-status">
        <span class="status-text">
          {{ statusText }}
        </span>
        <span v-if="gameTime" class="game-time">
          {{ gameTime }}
        </span>
      </div>
    </div>
  </template>
  
  <script>
  import { ref, computed, onMounted, watch } from 'vue'
  
  export default {
    name: 'MatchupCard',
    props: {
      // Team data
      team1: {
        type: Object,
        required: true,
        // { id, name, logo, color, score }
      },
      team2: {
        type: Object,
        required: true,
        // { id, name, logo, color, score }
      },
      
      // Probability data over time
      probabilityData: {
        type: Array,
        default: () => []
        // [{ time: '10:00', team1Prob: 65, team2Prob: 35 }, ...]
      },
      
      // Game status
      status: {
        type: String,
        default: 'upcoming', // 'upcoming', 'live', 'completed'
        validator: value => ['upcoming', 'live', 'completed'].includes(value)
      },
      
      // Game timing
      gameTime: {
        type: String,
        default: ''
      },
      
      // Winner (if completed)
      winner: {
        type: [String, Number],
        default: null
      },
      
      // Animation control
      animateChart: {
        type: Boolean,
        default: true
      }
    },
    
    setup(props) {
      const tooltip = ref({
        show: false,
        x: 0,
        y: 0,
        time: '',
        team1Prob: 0,
        team2Prob: 0
      })
  
      const isLive = computed(() => props.status === 'live')
      const isCompleted = computed(() => props.status === 'completed')
      const isUpcoming = computed(() => props.status === 'upcoming')
  
      const statusText = computed(() => {
        switch (props.status) {
          case 'live':
            return 'LIVE'
          case 'completed':
            return 'FINAL'
          case 'upcoming':
            return 'UPCOMING'
          default:
            return 'SCHEDULED'
        }
      })
  
      // Current probability (latest data point)
      const currentTeam1Prob = computed(() => {
        if (props.probabilityData.length === 0) return 50
        return props.probabilityData[props.probabilityData.length - 1].team1Prob
      })
  
      const currentTeam2Prob = computed(() => {
        return 100 - currentTeam1Prob.value
      })
  
      // Convert probability data to chart coordinates
      const chartData = computed(() => {
        if (props.probabilityData.length === 0) {
          // Default 50/50 line
          return [
            { x: 0, y: 100, team1Prob: 50, team2Prob: 50, time: 'Start' },
            { x: 300, y: 100, team1Prob: 50, team2Prob: 50, time: 'End' }
          ]
        }
  
        const dataLength = props.probabilityData.length
        return props.probabilityData.map((point, index) => ({
          x: (index / Math.max(dataLength - 1, 1)) * 300,
          y: 200 - (point.team1Prob / 100) * 200, // Invert Y axis
          team1Prob: point.team1Prob,
          team2Prob: point.team2Prob,
          time: point.time
        }))
      })
  
      // Generate SVG paths
      const probabilityLinePath = computed(() => {
        if (chartData.value.length === 0) return ''
        
        const pathData = chartData.value.map((point, index) => {
          const command = index === 0 ? 'M' : 'L'
          return `${command} ${point.x} ${point.y}`
        }).join(' ')
        
        return pathData
      })
  
      const team1ProbabilityPath = computed(() => {
        if (chartData.value.length === 0) return ''
        
        // Create area from top to probability line
        const pathData = [
          'M 0 0', // Start at top-left
          ...chartData.value.map((point, index) => `${index === 0 ? 'L' : 'L'} ${point.x} ${point.y}`),
          'L 300 0', // Line to top-right
          'Z' // Close path
        ].join(' ')
        
        return pathData
      })
  
      const team2ProbabilityPath = computed(() => {
        if (chartData.value.length === 0) return ''
        
        // Create area from probability line to bottom
        const pathData = [
          `M 0 200`, // Start at bottom-left
          ...chartData.value.map((point, index) => `${index === 0 ? 'L' : 'L'} ${point.x} ${point.y}`),
          'L 300 200', // Line to bottom-right
          'Z' // Close path
        ].join(' ')
        
        return pathData
      })
  
      const showTooltip = (event, point, index) => {
        const rect = event.target.closest('.probability-chart').getBoundingClientRect()
        tooltip.value = {
          show: true,
          x: event.clientX - rect.left + 10,
          y: event.clientY - rect.top - 10,
          time: point.time,
          team1Prob: point.team1Prob,
          team2Prob: point.team2Prob
        }
      }
  
      const hideTooltip = () => {
        tooltip.value.show = false
      }
  
      return {
        tooltip,
        isLive,
        isCompleted,
        isUpcoming,
        statusText,
        currentTeam1Prob,
        currentTeam2Prob,
        chartData,
        probabilityLinePath,
        team1ProbabilityPath,
        team2ProbabilityPath,
        showTooltip,
        hideTooltip
      }
    }
  }
  </script>
  
  <style scoped>
  .matchup-card {
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    overflow: hidden;
    transition: all 0.3s ease;
    position: relative;
  }
  
  .matchup-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.15);
  }
  
  .matchup-card.game-live {
    border: 2px solid #dc3545;
    animation: pulse-border 2s infinite;
  }
  
  .matchup-card.game-completed {
    opacity: 0.9;
  }
  
  @keyframes pulse-border {
    0%, 100% { border-color: #dc3545; }
    50% { border-color: #ff6b6b; }
  }
  
  .score-bar {
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1rem;
    position: relative;
  }
  
  .score-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    color: white;
  }
  
  .team-name {
    font-weight: 600;
    font-size: 1.1rem;
  }
  
  .score {
    font-size: 1.5rem;
    font-weight: bold;
  }
  
  .live-indicator {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    background: rgba(255,255,255,0.9);
    color: #dc3545;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-size: 0.7rem;
    font-weight: bold;
    animation: pulse 2s infinite;
  }
  
  .winner-indicator {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    background: rgba(255,255,255,0.9);
    color: #28a745;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-size: 0.8rem;
    font-weight: bold;
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
  
  .matchup-area {
    position: relative;
    padding: 1rem;
    background: #f8f9fa;
  }
  
  .team-icon {
    position: absolute;
    width: 60px;
    height: 60px;
    border: 3px solid;
    border-radius: 50%;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    left: 1rem;
  }
  
  .top-icon {
    top: -30px;
  }
  
  .bottom-icon {
    bottom: -30px;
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
  
  .probability-chart {
    margin-left: 80px;
    height: 200px;
    position: relative;
  }
  
  .chart-svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  
  .chart-svg.animated .probability-area {
    animation: fadeIn 1s ease-out;
  }
  
  .chart-svg.animated .probability-line {
    stroke-dasharray: 1000;
    stroke-dashoffset: 1000;
    animation: drawLine 2s ease-out forwards;
  }
  
  .chart-svg.animated .data-point {
    opacity: 0;
    animation: fadeInPoint 0.5s ease-out forwards;
  }
  
  .chart-svg.animated .data-point:nth-child(1) { animation-delay: 0.2s; }
  .chart-svg.animated .data-point:nth-child(2) { animation-delay: 0.4s; }
  .chart-svg.animated .data-point:nth-child(3) { animation-delay: 0.6s; }
  .chart-svg.animated .data-point:nth-child(4) { animation-delay: 0.8s; }
  .chart-svg.animated .data-point:nth-child(5) { animation-delay: 1.0s; }
  
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 0.6; }
  }
  
  @keyframes drawLine {
    to {
      stroke-dashoffset: 0;
    }
  }
  
  @keyframes fadeInPoint {
    from { opacity: 0; transform: scale(0); }
    to { opacity: 1; transform: scale(1); }
  }
  
  .data-point {
    cursor: pointer;
    transition: all 0.2s ease;
  }
  
  .data-point:hover {
    r: 6;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
  }
  
  .prob-text {
    text-shadow: 1px 1px 2px rgba(255,255,255,0.8);
  }
  
  .chart-tooltip {
    position: absolute;
    background: rgba(0,0,0,0.9);
    color: white;
    padding: 0.5rem;
    border-radius: 6px;
    font-size: 0.8rem;
    pointer-events: none;
    z-index: 20;
    min-width: 120px;
  }
  
  .tooltip-content {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .tooltip-time {
    font-weight: bold;
    text-align: center;
    border-bottom: 1px solid rgba(255,255,255,0.3);
    padding-bottom: 0.25rem;
  }
  
  .tooltip-prob {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .prob-team {
    font-weight: 500;
  }
  
  .prob-value {
    font-weight: bold;
  }
  
  .game-status {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 1rem;
    background: #e9ecef;
    font-size: 0.9rem;
    color: #666;
  }
  
  .status-text {
    font-weight: 600;
  }
  
  .game-time {
    font-weight: 500;
  }
  
  /* Responsive design */
  @media (max-width: 768px) {
    .team-icon {
      width: 50px;
      height: 50px;
    }
    
    .team-logo {
      width: 30px;
      height: 30px;
    }
    
    .team-initial {
      font-size: 1.2rem;
    }
    
    .probability-chart {
      margin-left: 60px;
      height: 150px;
    }
    
    .score-bar {
      height: 40px;
    }
    
    .team-name {
      font-size: 1rem;
    }
    
    .score {
      font-size: 1.3rem;
    }
  }
  </style>