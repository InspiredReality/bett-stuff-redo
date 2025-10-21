<template>
    <div class="settings-page">
      <div class="settings-header">
        <h2>⚙️ Account Settings</h2>
        <p>Manage your account preferences and privacy settings</p>
      </div>
  
      <div class="settings-sections">
        <!-- Notification Settings -->
        <div class="settings-section">
          <h3>🔔 Notifications</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Push Notifications</label>
                <p class="setting-description">Get notified about bet updates and results</p>
              </div>
              <div class="setting-control">
                <label class="toggle-switch">
                  <input 
                    v-model="settings.notifications.push" 
                    type="checkbox"
                    @change="saveSettings"
                  />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
  
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Email Updates</label>
                <p class="setting-description">Receive weekly summaries and important updates</p>
              </div>
              <div class="setting-control">
                <label class="toggle-switch">
                  <input 
                    v-model="settings.notifications.email" 
                    type="checkbox"
                    @change="saveSettings"
                  />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
  
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Bet Reminders</label>
                <p class="setting-description">Remind me when my bets are about to close</p>
              </div>
              <div class="setting-control">
                <select v-model="settings.notifications.betReminders" @change="saveSettings">
                  <option value="never">Never</option>
                  <option value="1hour">1 hour before</option>
                  <option value="24hours">24 hours before</option>
                  <option value="48hours">48 hours before</option>
                </select>
              </div>
            </div>
          </div>
        </div>
  
        <!-- Privacy Settings -->
        <div class="settings-section">
          <h3>🔒 Privacy</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Public Profile</label>
                <p class="setting-description">Allow other users to view your profile and stats</p>
              </div>
              <div class="setting-control">
                <label class="toggle-switch">
                  <input 
                    v-model="settings.privacy.publicProfile" 
                    type="checkbox"
                    @change="saveSettings"
                  />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
  
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Show Statistics</label>
                <p class="setting-description">Display your win rate and betting stats publicly</p>
              </div>
              <div class="setting-control">
                <label class="toggle-switch">
                  <input 
                    v-model="settings.privacy.showStats" 
                    type="checkbox"
                    @change="saveSettings"
                    :disabled="!settings.privacy.publicProfile"
                  />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
  
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Show Betting History</label>
                <p class="setting-description">Let others see your recent betting activity</p>
              </div>
              <div class="setting-control">
                <label class="toggle-switch">
                  <input 
                    v-model="settings.privacy.showHistory" 
                    type="checkbox"
                    @change="saveSettings"
                    :disabled="!settings.privacy.publicProfile"
                  />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
          </div>
        </div>
  
        <!-- Betting Preferences -->
        <div class="settings-section">
          <h3>🎯 Betting Preferences</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Default Bet Amount</label>
                <p class="setting-description">Pre-fill bet forms with this amount</p>
              </div>
              <div class="setting-control">
                <div class="amount-input">
                  <span class="currency">$</span>
                  <input 
                    v-model.number="settings.betting.defaultAmount" 
                    type="number" 
                    min="1" 
                    max="10000"
                    @change="saveSettings"
                  />
                </div>
              </div>
            </div>
  
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Auto-join Invited Bets</label>
                <p class="setting-description">Automatically join bets you're invited to by friends</p>
              </div>
              <div class="setting-control">
                <label class="toggle-switch">
                  <input 
                    v-model="settings.betting.autoJoinInvites" 
                    type="checkbox"
                    @change="saveSettings"
                  />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
  
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Bet Confirmation</label>
                <p class="setting-description">Always ask for confirmation before placing bets</p>
              </div>
              <div class="setting-control">
                <label class="toggle-switch">
                  <input 
                    v-model="settings.betting.requireConfirmation" 
                    type="checkbox"
                    @change="saveSettings"
                  />
                  <span class="toggle-slider"></span>
                </label>
              </div>
            </div>
          </div>
        </div>
  
        <!-- Security Settings -->
        <div class="settings-section">
          <h3>🛡️ Security</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Two-Factor Authentication</label>
                <p class="setting-description">Add an extra layer of security to your account</p>
              </div>
              <div class="setting-control">
                <button 
                  @click="toggle2FA" 
                  :class="['security-btn', { enabled: settings.security.twoFactorEnabled }]"
                >
                  {{ settings.security.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA' }}
                </button>
              </div>
            </div>
  
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Change Password</label>
                <p class="setting-description">Update your account password</p>
              </div>
              <div class="setting-control">
                <button @click="showChangePassword = true" class="security-btn">
                  Change Password
                </button>
              </div>
            </div>
  
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Session Management</label>
                <p class="setting-description">View and manage your active sessions</p>
              </div>
              <div class="setting-control">
                <button @click="showSessions = true" class="security-btn">
                  Manage Sessions
                </button>
              </div>
            </div>
          </div>
        </div>
  
        <!-- Account Management -->
        <div class="settings-section danger-zone">
          <h3>⚠️ Danger Zone</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Export Data</label>
                <p class="setting-description">Download all your betting data and history</p>
              </div>
              <div class="setting-control">
                <button @click="exportData" class="export-btn">
                  Export Data
                </button>
              </div>
            </div>
  
            <div class="setting-item">
              <div class="setting-info">
                <label class="setting-label">Delete Account</label>
                <p class="setting-description">Permanently delete your account and all data</p>
              </div>
              <div class="setting-control">
                <button @click="showDeleteConfirm = true" class="delete-btn">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
  
      <!-- Change Password Modal -->
      <div v-if="showChangePassword" class="modal-overlay" @click="showChangePassword = false">
        <div class="modal" @click.stop>
          <h3>Change Password</h3>
          <form @submit.prevent="changePassword">
            <div class="form-group">
              <label>Current Password</label>
              <input 
                v-model="passwordForm.current" 
                type="password" 
                required 
                placeholder="Enter current password"
              />
            </div>
            <div class="form-group">
              <label>New Password</label>
              <input 
                v-model="passwordForm.new" 
                type="password" 
                required 
                minlength="8"
                placeholder="Enter new password"
              />
            </div>
            <div class="form-group">
              <label>Confirm New Password</label>
              <input 
                v-model="passwordForm.confirm" 
                type="password" 
                required 
                placeholder="Confirm new password"
              />
            </div>
            <div class="modal-actions">
              <button type="button" @click="showChangePassword = false">Cancel</button>
              <button type="submit" :disabled="!isPasswordFormValid">
                Change Password
              </button>
            </div>
          </form>
        </div>
      </div>
  
      <!-- Delete Account Confirmation -->
      <div v-if="showDeleteConfirm" class="modal-overlay" @click="showDeleteConfirm = false">
        <div class="modal danger-modal" @click.stop>
          <h3>⚠️ Delete Account</h3>
          <p>This action cannot be undone. All your data will be permanently deleted.</p>
          <div class="form-group">
            <label>Type "DELETE" to confirm</label>
            <input 
              v-model="deleteConfirmText" 
              type="text" 
              placeholder="Type DELETE to confirm"
            />
          </div>
          <div class="modal-actions">
            <button @click="showDeleteConfirm = false">Cancel</button>
            <button 
              @click="deleteAccount" 
              :disabled="deleteConfirmText !== 'DELETE'"
              class="delete-btn"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
  
      <!-- Save Status -->
      <div v-if="saveStatus.show" :class="['save-toast', saveStatus.type]">
        {{ saveStatus.message }}
      </div>
    </div>
  </template>
  
  <script>
  import { ref, computed, onMounted } from 'vue'
  
  export default {
    name: 'SettingsPage',
    setup() {
      const settings = ref({
        notifications: {
          push: true,
          email: false,
          betReminders: '24hours'
        },
        privacy: {
          publicProfile: true,