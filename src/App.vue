<script setup>
import Sidebar from './components/Sidebar.vue'
</script>

<template>
  <div class="app-container">
    <!-- Left Sidebar Navigation -->
    <Sidebar class="app-sidebar" />

    <!-- Main Content Area -->
    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<style>
/* Global styles - matching spidertools.cn */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

html {
  height: 100%;
  overflow: hidden;
}

body {
  height: 100%;
  overflow: hidden;
  margin: 0;
  padding: 0;
  font-family: 'Source Sans Pro', 'Helvetica Neue', Arial, sans-serif;
  font-size: 15px;
  color: #34495e;
  background-color: #f8f9fa;
  letter-spacing: 0;
  line-height: 1.6rem;
}

#app {
  height: 100vh;
  width: 100vw;
  margin: 0;
  padding: 0;
}

/* Ensure no scrollbar on body */
html::-webkit-scrollbar,
body::-webkit-scrollbar {
  display: none;
}

html {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>

<style scoped>
/* Split-pane Layout Container */
.app-container {
  display: flex;
  height: 100vh;
  width: 100%;
  background-color: #fff;
}

/* Left Sidebar */
.app-sidebar {
  width: 200px;
  flex-shrink: 0;
  height: 100%;
}

/* Main Content Area */
.app-main {
  flex: 1;
  overflow: auto;
  background-color: #f8f9fa;
  height: 100%;
}

/* Responsive Design */
@media (max-width: 768px) {
  .app-sidebar {
    display: none;
  }

  .app-main {
    width: 100%;
  }
}
</style>
