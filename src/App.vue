<script setup>
import { ref } from 'vue'
import Sidebar from './components/Sidebar.vue'

// Mobile sidebar state
const isMobileSidebarOpen = ref(false)

// Toggle mobile sidebar
const toggleMobileSidebar = () => {
  isMobileSidebarOpen.value = !isMobileSidebarOpen.value
}

// Close mobile sidebar
const closeMobileSidebar = () => {
  isMobileSidebarOpen.value = false
}
</script>

<template>
  <div class="app-container">
    <!-- Mobile Hamburger Menu Button -->
    <button
      class="hamburger-menu"
      @click="toggleMobileSidebar"
      v-if="!isMobileSidebarOpen"
      title="打开菜单"
    >
      <svg class="hamburger-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
      </svg>
    </button>

    <!-- Mobile Overlay -->
    <div
      class="mobile-overlay"
      v-if="isMobileSidebarOpen"
      @click="closeMobileSidebar"
    ></div>

    <!-- Left Sidebar Navigation -->
    <Sidebar
      class="app-sidebar"
      :class="{ 'mobile-sidebar-open': isMobileSidebarOpen }"
    />

    <!-- Mobile Close Button -->
    <button
      class="mobile-close-btn"
      v-if="isMobileSidebarOpen"
      @click="closeMobileSidebar"
      title="关闭菜单"
    >
      <svg class="close-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>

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

/* Hamburger Menu Button */
.hamburger-menu {
  position: fixed;
  top: 12px;
  left: 12px;
  z-index: 1001;
  display: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.hamburger-menu:hover {
  background-color: #f8f9fa;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
}

.hamburger-icon {
  width: 24px;
  height: 24px;
  stroke: #495057;
}

/* Mobile Overlay */
.mobile-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: none;
}

/* Mobile Close Button */
.mobile-close-btn {
  position: fixed;
  top: 12px;
  left: 170px;
  z-index: 1001;
  display: none;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background-color: #d73a49;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease;
}

.mobile-close-btn:hover {
  background-color: #c82333;
}

.close-icon {
  width: 18px;
  height: 18px;
  stroke: #ffffff;
}

/* Responsive Design */
@media (max-width: 768px) {
  .app-sidebar {
    position: fixed;
    left: -200px;
    top: 0;
    height: 100vh;
    z-index: 1000;
    transition: left 0.3s ease;
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  }

  .app-sidebar.mobile-sidebar-open {
    left: 0;
  }

  .hamburger-menu {
    display: flex;
  }

  .mobile-overlay {
    display: block;
  }

  .mobile-close-btn {
    display: flex;
  }

  .app-main {
    width: 100%;
  }
}
</style>
