<template>
    <div class="default-page">
      <div class="welcome-section">
        <h2>🎯 Welcome to Mobile Betting UI</h2>
        <p class="subtitle">Select a category below to get started</p>
      </div>
  
      <div class="feature-cards">
        <div class="feature-card">
          <div class="feature-icon">👤</div>
          <h3>My Stuff</h3>
          <p>Manage your account, view transaction history, and track your betting performance.</p>
          <button @click="goToSection('My Stuff')" class="feature-btn">
            Explore My Stuff
          </button>
        </div>
  
        <div class="feature-card active">
          <div class="feature-icon">🎲</div>
          <h3>Bet Stuff</h3>
          <p>Create bets, join existing ones, and track live betting action in real-time.</p>
          <button @click="goToSection('Bet Stuff')" class="feature-btn primary">
            Start Betting
          </button>
        </div>
  
        <div class="feature-card">
          <div class="feature-icon">🏆</div>
          <h3>League Stuff</h3>
          <p>Check league statistics, interactive maps, and participate in group chats.</p>
          <button @click="goToSection('League Stuff')" class="feature-btn">
            View League
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { useNavigationStore } from '../stores/navigationStore'
  
  export default {
    name: 'DefaultPage',
    setup() {
      const navigationStore = useNavigationStore()
  
      const goToSection = (sectionName) => {
        navigationStore.toggleMainButton(sectionName)
      }
  
      return {
        goToSection
      }
    }
  }
  </script>
  
  <style scoped>
  .default-page {
    padding: 1rem;
  }
  
  .welcome-section {
    text-align: center;
    margin-bottom: 2rem;
  }
  
  .subtitle {
    color: #666;
    margin-top: 0.5rem;
  }
  
  .feature-cards {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 2rem;
  }
  
  .feature-card {
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    text-align: center;
    transition: transform 0.2s;
  }
  
  .feature-card:hover {
    transform: translateY(-2px);
  }
  
  .feature-card.active {
    border: 2px solid #007bff;
    box-shadow: 0 4px 16px rgba(0,123,255,0.2);
  }
  
  .feature-icon {
    font-size: 2rem;
    margin-bottom: 1rem;
  }
  
  .feature-card h3 {
    margin: 0 0 0.5rem 0;
    color: #333;
  }
  
  .feature-card p {
    color: #666;
    font-size: 0.9rem;
    margin-bottom: 1rem;
  }
  
  .feature-btn {
    background: #f8f9fa;
    border: 1px solid #ddd;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
  }
  
  .feature-btn.primary {
    background: #007bff;
    color: white;
    border-color: #007bff;
  }
  </style>