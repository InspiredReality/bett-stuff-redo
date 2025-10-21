<template>
  <div class="app-container">
    <AppHeader />
    <PageContent />
    <AppNavigation />
  </div>
</template>

<script>
import AppHeader from './components/layout/AppHeader.vue'
import PageContent from './components/layout/PageContent.vue'
import AppNavigation from './components/layout/AppNavigation.vue'

export default {
  name: 'App',
  components: {
    AppHeader,
    PageContent,
    AppNavigation
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f5f5f5;
  height: 100vh;
  overflow: hidden;
}

.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

@media (min-width: 768px) {
  .app-container {
    max-width: 400px;
    margin: 0 auto;
    border-radius: 20px;
    overflow: hidden;
    margin-top: 2rem;
    height: calc(100vh - 4rem);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  }
}
</style>