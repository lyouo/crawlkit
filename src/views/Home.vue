<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  Document,
  Tickets,
  Cookie,
  Notebook,
  MagicStick,
  Monitor,
  DocumentCopy,
  Clock,
  Lock,
  Link,
  ArrowRight,
  Promotion
} from '@element-plus/icons-vue'

const iconMap = {
  Document,
  Tickets,
  Cookie,
  Notebook,
  MagicStick,
  Monitor,
  DocumentCopy,
  Clock,
  Lock,
  Link,
  ArrowRight,
  Promotion
}

const router = useRouter()

// Tool configuration with 12 tools
const tools = ref([
  {
    id: 'json',
    name: 'JSON格式化',
    description: '格式化和验证JSON数据',
    icon: iconMap.Document,
    color: '#409EFF',
    route: '/json'
  },
  {
    id: 'header',
    name: 'Header格式化',
    description: '解析和格式化HTTP请求头',
    icon: iconMap.Tickets,
    color: '#67C23A',
    route: '/header'
  },
  {
    id: 'cookie',
    name: 'Cookie格式化',
    description: '解析和格式化Cookie字符串',
    icon: iconMap.Cookie,
    color: '#E6A23C',
    route: '/cookie'
  },
  {
    id: 'dict',
    name: '字典格式化',
    description: '格式化Python字典字符串',
    icon: iconMap.Notebook,
    color: '#F56C6C',
    route: '/dict'
  },
  {
    id: 'js',
    name: 'JS美化',
    description: '格式化和美化JavaScript代码',
    icon: iconMap.MagicStick,
    color: '#909399',
    route: '/js'
  },
  {
    id: 'html',
    name: 'HTML渲染',
    description: '实时预览HTML渲染效果',
    icon: iconMap.Monitor,
    color: '#409EFF',
    route: '/html'
  },
  {
    id: 'diff',
    name: '文本对比',
    description: '比较两段文本的差异',
    icon: iconMap.DocumentCopy,
    color: '#67C23A',
    route: '/diff'
  },
  {
    id: 'time',
    name: '时间转换',
    description: '时间戳与日期时间互转',
    icon: iconMap.Clock,
    color: '#E6A23C',
    route: '/time'
  },
  {
    id: 'crypto',
    name: '加密解密',
    description: '支持多种加密算法',
    icon: iconMap.Lock,
    color: '#F56C6C',
    route: '/crypto'
  },
  {
    id: 'url',
    name: 'URL编解码',
    description: 'URL编码和解码工具',
    icon: iconMap.Link,
    color: '#909399',
    route: '/url'
  },
  {
    id: 'curl',
    name: 'Curl转Python',
    description: '将curl命令转为Python代码',
    icon: iconMap.Promotion,
    color: '#409EFF',
    route: '/curl'
  }
])

// Navigate to tool page
const navigateToTool = (route) => {
  router.push(route)
}
</script>

<template>
  <div class="home-container">
    <!-- Page Title -->
    <div class="page-header">
      <h2 class="page-title">工具列表</h2>
      <p class="page-description">选择你需要使用的工具</p>
    </div>

    <!-- Tool Grid -->
    <el-row :gutter="24" class="tool-grid">
      <el-col
        v-for="tool in tools"
        :key="tool.id"
        :xs="24"
        :sm="12"
        :md="8"
        :lg="6"
        :xl="6"
        class="tool-col"
      >
        <el-card
          class="tool-card"
          :body-style="{ padding: '24px' }"
          shadow="hover"
          @click="navigateToTool(tool.route)"
        >
          <!-- Tool Icon -->
          <div class="tool-icon" :style="{ backgroundColor: tool.color }">
            <el-icon :size="28">
              <component :is="tool.icon" />
            </el-icon>
          </div>

          <!-- Tool Info -->
          <div class="tool-info">
            <h3 class="tool-name">{{ tool.name }}</h3>
            <p class="tool-description">{{ tool.description }}</p>
          </div>

          <!-- Arrow Indicator -->
          <div class="tool-arrow">
            <el-icon :size="18">
              <ArrowRight />
            </el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.home-container {
  width: 100%;
}

/* Page Header - matching spidertools.cn */
.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.page-description {
  font-size: 1rem;
  color: #505d6b;
  font-weight: 400;
}

/* Tool Grid */
.tool-grid {
  margin-top: 1.5rem;
}

.tool-col {
  margin-bottom: 24px;
}

/* Tool Card - matching spidertools.cn */
.tool-card {
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid rgba(0, 0, 0, 0.07);
  border-radius: 2px;
  height: 100%;
}

.tool-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08) !important;
  border-color: #42b983;
}

.tool-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
}

/* Tool Icon */
.tool-icon {
  width: 48px;
  height: 48px;
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

/* Tool Info */
.tool-info {
  flex: 1;
  min-width: 0;
}

.tool-name {
  font-size: 1rem;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 0.25rem 0;
}

.tool-description {
  font-size: 0.875rem;
  color: #505d6b;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Tool Arrow */
.tool-arrow {
  color: #c0c4cc;
  flex-shrink: 0;
  transition: color 0.3s ease, transform 0.3s ease;
}

.tool-card:hover .tool-arrow {
  color: #42b983;
  transform: translateX(3px);
}

/* Responsive Design */
@media (max-width: 768px) {
  .page-title {
    font-size: 1.5rem;
  }

  .page-description {
    font-size: 0.875rem;
  }

  .tool-col {
    margin-bottom: 16px;
  }

  .tool-card :deep(.el-card__body) {
    padding: 20px !important;
    gap: 12px;
  }

  .tool-icon {
    width: 44px;
    height: 44px;
  }

  .tool-name {
    font-size: 0.95rem;
  }

  .tool-description {
    font-size: 0.8rem;
  }
}
</style>
