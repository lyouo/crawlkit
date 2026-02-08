<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// Tool configuration with 15 tools matching spec requirements
const tools = ref([
  {
    id: 'json',
    name: 'JSON格式化',
    route: '/json'
  },
  {
    id: 'json-diff',
    name: 'JSON对比',
    route: '/json-diff'
  },
  {
    id: 'header',
    name: 'Header格式化',
    route: '/header'
  },
  {
    id: 'cookie',
    name: 'Cookie格式化',
    route: '/cookie'
  },
  {
    id: 'dict',
    name: 'Dict格式化',
    route: '/dict'
  },
  {
    id: 'js',
    name: 'JS格式化',
    route: '/js'
  },
  {
    id: 'html',
    name: 'HTML格式化',
    route: '/html'
  },
  {
    id: 'curl-requests',
    name: 'curl转requests',
    route: '/curl-requests'
  },
  {
    id: 'curl-feapder',
    name: 'curl转feapder',
    route: '/curl-feapder'
  },
  {
    id: 'url-params',
    name: 'url参数提取',
    route: '/url-params'
  },
  {
    id: 'url-encode',
    name: 'url编码',
    route: '/url-encode'
  },
  {
    id: 'url-decode',
    name: 'url解码',
    route: '/url-decode'
  },
  {
    id: 'html-render',
    name: 'html渲染',
    route: '/html-render'
  },
  {
    id: 'text-decode',
    name: '文本解码',
    route: '/text-decode'
  },
  {
    id: 'text-diff',
    name: '文本对比',
    route: '/diff'
  },
  {
    id: 'time',
    name: '时间转换',
    route: '/time'
  }
])

// Navigate to tool page
const navigateToTool = (toolRoute) => {
  router.push(toolRoute)
}

// Check if current route is active
const isActive = (toolRoute) => {
  return route.path === toolRoute
}

// Handle keyboard navigation for sidebar items
const handleKeydown = (event, toolRoute) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    navigateToTool(toolRoute)
  }
}
</script>

<template>
  <div class="sidebar">
    <nav class="sidebar-nav" role="navigation" aria-label="工具导航">
      <ul class="sidebar-menu" role="list">
        <li
          v-for="tool in tools"
          :key="tool.id"
          class="sidebar-item"
          :class="{ 'sidebar-item-active': isActive(tool.route) }"
          :tabindex="0"
          role="listitem"
          @click="navigateToTool(tool.route)"
          @keydown="handleKeydown($event, tool.route)"
          :aria-current="isActive(tool.route) ? 'page' : undefined"
          :aria-label="tool.name"
        >
          <span class="sidebar-item-text">{{ tool.name }}</span>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
/* Sidebar Container - matching spidertools.cn design */
.sidebar {
  width: 200px;
  height: 100%;
  background-color: #f1f3f5;
  border-right: 1px solid #dee2e6;
  overflow-y: auto;
  flex-shrink: 0;
}

/* Sidebar Navigation */
.sidebar-nav {
  padding: 0;
  height: 100%;
}

/* Sidebar Menu */
.sidebar-menu {
  list-style: none;
  margin: 0;
  padding: 12px 0;
}

/* Sidebar Item */
.sidebar-item {
  padding: 12px 24px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  color: #34495e;
  font-size: 14px;
  border-left: 3px solid transparent;
  /* Cross-browser user-select prevention */
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  position: relative;
}

.sidebar-item:hover {
  background-color: #e9ecef;
}

/* Focus indicator for keyboard navigation */
.sidebar-item:focus-visible {
  outline: 2px solid #007bff;
  outline-offset: -2px;
  background-color: #e7f3ff;
}

.sidebar-item:focus {
  outline: none;
}

/* Active State - red text matching spidertools.cn */
.sidebar-item-active {
  color: #d73a49;
  background-color: #e8e8e8;
  border-left-color: #d73a49;
  font-weight: 500;
}

/* Item Text */
.sidebar-item-text {
  display: block;
}

/* Scrollbar Styling - Cross-browser support */

/* WebKit/Blink browsers (Chrome, Safari, Edge, Opera) */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: #f1f3f5;
}

.sidebar::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: #a0aec0;
}

/* Firefox */
@supports (scrollbar-width: thin) {
  .sidebar {
    scrollbar-width: thin;
    scrollbar-color: #cbd5e0 #f1f3f5;
  }
}

.sidebar:hover {
  scrollbar-color: #a0aec0 #f1f3f5;
}

/* Responsive Design */
@media (max-width: 768px) {
  .sidebar {
    display: none;
  }
}
</style>
