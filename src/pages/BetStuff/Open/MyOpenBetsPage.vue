<template>
    <div class="my-open-bets-page">
      <div class="page-header">
        <h3>🎯 My Open Bets</h3>
        <div class="header-stats">
          <span class="stat">{{ totalBets }} active</span>
          <span class="stat">${{ totalValue }} at risk</span>
        </div>
      </div>
  
      <div class="quick-actions">
        <button @click="showCreateBet = true" class="create-bet-btn">
          + Create New Bet
        </button>
        <button @click="showInviteFriends = true" class="invite-btn">
          👥 Invite Friends
        </button>
      </div>
  
      <div v-if="loading" class="loading">Loading your bets...</div>
      <div v-else-if="!myBets.length" class="empty-state">
        <div class="empty-icon">🎲</div>
        <h4>No Active Bets</h4>
        <p>You haven't created any bets yet. Start by creating your first bet!</p>
        <button @click="showCreateBet = true" class="primary-btn">
          Create Your First Bet
        </button>
      </div>
  
      <div v-else class="my-bets-list">
        <div v-for="bet in myBets" :key="bet.id" class="owner-bet-card">
          <div class="bet-header">
            <div class="bet-info">
              <h4>{{ bet.title }}</h4>
              <p class="bet-description">{{ bet.description }}</p>
            </div>
            <div class="bet-status">
              <span :class="['status-badge', bet.status]">{{ bet.statusText }}</span>
              <span class="deadline">{{ formatDeadline(bet.deadline) }}</span>
            </div>
          </div>
  
          <div class="bet-metrics">
            <div class="metric-group">
              <div class="metric">
                <span class="metric-label">Participants</span>
                <span class="metric-value">{{ bet.participants.length }}/{{ bet.maxParticipants }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">Pool Size</span>
                <span class="metric-value">${{ bet.totalPool }}</span>
              </div>
              <div class="metric">
                <span class="metric-label">Your Stake</span>
                <span class="metric-value">${{ bet.myStake }}</span>
              </div>
            </div>
            
            <div class="participation-bar">
              <div 
                class="participation-fill" 
                :style="{ width: (bet.participants.length / bet.maxParticipants) * 100 + '%' }"
              ></div>
            </div>
          </div>
  
          <div class="bet-participants">
            <div class="participants-list">
              <div v-for="participant in bet.participants" :key="participant.id" class="participant">
                <img :src="participant.avatar" :alt="participant.name" class="participant-avatar" />
                <span class="participant-name">{{ participant.name }}</span>
                <span class="participant-stake">${{ participant.stake }}</span>
              </div>
            </div>
          </div>
  
          <div class="bet-actions">
            <button @click="editBet(bet)" class="edit-btn">✏️ Edit</button>
            <button @click="shareBet(bet)" class="share-btn">📤 Share</button>
            <button @click="viewDetails(bet)" class="details-btn">📊 Analytics</button>
            <button 
              v-if="bet.participants.length === 1" 
              @click="cancelBet(bet)" 
              class="cancel-btn"
            >
              🗑️ Cancel
            </button>
          </div>
        </div>
      </div>
  
      <!-- Create Bet Modal -->
      <BetCreationModal v-if="showCreateBet" @close="showCreateBet = false" @created="onBetCreated" />
      
      <!-- Invite Friends Modal -->
      <InviteFriendsModal v-if="showInviteFriends" @close="showInviteFriends = false" />
    </div>
  </template>
  
  <script>
  import { ref, computed, onMounted } from 'vue'
  import BetCreationModal from '../../../components/modals/BetCreationModal.vue'
  import InviteFriendsModal from '../../../components/modals/InviteFriendsModal.vue'
  
  export default {
    name: 'MyOpenBetsPage',
    components: {
      BetCreationModal,
      InviteFriendsModal
    },
    setup() {
      const myBets = ref([])
      const loading = ref(false)
      const showCreateBet = ref(false)
      const showInviteFriends = ref(false)
  
      const totalBets = computed(() => myBets.value.length)
      const totalValue = computed(() => myBets.value.reduce((sum, bet) => sum + bet.myStake, 0))
  
      const loadMyBets = async () => {
        loading.value = true
        try {
          // Fetch only bets I own
          const response = await fetch('/api/bets/open?owner=me')
          myBets.value = await response.json()
        } catch (error) {
          console.error('Failed to load my bets:', error)
        } finally {
          loading.value = false
        }
      }
  
      const formatDeadline = (deadline) => {
        const now = new Date()
        const diff = new Date(deadline) - now
        const hours = Math.floor(diff / (1000 * 60 * 60))
        return hours > 24 ? `${Math.floor(hours/24)}d left` : `${hours}h left`
      }
  
      const editBet = (bet) => {
        // Navigate to bet editing interface
        console.log('Editing bet:', bet.id)
      }
  
      const shareBet = (bet) => {
        // Share bet with friends
        if (navigator.share) {
          navigator.share({
            title: bet.title,
            text: bet.description,
            url: `/bet/${bet.id}`
          })
        }
      }
  
      const viewDetails = (bet) => {
        // View detailed analytics
        console.log('Viewing details for bet:', bet.id)
      }
  
      const cancelBet = async (bet) => {
        if (confirm('Are you sure you want to cancel this bet?')) {
          try {
            await fetch(`/api/bets/${bet.id}`, { method: 'DELETE' })
            loadMyBets()
          } catch (error) {
            console.error('Failed to cancel bet:', error)
          }
        }
      }
  
      const onBetCreated = () => {
        showCreateBet.value = false
        loadMyBets()
      }
  
      onMounted(() => {
        loadMyBets()
      })
  
      return {
        myBets,
        loading,
        showCreateBet,
        showInviteFriends,
        totalBets,
        totalValue,
        formatDeadline,
        editBet,
        shareBet,
        viewDetails,
        cancelBet,
        onBetCreated
      }
    }
  }
  </script>
  
  <style scoped>
  .my-open-bets-page {
    padding: 1rem;
  }
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }
  
  .header-stats {
    display: flex;
    gap: 1rem;
    font-size: 0.9rem;
    color: #666;
  }
  
  .quick-actions {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 1.5rem;
  }
  
  .create-bet-btn, .invite-btn {
    flex: 1;
    padding: 0.75rem 1rem;
    border: none;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }
  
  .create-bet-btn {
    background: #28a745;
    color: white;
  }
  
  .invite-btn {
    background: #007bff;
    color: white;
  }
  
  .owner-bet-card {
    background: linear-gradient(135deg, #fff 0%, #f8f9ff 100%);
    border-radius: 12px;
    padding: 1.5rem;
    margin-bottom: 1rem;
    box-shadow: 0 4px 16px rgba(0,123,255,0.1);
    border: 2px solid #e3f2fd;
  }
  
  .bet-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1rem;
  }
  
  .bet-info h4 {
    margin: 0 0 0.5rem 0;
    color: #333;
    font-size: 1.2rem;
  }
  
  .bet-description {
    color: #666;
    margin: 0;
    font-size: 0.9rem;
  }
  
  .status-badge {
    padding: 0.25rem 0.75rem;
    border-radius: 12px;
    font-size: 0.8rem;
    font-weight: 500;
  }
  
  .status-badge.active {
    background: #d4edda;
    color: #155724;
  }
  
  .status-badge.ending-soon {
    background: #fff3cd;
    color: #856404;
  }
  
  .deadline {
    display: block;
    font-size: 0.8rem;
    color: #666;
    margin-top: 0.25rem;
  }
  
  .bet-metrics {
    background: rgba(255,255,255,0.7);
    padding: 1rem;
    border-radius: 8px;
    margin-bottom: 1rem;
  }
  
  .metric-group {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    margin-bottom: 1rem;
  }
  
  .metric {
    text-align: center;
  }
  
  .metric-label {
    display: block;
    font-size: 0.8rem;
    color: #666;
    margin-bottom: 0.25rem;
  }
  
  .metric-value {
    display: block;
    font-weight: bold;
    color: #333;
    font-size: 1.1rem;
  }
  
  .participation-bar {
    background: #e9ecef;
    height: 6px;
    border-radius: 3px;
    overflow: hidden;
  }
  
  .participation-fill {
    background: linear-gradient(90deg, #007bff 0%, #28a745 100%);
    height: 100%;
    transition: width 0.3s ease;
  }
  
  .bet-participants {
    background: rgba(255,255,255,0.5);
    border-radius: 8px;
    padding: 1rem;
    margin-bottom: 1rem;
  }
  
  .participants-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .participant {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem;
    background: white;
    border-radius: 6px;
  }
  
  .participant-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
  }
  
  .participant-name {
    flex: 1;
    font-weight: 500;
    color: #333;
  }
  
  .participant-stake {
    font-weight: bold;
    color: #28a745;
  }
  
  .bet-actions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 0.5rem;
  }
  
  .bet-actions button {
    padding: 0.5rem 0.75rem;
    border: none;
    border-radius: 6px;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }
  
  .edit-btn {
    background: #ffc107;
    color: #212529;
  }
  
  .share-btn {
    background: #17a2b8;
    color: white;
  }
  
  .details-btn {
    background: #6f42c1;
    color: white;
  }
  
  .cancel-btn {
    background: #dc3545;
    color: white;
  }
  </style>