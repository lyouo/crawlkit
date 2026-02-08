<script setup>
import { ref, computed } from 'vue'

// Props
const props = defineProps({
  itemCount: {
    type: Number,
    default: 0
  },
  isFullscreen: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits([
  'search',
  'fullscreen',
  'collapse',
  'level-change',
  'remove-escape',
  'sort',
  'compress',
  'copy'
])

// State
const currentLevel = ref(5)
const removeEscapeActive = ref(false)
const collapsed = ref(false)
const levelDropdownOpen = ref(false)

// Handle toolbar actions
const handleSearch = () => {
  emit('search')
}

const handleFullscreen = () => {
  emit('fullscreen')
}

const handleCollapse = () => {
  collapsed.value = !collapsed.value
  emit('collapse', collapsed.value)
}

const handleLevelChange = (level) => {
  currentLevel.value = level
  levelDropdownOpen.value = false
  emit('level-change', level)
}

const toggleLevelDropdown = () => {
  levelDropdownOpen.value = !levelDropdownOpen.value
}

const handleRemoveEscape = () => {
  removeEscapeActive.value = !removeEscapeActive.value
  emit('remove-escape', removeEscapeActive.value)
}

const handleSort = () => {
  emit('sort')
}

const handleCompress = () => {
  emit('compress')
}

const handleCopy = () => {
  emit('copy')
}

// Computed ARIA labels for better screen reader support
const searchButtonLabel = computed(() => '搜索JSON内容')
const fullscreenButtonLabel = computed(() => props.isFullscreen ? '退出全屏' : '全屏模式')
const collapseButtonLabel = computed(() => collapsed.value ? '展开全部' : '折叠全部')
const levelDropdownLabel = computed(() => `JSON层级: ${currentLevel.value}`)
const removeEscapeButtonLabel = computed(() => removeEscapeActive.value ? '恢复转义字符' : '去除转义字符')
const sortButtonLabel = computed(() => '按字母顺序排序')
const compressButtonLabel = computed(() => '压缩JSON')
const copyButtonLabel = computed(() => '复制到剪贴板')
</script>

<template>
  <div class="json-toolbar" role="toolbar" aria-label="JSON工具栏">
    <!-- Left side: Item count and action buttons -->
    <div class="toolbar-left">
      <div class="item-count" aria-live="polite" aria-atomic="true">{{ itemCount }} items</div>

      <div class="toolbar-divider" aria-hidden="true"></div>

      <button
        class="toolbar-btn"
        @click="handleSearch"
        :aria-label="searchButtonLabel"
        type="button"
      >
        <svg class="toolbar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.35-4.35"></path>
        </svg>
      </button>

      <button
        class="toolbar-btn"
        :class="{ 'toolbar-btn-active': isFullscreen }"
        @click="handleFullscreen"
        :aria-label="fullscreenButtonLabel"
        :aria-pressed="isFullscreen"
        type="button"
      >
        <span class="btn-text">{{ isFullscreen ? '退出全屏' : '全屏' }}</span>
      </button>

      <button
        class="toolbar-btn"
        :class="{ 'toolbar-btn-active': collapsed }"
        @click="handleCollapse"
        :aria-label="collapseButtonLabel"
        :aria-pressed="collapsed"
        type="button"
      >
        <span class="btn-text">{{ collapsed ? '展开' : '折叠' }}</span>
      </button>

      <!-- Level Dropdown -->
      <div class="toolbar-dropdown" :class="{ 'dropdown-open': levelDropdownOpen }">
        <button
          class="toolbar-btn dropdown-toggle"
          @click="toggleLevelDropdown"
          :aria-label="levelDropdownLabel"
          :aria-expanded="levelDropdownOpen"
          :aria-haspopup="listbox"
          type="button"
        >
          <span class="btn-text">层级: {{ currentLevel }}</span>
          <svg class="dropdown-arrow" :class="{ 'arrow-rotated': levelDropdownOpen }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
        <div
          class="dropdown-menu"
          :class="{ 'dropdown-menu-visible': levelDropdownOpen }"
          role="listbox"
          :aria-label="选择JSON层级"
        >
          <div
            v-for="level in 10"
            :key="level"
            class="dropdown-item"
            :class="{ 'dropdown-item-active': currentLevel === level }"
            @click="handleLevelChange(level)"
            :role="option"
            :aria-selected="currentLevel === level"
            :tabindex="currentLevel === level ? 0 : -1"
          >
            {{ level }}
          </div>
        </div>
      </div>

      <button
        class="toolbar-btn"
        :class="{ 'toolbar-btn-active': removeEscapeActive }"
        @click="handleRemoveEscape"
        :aria-label="removeEscapeButtonLabel"
        :aria-pressed="removeEscapeActive"
        type="button"
      >
        <span class="btn-text">去除转义</span>
      </button>

      <button
        class="toolbar-btn"
        @click="handleSort"
        :aria-label="sortButtonLabel"
        type="button"
      >
        <span class="btn-text">排序</span>
      </button>

      <button
        class="toolbar-btn"
        @click="handleCompress"
        :aria-label="compressButtonLabel"
        type="button"
      >
        <span class="btn-text">压缩</span>
      </button>

      <button
        class="toolbar-btn"
        @click="handleCopy"
        :aria-label="copyButtonLabel"
        type="button"
      >
        <span class="btn-text">复制</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* Toolbar Container */
.json-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #dee2e6;
  min-height: 48px;
}

/* Left side controls */
.toolbar-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Item count display */
.item-count {
  font-size: 13px;
  color: #6c757d;
  font-weight: 500;
  white-space: nowrap;
}

/* Toolbar divider */
.toolbar-divider {
  width: 1px;
  height: 20px;
  background-color: #dee2e6;
  margin: 0 4px;
}

/* Toolbar button */
.toolbar-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background-color: #f0f0f0;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  color: #495057;
  transition: all 0.2s ease;
  white-space: nowrap;
  /* Cross-browser user-select prevention */
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}

.toolbar-btn:hover {
  background-color: #e9ecef;
  border-color: #adb5bd;
}

.toolbar-btn:active {
  background-color: #dee2e6;
}

/* Focus indicator for keyboard navigation */
.toolbar-btn:focus-visible {
  outline: 2px solid #007bff;
  outline-offset: 2px;
}

.toolbar-btn:focus {
  outline: none;
}

/* Active state for toggle buttons */
.toolbar-btn-active {
  background-color: #d73a49;
  color: #ffffff;
  border-color: #d73a49;
}

.toolbar-btn-active:hover {
  background-color: #c82333;
  border-color: #c82333;
}

/* Button text */
.btn-text {
  font-size: 13px;
  line-height: 1;
}

/* Toolbar icon */
.toolbar-icon {
  width: 16px;
  height: 16px;
  stroke: currentColor;
}

/* Dropdown container */
.toolbar-dropdown {
  position: relative;
  display: inline-block;
}

.dropdown-toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding-right: 8px;
}

/* Dropdown arrow */
.dropdown-arrow {
  width: 12px;
  height: 12px;
  stroke: currentColor;
  transition: transform 0.2s ease;
}

.dropdown-arrow.arrow-rotated {
  transform: rotate(180deg);
}

/* Dropdown menu */
.dropdown-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  min-width: 80px;
  max-height: 300px;
  overflow-y: auto;
  z-index: 1000;
  display: none;
}

.dropdown-menu.dropdown-menu-visible {
  display: block;
}

/* Dropdown item */
.dropdown-item {
  padding: 8px 16px;
  font-size: 13px;
  color: #495057;
  cursor: pointer;
  transition: background-color 0.15s ease;
  white-space: nowrap;
}

.dropdown-item:hover {
  background-color: #f8f9fa;
}

.dropdown-item-active {
  background-color: #e7f3ff;
  color: #007bff;
  font-weight: 500;
}

/* Focus indicator for dropdown items */
.dropdown-item:focus-visible {
  outline: 2px solid #007bff;
  outline-offset: -2px;
  background-color: #e7f3ff;
}

.dropdown-item:focus {
  outline: none;
}

/* Responsive Design */
@media (max-width: 1200px) {
  .toolbar-left {
    flex-wrap: wrap;
  }

  .toolbar-btn {
    padding: 6px 8px;
    font-size: 12px;
  }

  .btn-text {
    font-size: 12px;
  }
}

@media (max-width: 768px) {
  .json-toolbar {
    padding: 8px 12px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .toolbar-left {
    width: 100%;
    overflow-x: auto;
    padding-bottom: 4px;
  }

  .toolbar-btn {
    padding: 10px 12px;
    min-height: 44px;
    min-width: 44px;
    flex-shrink: 0;
  }

  .toolbar-icon {
    width: 18px;
    height: 18px;
  }
}
</style>
