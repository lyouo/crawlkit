<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import hljs from 'highlight.js'
import json from 'highlight.js/lib/languages/json'
import JsonToolbar from '@/components/JsonToolbar.vue'

// Register JSON language for highlight.js
hljs.registerLanguage('json', json)

// Reactive state
const jsonContent = ref('')
const parsedJson = ref(null)
const isProcessing = ref(false)

// Editor refs
const editorTextarea = ref(null)
const highlightedDiv = ref(null)
const editorContainer = ref(null)

// Toolbar state
const maxLevel = ref(5)
const collapsed = ref(false)
const removeEscape = ref(false)
const isFullscreen = ref(false)
const searchTerm = ref('')

// Store original JSON content before transformations (for restoration)
const originalJsonContent = ref('')

// Store expanded JSON content before collapsing (for restoration)
const expandedJsonContent = ref('')

// Computed: Item count for toolbar
const itemCount = computed(() => {
  if (!parsedJson.value) return 0
  if (Array.isArray(parsedJson.value)) {
    return parsedJson.value.length
  }
  if (typeof parsedJson.value === 'object' && parsedJson.value !== null) {
    return Object.keys(parsedJson.value).length
  }
  return 1
})

// Format JSON
const formatJson = async () => {
  try {
    if (!jsonContent.value.trim()) {
      parsedJson.value = null
      return
    }

    isProcessing.value = true
    const parsed = JSON.parse(jsonContent.value)
    parsedJson.value = parsed

    // Auto-format with 2-space indentation
    const formatted = JSON.stringify(parsed, null, 2)
    jsonContent.value = formatted
  } catch (error) {
    ElMessage.error('JSON格式错误: ' + error.message)
    parsedJson.value = null
  } finally {
    isProcessing.value = false
  }
}

// Helper function to recursively sort object keys
const sortObjectKeys = (obj) => {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  if (Array.isArray(obj)) {
    return obj.map(sortObjectKeys)
  }

  const sortedObj = {}
  const sortedKeys = Object.keys(obj).sort()
  for (const key of sortedKeys) {
    sortedObj[key] = sortObjectKeys(obj[key])
  }
  return sortedObj
}

// Helper function to recursively remove escape sequences from string values
const removeEscapesFromJson = (obj) => {
  if (typeof obj === 'string') {
    // Replace escaped characters with actual characters
    return obj
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t')
      .replace(/\\r/g, '\r')
  }

  if (Array.isArray(obj)) {
    return obj.map(removeEscapesFromJson)
  }

  if (obj !== null && typeof obj === 'object') {
    const result = {}
    for (const key in obj) {
      result[key] = removeEscapesFromJson(obj[key])
    }
    return result
  }

  return obj
}

// Helper function to collapse nested JSON structures to level 1
const collapseJson = (obj, currentLevel = 0) => {
  // If we're beyond level 0, return placeholder
  if (currentLevel > 0) {
    if (Array.isArray(obj)) {
      return '[...]'
    }
    if (obj !== null && typeof obj === 'object') {
      return '{...}'
    }
    return obj
  }

  // At level 0, process the structure
  if (Array.isArray(obj)) {
    // For arrays, show each element but collapse their contents
    return obj.map(item => {
      if (Array.isArray(item)) {
        return '[...]'
      }
      if (item !== null && typeof item === 'object') {
        return '{...}'
      }
      return item
    })
  }

  if (obj !== null && typeof obj === 'object') {
    // For objects, show each key but collapse nested values
    const result = {}
    for (const key in obj) {
      if (Array.isArray(obj[key])) {
        result[key] = '[...]'
      } else if (obj[key] !== null && typeof obj[key] === 'object') {
        result[key] = '{...}'
      } else {
        result[key] = obj[key]
      }
    }
    return result
  }

  return obj
}

// Helper function to limit JSON nesting depth to specified level
const limitJsonLevel = (obj, currentLevel = 0, maxLevel = 5) => {
  // If we're at or beyond maxLevel, return placeholder
  if (currentLevel >= maxLevel) {
    if (Array.isArray(obj)) {
      return '[...]'
    }
    if (obj !== null && typeof obj === 'object') {
      return '{...}'
    }
    return obj
  }

  // Process arrays recursively
  if (Array.isArray(obj)) {
    return obj.map(item => limitJsonLevel(item, currentLevel + 1, maxLevel))
  }

  // Process objects recursively
  if (obj !== null && typeof obj === 'object') {
    const result = {}
    for (const key in obj) {
      result[key] = limitJsonLevel(obj[key], currentLevel + 1, maxLevel)
    }
    return result
  }

  // Return primitive values as-is
  return obj
}

// Highlight JSON syntax
const highlightedJson = computed(() => {
  if (!jsonContent.value) return ''
  try {
    const result = hljs.highlight(jsonContent.value, { language: 'json' })
    let highlighted = result.value

    // Apply search highlighting if search term is present
    if (searchTerm.value) {
      const term = searchTerm.value
      // Create a regex to match the search term (case-insensitive)
      const regex = new RegExp(`(${escapeRegex(term)})`, 'gi')
      // Wrap matches in <mark> tags
      highlighted = highlighted.replace(regex, '<mark>$1</mark>')
    }

    return highlighted
  } catch {
    return jsonContent.value
  }
})

// Helper function to escape special regex characters
const escapeRegex = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Handle input event - update content
const handleInput = (event) => {
  jsonContent.value = event.target.value
  // Try to parse for item count, but don't format yet
  try {
    if (jsonContent.value.trim()) {
      parsedJson.value = JSON.parse(jsonContent.value)
    }
  } catch {
    // Invalid JSON, keep old parsed value or set to null
    if (!jsonContent.value.trim()) {
      parsedJson.value = null
    }
  }
}

// Handle paste event - get plain text and auto-format
const handlePaste = async (event) => {
  event.preventDefault()
  const pastedText = event.clipboardData.getData('text')
  const textarea = event.target

  // Get cursor position
  const start = textarea.selectionStart
  const end = textarea.selectionEnd

  // Insert pasted text
  const newValue =
    jsonContent.value.substring(0, start) +
    pastedText +
    jsonContent.value.substring(end)

  jsonContent.value = newValue

  // Wait for DOM update then format
  await nextTick()
  formatJson()

  // Restore cursor position
  await nextTick()
  if (editorTextarea.value) {
    const newPosition = start + pastedText.length
    editorTextarea.value.setSelectionRange(newPosition, newPosition)
  }
}

// Handle blur event - format on exit
const handleBlur = () => {
  formatJson()
}

// Sync scroll between textarea and highlighted div
const syncScroll = () => {
  if (editorTextarea.value && highlightedDiv.value) {
    highlightedDiv.value.scrollTop = editorTextarea.value.scrollTop
    highlightedDiv.value.scrollLeft = editorTextarea.value.scrollLeft
  }
}

// Handle tab key - insert spaces instead of changing focus
const handleTab = (event) => {
  if (event.key === 'Tab') {
    event.preventDefault()
    const textarea = event.target
    const start = textarea.selectionStart
    const end = textarea.selectionEnd

    // Insert 2 spaces for tab
    const newValue =
      jsonContent.value.substring(0, start) +
      '  ' +
      jsonContent.value.substring(end)

    jsonContent.value = newValue

    // Move cursor after inserted spaces
    nextTick(() => {
      textarea.selectionStart = textarea.selectionEnd = start + 2
    })
  }
}

// Toolbar action handlers
const handleSearch = async () => {
  try {
    if (!jsonContent.value.trim()) {
      ElMessage.warning('请先输入JSON数据')
      return
    }

    const { value } = await ElMessageBox.prompt(
      '请输入要搜索的内容',
      '搜索JSON',
      {
        confirmButtonText: '搜索',
        cancelButtonText: '取消',
        inputValue: searchTerm.value,
        inputPlaceholder: '输入关键字...',
        autofocus: true
      }
    )

    if (!value || !value.trim()) {
      // Clear search if empty value provided
      searchTerm.value = ''
      ElMessage.info('已清除搜索')
      return
    }

    searchTerm.value = value.trim()

    // Count matches in the original JSON content
    const regex = new RegExp(escapeRegex(searchTerm.value), 'gi')
    const matches = jsonContent.value.match(regex)
    const count = matches ? matches.length : 0

    if (count > 0) {
      ElMessage.success(`找到 ${count} 个匹配项`)
    } else {
      ElMessage.warning('未找到匹配项')
    }
  } catch {
    // User cancelled the prompt
    searchTerm.value = ''
  }
}

const handleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value

  // Apply fullscreen styles
  if (isFullscreen.value && editorContainer.value) {
    // Enter fullscreen
    editorContainer.value.classList.add('fullscreen-mode')
    document.body.style.overflow = 'hidden'
    ElMessage.success('已进入全屏模式，按 ESC 退出')
  } else {
    // Exit fullscreen
    if (editorContainer.value) {
      editorContainer.value.classList.remove('fullscreen-mode')
    }
    document.body.style.overflow = ''
  }
}

// Handle ESC key to exit fullscreen
const handleKeydown = (event) => {
  if (event.key === 'Escape' && isFullscreen.value) {
    isFullscreen.value = false
    if (editorContainer.value) {
      editorContainer.value.classList.remove('fullscreen-mode')
    }
    document.body.style.overflow = ''
  }
}

// Add event listener for ESC key on mount
import { onMounted, onUnmounted } from 'vue'

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})

const handleCollapse = (isCollapsed) => {
  try {
    if (!parsedJson.value) {
      ElMessage.warning('请先输入有效的JSON数据')
      return
    }

    collapsed.value = isCollapsed

    if (isCollapsed) {
      // Save the current expanded content
      expandedJsonContent.value = jsonContent.value

      // Collapse the JSON to show only first level
      const collapsedData = collapseJson(parsedJson.value)

      // Format and update editor content
      const formatted = JSON.stringify(collapsedData, null, 2)
      jsonContent.value = formatted

      ElMessage.success('已折叠')
    } else {
      // Restore the expanded content
      if (expandedJsonContent.value) {
        jsonContent.value = expandedJsonContent.value
        expandedJsonContent.value = ''
      }

      ElMessage.success('已展开')
    }
  } catch (error) {
    ElMessage.error('操作失败: ' + error.message)
  }
}

const handleLevelChange = (level) => {
  try {
    if (!parsedJson.value) {
      ElMessage.warning('请先输入有效的JSON数据')
      return
    }

    maxLevel.value = level

    // Limit the JSON to the specified level (always from full parsedJson)
    const limited = limitJsonLevel(parsedJson.value, 0, level)

    // Format and update editor content
    const formatted = JSON.stringify(limited, null, 2)
    jsonContent.value = formatted

    ElMessage.success('层级: ' + level)
  } catch (error) {
    ElMessage.error('操作失败: ' + error.message)
  }
}

const handleRemoveEscape = (isRemoved) => {
  try {
    if (!parsedJson.value) {
      ElMessage.warning('请先输入有效的JSON数据')
      return
    }

    removeEscape.value = isRemoved

    if (isRemoved) {
      // Save the current content before removing escapes (if not already saved)
      if (!originalJsonContent.value) {
        originalJsonContent.value = jsonContent.value
      }

      // Remove escape sequences from string values in the parsed JSON
      const unescaped = removeEscapesFromJson(parsedJson.value)

      // Update editor content with unescaped JSON
      const formatted = JSON.stringify(unescaped, null, 2)
      jsonContent.value = formatted

      ElMessage.success('已去除转义')
    } else {
      // Restore the original content with escape sequences
      if (originalJsonContent.value) {
        jsonContent.value = originalJsonContent.value
        originalJsonContent.value = ''
      }

      ElMessage.success('已恢复转义')
    }
  } catch (error) {
    ElMessage.error('操作失败: ' + error.message)
  }
}

const handleSort = () => {
  try {
    if (!parsedJson.value) {
      ElMessage.warning('请先输入有效的JSON数据')
      return
    }

    // Sort object keys recursively
    const sorted = sortObjectKeys(parsedJson.value)
    parsedJson.value = sorted

    // Update editor content with sorted JSON
    const formatted = JSON.stringify(sorted, null, 2)
    jsonContent.value = formatted

    ElMessage.success('已排序')
  } catch (error) {
    ElMessage.error('排序失败: ' + error.message)
  }
}

const handleCompress = () => {
  try {
    if (!parsedJson.value) {
      ElMessage.warning('请先输入有效的JSON数据')
      return
    }

    // Compress JSON - remove all whitespace
    const minified = JSON.stringify(parsedJson.value, null, 0)
    jsonContent.value = minified

    ElMessage.success('已压缩')
  } catch (error) {
    ElMessage.error('压缩失败: ' + error.message)
  }
}

const handleCopy = async () => {
  try {
    if (!jsonContent.value.trim()) {
      ElMessage.warning('没有可复制的内容')
      return
    }

    // Modern clipboard API (Chrome 66+, Firefox 63+, Safari 13.1+, Edge 79+)
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(jsonContent.value)
      ElMessage.success('已复制到剪贴板')
      return
    }

    // Fallback for older browsers using execCommand
    const textarea = document.createElement('textarea')
    textarea.value = jsonContent.value
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()

    const successful = document.execCommand('copy')
    document.body.removeChild(textarea)

    if (successful) {
      ElMessage.success('已复制到剪贴板')
    } else {
      throw new Error('execCommand failed')
    }
  } catch (error) {
    ElMessage.error('复制失败: ' + error.message)
  }
}
</script>

<template>
  <div class="json-page">
    <!-- Toolbar -->
    <JsonToolbar
      :item-count="itemCount"
      :is-fullscreen="isFullscreen"
      @search="handleSearch"
      @fullscreen="handleFullscreen"
      @collapse="handleCollapse"
      @level-change="handleLevelChange"
      @remove-escape="handleRemoveEscape"
      @sort="handleSort"
      @compress="handleCompress"
      @copy="handleCopy"
    />

    <!-- Editor Area -->
    <main ref="editorContainer" class="json-editor-container" role="main" aria-label="JSON编辑器">
      <div class="json-editor-wrapper">
        <!-- Syntax Highlighted Display (background layer) -->
        <div
          ref="highlightedDiv"
          class="json-editor-highlight"
          v-html="highlightedJson"
          aria-hidden="true"
        />
        <!-- Textarea for editing (foreground layer) -->
        <textarea
          ref="editorTextarea"
          class="json-editor-textarea"
          v-model="jsonContent"
          @input="handleInput"
          @paste="handlePaste"
          @blur="handleBlur"
          @scroll="syncScroll"
          @keydown="handleTab"
          :placeholder="'请输入或粘贴 JSON 数据...'"
          spellcheck="false"
          aria-label="JSON编辑器"
          :aria-describedby="jsonContent ? 'status-bar' : undefined"
        />
      </div>
    </main>

    <!-- Status Bar -->
    <div id="status-bar" class="status-bar" role="contentinfo" aria-live="polite" aria-atomic="true">
      <span class="status-text">{{ itemCount }} items</span>
    </div>
  </div>
</template>

<style scoped>
/* Page Container */
.json-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #f8f9fa;
  overflow: hidden;
}

/* Editor Container */
.json-editor-container {
  flex: 1;
  overflow: auto;
  padding: 16px;
  background-color: #ffffff;
  border-radius: 4px;
  margin: 16px;
  margin-bottom: 0;
}

/* Editor Wrapper - positions textarea and highlighted div */
.json-editor-wrapper {
  position: relative;
  min-height: 100%;
}

/* Syntax Highlighted Display (background layer) */
.json-editor-highlight {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  min-height: 200px;
  font-family: 'Courier New', Courier, monospace;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-all;
  padding: 8px;
  margin: 0;
  border: none;
  overflow: hidden;
  pointer-events: none;
  color: #303133;
  z-index: 1;
}

/* Textarea for editing (foreground layer) */
.json-editor-textarea {
  position: relative;
  width: 100%;
  min-height: 200px;
  font-family: 'Courier New', Courier, monospace;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-all;
  padding: 8px;
  margin: 0;
  border: none;
  background: transparent;
  color: transparent;
  outline: none;
  resize: none;
  overflow: auto;
  z-index: 2;
  caret-color: #303133;
}

.json-editor-textarea::placeholder {
  color: #909399;
}

/* Focus indicator for textarea */
.json-editor-textarea:focus-visible {
  outline: 2px solid #007bff;
  outline-offset: -2px;
}

.json-editor-textarea:focus {
  outline: none;
}

.json-editor-textarea::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.json-editor-textarea::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.json-editor-textarea::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

.json-editor-textarea::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* Firefox scrollbar support */
@supports (scrollbar-width: thin) {
  .json-editor-textarea {
    scrollbar-width: thin;
    scrollbar-color: #888 #f1f1f1;
  }
}

.json-editor-textarea:hover {
  scrollbar-color: #555 #f1f1f1;
}

/* Status Bar */
.status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background-color: #f8f9fa;
  border-top: 1px solid #dee2e6;
  min-height: 40px;
  flex-shrink: 0;
}

.status-text {
  font-size: 13px;
  color: #6c757d;
  font-weight: 500;
}

/* Syntax Highlighting */
.json-editor-highlight :deep(.hljs) {
  background: transparent;
  padding: 0;
}

.json-editor-highlight :deep(.hljs-key) {
  color: #9c27b0;
}

.json-editor-highlight :deep(.hljs-string) {
  color: #28a745;
}

.json-editor-highlight :deep(.hljs-number) {
  color: #007bff;
}

.json-editor-highlight :deep(.hljs-literal) {
  color: #007bff;
}

.json-editor-highlight :deep(.hljs-boolean) {
  color: #007bff;
}

.json-editor-highlight :deep(.hljs-null) {
  color: #6f42c1;
}

/* Search Highlighting */
.json-editor-highlight :deep(mark) {
  background-color: #ffeb3b;
  color: #303133;
  padding: 0 2px;
  border-radius: 2px;
  font-weight: bold;
}

/* Responsive Design */
@media (max-width: 768px) {
  .json-editor-container {
    padding: 12px;
  }

  .json-editor {
    font-size: 13px;
  }

  .status-bar {
    padding: 6px 12px;
  }

  .status-text {
    font-size: 12px;
  }
}

/* Fullscreen Mode */
.json-editor-container.fullscreen-mode {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background-color: #ffffff;
  padding: 16px;
  overflow: auto;
}

.json-editor-container.fullscreen-mode .json-editor-wrapper {
  height: 100%;
}

.json-editor-container.fullscreen-mode .json-editor-highlight,
.json-editor-container.fullscreen-mode .json-editor-textarea {
  min-height: calc(100vh - 100px);
}
</style>
