/**
 * E2E Tests for JSON Formatter Tool
 * Tests the new split-pane layout with sidebar and toolbar
 *
 * Test Coverage:
 * - Sidebar navigation with 16 tool options
 * - Toolbar with 9 interactive controls
 * - JSON formatting and validation
 * - Advanced features: sort, compress, remove escape, collapse, level control, fullscreen, search, copy
 * - Layout verification and responsive design
 */

import { test, expect } from '@playwright/test'

// Helper function to wait for JSON formatting
const waitForJsonFormat = async (page) => {
  await page.waitForTimeout(100) // Small delay for formatting to complete
}

// Helper function to input JSON
const inputJson = async (page, json) => {
  const editor = page.locator('.json-textarea')
  await editor.fill(json)
  await waitForJsonFormat(page)
}

// Helper function to get toolbar button by title
const getToolbarButton = (page, title) => {
  return page.locator(`.toolbar-button[title="${title}"]`)
}

test.describe('JSON Formatter - New UI Structure', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/json')
    // Wait for page to load completely
    await page.waitForLoadState('networkidle')
  })

  test.describe('Layout Verification', () => {
    test('should display split-pane layout with sidebar and main content', async ({ page }) => {
      // Check sidebar exists
      const sidebar = page.locator('.app-sidebar')
      await expect(sidebar).toBeVisible()

      // Check main content area exists
      const mainContent = page.locator('.app-main')
      await expect(mainContent).toBeVisible()

      // Check JSON page container
      const jsonPage = page.locator('.json-page')
      await expect(jsonPage).toBeVisible()
    })

    test('should display sidebar with all 16 tool options', async ({ page }) => {
      const sidebarItems = page.locator('.sidebar-item')
      const count = await sidebarItems.count()

      expect(count).toBe(16)

      // Verify first few items
      await expect(sidebarItems.nth(0)).toContainText('JSON格式化')
      await expect(sidebarItems.nth(1)).toContainText('JSON对比')
      await expect(sidebarItems.nth(2)).toContainText('Header格式化')
    })

    test('should highlight JSON格式化 as active in sidebar', async ({ page }) => {
      const jsonFormatterItem = page.locator('.sidebar-item').filter({ hasText: 'JSON格式化' })
      await expect(jsonFormatterItem).toHaveClass(/active/)
    })

    test('should display toolbar with all 9 controls', async ({ page }) => {
      // Check toolbar exists
      const toolbar = page.locator('.json-toolbar')
      await expect(toolbar).toBeVisible()

      // Check item count display
      const itemCount = page.locator('.item-count')
      await expect(itemCount).toBeVisible()

      // Check all toolbar buttons
      const buttons = page.locator('.toolbar-button')
      const buttonCount = await buttons.count()
      expect(buttonCount).toBeGreaterThanOrEqual(8) // At least 8 buttons (excluding level dropdown)

      // Verify specific buttons exist by their titles
      await expect(getToolbarButton(page, '搜索')).toBeVisible()
      await expect(getToolbarButton(page, '全屏')).toBeVisible()
      await expect(getToolbarButton(page, '折叠')).toBeVisible()
      await expect(getToolbarButton(page, '调整JSON显示层级')).toBeVisible()
      await expect(getToolbarButton(page, '去除转义')).toBeVisible()
      await expect(getToolbarButton(page, '排序')).toBeVisible()
      await expect(getToolbarButton(page, '压缩')).toBeVisible()
      await expect(getToolbarButton(page, '复制')).toBeVisible()
    })

    test('should display editor area and status bar', async ({ page }) => {
      // Check editor container
      const editorContainer = page.locator('.json-editor-container')
      await expect(editorContainer).toBeVisible()

      // Check textarea editor
      const editor = page.locator('.json-textarea')
      await expect(editor).toBeVisible()

      // Check status bar
      const statusBar = page.locator('.status-bar')
      await expect(statusBar).toBeVisible()
    })
  })

  test.describe('JSON Formatting', () => {
    test('should format valid JSON automatically', async ({ page }) => {
      const json = '{"name":"test","value":123}'
      await inputJson(page, json)

      // Check if formatted (should have proper indentation)
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()

      expect(content).toContain('  ') // Should have indentation
      expect(content).toContain('{\n')
      expect(content).toContain('}')
    })

    test('should show error message for invalid JSON', async ({ page }) => {
      const invalidJson = '{"name":"test",invalid}'

      // Input invalid JSON
      const editor = page.locator('.json-textarea')
      await editor.fill(invalidJson)

      // Trigger blur to validate
      await editor.blur()

      // Check for error message (ElMessage)
      const errorMessage = page.locator('.el-message--error')
      await expect(errorMessage).toBeVisible({ timeout: 2000 })
    })

    test('should display item count correctly', async ({ page }) => {
      const json = '{"name":"test","age":25,"city":"NYC"}'
      await inputJson(page, json)

      // Check item count in toolbar
      const itemCount = page.locator('.item-count')
      await expect(itemCount).toContainText('3 items')

      // Check item count in status bar
      const statusBarCount = page.locator('.status-bar .item-count')
      await expect(statusBarCount).toContainText('3 items')
    })

    test('should handle array JSON correctly', async ({ page }) => {
      const json = '[1,2,3,4,5]'
      await inputJson(page, json)

      const itemCount = page.locator('.item-count')
      await expect(itemCount).toContainText('5 items')
    })
  })

  test.describe('Sort Keys Feature', () => {
    test('should sort object keys alphabetically', async ({ page }) => {
      const json = '{"z":1,"a":2,"m":3,"b":4}'
      await inputJson(page, json)

      // Click sort button
      const sortButton = getToolbarButton(page, '排序')
      await sortButton.click()

      await waitForJsonFormat(page)

      // Verify keys are sorted
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()

      // Check that "a" comes before "b" which comes before "m" which comes before "z"
      const aIndex = content.indexOf('"a"')
      const bIndex = content.indexOf('"b"')
      const mIndex = content.indexOf('"m"')
      const zIndex = content.indexOf('"z"')

      expect(aIndex).toBeLessThan(bIndex)
      expect(bIndex).toBeLessThan(mIndex)
      expect(mIndex).toBeLessThan(zIndex)
    })

    test('should show success message after sorting', async ({ page }) => {
      const json = '{"z":1,"a":2}'
      await inputJson(page, json)

      const sortButton = getToolbarButton(page, '排序')
      await sortButton.click()

      // Check for success message
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toBeVisible()
      await expect(successMessage).toContainText('已排序')
    })
  })

  test.describe('Compress Feature', () => {
    test('should compress JSON to single line', async ({ page }) => {
      const json = '{\n  "name": "test",\n  "value": 123\n}'
      await inputJson(page, json)

      // Click compress button
      const compressButton = getToolbarButton(page, '压缩')
      await compressButton.click()

      await waitForJsonFormat(page)

      // Verify JSON is compressed (no newlines except possibly one at end)
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()

      const newlineCount = (content.match(/\n/g) || []).length
      expect(newlineCount).toBeLessThan(2) // Should have 0 or 1 newline
    })

    test('should show success message after compressing', async ({ page }) => {
      const json = '{"name":"test","value":123}'
      await inputJson(page, json)

      const compressButton = getToolbarButton(page, '压缩')
      await compressButton.click()

      // Check for success message
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toBeVisible()
      await expect(successMessage).toContainText('已压缩')
    })
  })

  test.describe('Collapse/Expand Feature', () => {
    test('should collapse nested JSON structures', async ({ page }) => {
      const json = '{"user":{"name":"test","age":25},"nested":{"deep":{"value":123}}}'
      await inputJson(page, json)

      // Click collapse button
      const collapseButton = getToolbarButton(page, '折叠')
      await collapseButton.click()

      await waitForJsonFormat(page)

      // Verify nested objects are collapsed to {...}
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()

      expect(content).toContain('{...}')
    })

    test('should expand collapsed JSON on second click', async ({ page }) => {
      const json = '{"user":{"name":"test"}}'
      await inputJson(page, json)

      // Collapse
      const collapseButton = getToolbarButton(page, '折叠')
      await collapseButton.click()
      await waitForJsonFormat(page)

      // Expand
      await collapseButton.click()
      await waitForJsonFormat(page)

      // Verify full structure is restored
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()

      expect(content).toContain('"name"')
      expect(content).not.toContain('{...}')
    })

    test('should toggle button text between 折叠 and 展开', async ({ page }) => {
      const collapseButton = getToolbarButton(page, '折叠')

      // Initially should show "折叠"
      await expect(collapseButton).toContainText('折叠')

      const json = '{"user":{"name":"test"}}'
      await inputJson(page, json)

      // Click to collapse
      await collapseButton.click()
      await waitForJsonFormat(page)

      // Should now show "展开"
      await expect(collapseButton).toContainText('展开')
    })
  })

  test.describe('Level Control Feature', () => {
    test('should display level dropdown with options 1-10', async ({ page }) => {
      // Click level dropdown
      const levelButton = getToolbarButton(page, '调整JSON显示层级')
      await levelButton.click()

      // Check dropdown menu
      const dropdown = page.locator('.level-dropdown-menu')
      await expect(dropdown).toBeVisible()

      // Check all 10 levels are present
      const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      for (const level of levels) {
        const levelOption = dropdown.locator('.dropdown-item').filter({ hasText: new RegExp(`^${level}$`) })
        await expect(levelOption).toBeVisible()
      }
    })

    test('should limit JSON display depth to selected level', async ({ page }) => {
      // Create deeply nested JSON (10 levels)
      const json = JSON.stringify({
        l1: {
          l2: {
            l3: {
              l4: {
                l5: {
                  l6: {
                    l7: {
                      l8: {
                        l9: {
                          l10: 'deep'
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }, null, 2)

      await inputJson(page, json)

      // Open level dropdown
      const levelButton = getToolbarButton(page, '调整JSON显示层级')
      await levelButton.click()

      // Select level 3
      const level3Option = page.locator('.dropdown-item').filter({ hasText: /^3$/ })
      await level3Option.click()

      await waitForJsonFormat(page)

      // Verify deep levels are collapsed
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()

      // Should contain placeholders for levels beyond 3
      expect(content).toContain('{...}')
    })

    test('should show success message when level changes', async ({ page }) => {
      const json = '{"name":"test"}'
      await inputJson(page, json)

      // Open level dropdown
      const levelButton = getToolbarButton(page, '调整JSON显示层级')
      await levelButton.click()

      // Select level 2
      const level2Option = page.locator('.dropdown-item').filter({ hasText: /^2$/ })
      await level2Option.click()

      // Check for success message
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toBeVisible()
      await expect(successMessage).toContainText('层级: 2')
    })
  })

  test.describe('Remove Escape Feature', () => {
    test('should remove escape characters from JSON', async ({ page }) => {
      const json = '{"text":"Hello\\nWorld\\tTabbed"}'
      await inputJson(page, json)

      // Click remove escape button
      const removeEscapeButton = getToolbarButton(page, '去除转义')
      await removeEscapeButton.click()

      await waitForJsonFormat(page)

      // Verify escape sequences are removed
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()

      // Should have actual newlines and tabs instead of \n and \t
      expect(content).toContain('\n')
      expect(content).toContain('\t')
    })

    test('should restore escape characters on second click', async ({ page }) => {
      const json = '{"text":"Hello\\nWorld"}'
      await inputJson(page, json)

      const removeEscapeButton = getToolbarButton(page, '去除转义')

      // First click - remove escapes
      await removeEscapeButton.click()
      await waitForJsonFormat(page)

      // Second click - restore escapes
      await removeEscapeButton.click()
      await waitForJsonFormat(page)

      // Verify escape sequences are restored
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()

      expect(content).toContain('\\n')
    })
  })

  test.describe('Search Feature', () => {
    test('should prompt for search term and highlight matches', async ({ page }) => {
      const json = '{"name":"test","value":"test","nested":{"value":"test"}}'
      await inputJson(page, json)

      // Click search button
      const searchButton = getToolbarButton(page, '搜索')
      await searchButton.click()

      // Wait for prompt dialog
      const promptInput = page.locator('.el-message-box__input input')
      await expect(promptInput).toBeVisible()

      // Enter search term
      await promptInput.fill('test')

      // Click confirm button
      const confirmButton = page.locator('.el-message-box__btns').getByRole('button').first()
      await confirmButton.click()

      // Check for success message with match count
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toBeVisible()
      await expect(successMessage).toContainText('找到')
      await expect(successMessage).toContainText('个匹配项')
    })

    test('should show warning if no matches found', async ({ page }) => {
      const json = '{"name":"test"}'
      await inputJson(page, json)

      // Click search button
      const searchButton = getToolbarButton(page, '搜索')
      await searchButton.click()

      // Enter search term that doesn't exist
      const promptInput = page.locator('.el-message-box__input input')
      await promptInput.fill('nonexistent')

      // Click confirm button
      const confirmButton = page.locator('.el-message-box__btns').getByRole('button').first()
      await confirmButton.click()

      // Check for warning message
      const warningMessage = page.locator('.el-message--warning')
      await expect(warningMessage).toBeVisible()
      await expect(warningMessage).toContainText('未找到匹配项')
    })
  })

  test.describe('Copy Feature', () => {
    test('should copy formatted JSON to clipboard', async ({ page }) => {
      const json = '{"name":"test","value":123}'
      await inputJson(page, json)

      // Click copy button
      const copyButton = getToolbarButton(page, '复制')
      await copyButton.click()

      // Check for success message
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toBeVisible()
      await expect(successMessage).toContainText('已复制')
    })

    test('should show warning if trying to copy empty content', async ({ page }) => {
      // Don't input any JSON, just click copy
      const copyButton = getToolbarButton(page, '复制')
      await copyButton.click()

      // Check for warning message
      const warningMessage = page.locator('.el-message--warning')
      await expect(warningMessage).toBeVisible()
      await expect(warningMessage).toContainText('请先')
    })
  })

  test.describe('Fullscreen Feature', () => {
    test('should enter fullscreen mode', async ({ page }) => {
      const json = '{"name":"test"}'
      await inputJson(page, json)

      // Click fullscreen button
      const fullscreenButton = getToolbarButton(page, '全屏')
      await fullscreenButton.click()

      // Check for fullscreen mode
      const editorContainer = page.locator('.json-editor-container')
      await expect(editorContainer).toHaveClass(/fullscreen-mode/)

      // Check button text changed to "退出全屏"
      await expect(fullscreenButton).toContainText('退出全屏')
    })

    test('should exit fullscreen mode on second click', async ({ page }) => {
      const json = '{"name":"test"}'
      await inputJson(page, json)

      const fullscreenButton = getToolbarButton(page, '全屏')

      // Enter fullscreen
      await fullscreenButton.click()

      // Exit fullscreen
      await fullscreenButton.click()

      // Check fullscreen mode is removed
      const editorContainer = page.locator('.json-editor-container')
      await expect(editorContainer).not.toHaveClass(/fullscreen-mode/)

      // Check button text changed back to "全屏"
      await expect(fullscreenButton).toContainText('全屏')
    })

    test('should exit fullscreen mode on ESC key press', async ({ page }) => {
      const json = '{"name":"test"}'
      await inputJson(page, json)

      // Enter fullscreen
      const fullscreenButton = getToolbarButton(page, '全屏')
      await fullscreenButton.click()

      // Press ESC key
      await page.keyboard.press('Escape')

      // Check fullscreen mode is removed
      const editorContainer = page.locator('.json-editor-container')
      await expect(editorContainer).not.toHaveClass(/fullscreen-mode/)
    })
  })

  test.describe('Sidebar Navigation', () => {
    test('should navigate to Header格式化 when clicked', async ({ page }) => {
      const headerItem = page.locator('.sidebar-item').filter({ hasText: 'Header格式化' })
      await headerItem.click()

      // Check URL changed
      await expect(page).toHaveURL(/\/header/)
    })

    test('should update active state when navigating', async ({ page }) => {
      // Initially JSON格式化 should be active
      const jsonItem = page.locator('.sidebar-item').filter({ hasText: 'JSON格式化' })
      await expect(jsonItem).toHaveClass(/active/)

      // Click Cookie格式化
      const cookieItem = page.locator('.sidebar-item').filter({ hasText: 'Cookie格式化' })
      await cookieItem.click()

      // Check Cookie格式化 is now active
      await expect(cookieItem).toHaveClass(/active/)

      // Check JSON格式化 is no longer active
      await expect(jsonItem).not.toHaveClass(/active/)
    })

    test('should navigate through multiple tools correctly', async ({ page }) => {
      const tools = ['JSON格式化', 'Header格式化', 'Cookie格式化']

      for (const tool of tools) {
        const item = page.locator('.sidebar-item').filter({ hasText: tool })
        await item.click()

        // Check navigation happened
        const activeItem = page.locator('.sidebar-item.active')
        await expect(activeItem).toContainText(tool)
      }
    })
  })

  test.describe('Syntax Highlighting', () => {
    test('should apply syntax highlighting to JSON', async ({ page }) => {
      const json = '{"string":"value","number":123,"boolean":true,"null":null}'
      await inputJson(page, json)

      // Check that highlighted div exists
      const highlightedDiv = page.locator('.json-highlighted')
      await expect(highlightedDiv).toBeVisible()

      // Check that it contains HTML (syntax highlighting applied)
      const content = await highlightedDiv.innerHTML()
      expect(content).toContain('<span') // Should have span elements for highlighting
    })

    test('should update highlighting in real-time as user types', async ({ page }) => {
      const editor = page.locator('.json-textarea')
      const highlightedDiv = page.locator('.json-highlighted')

      // Type opening brace
      await editor.fill('{')
      await waitForJsonFormat(page)

      // Check highlighted content exists
      const initialContent = await highlightedDiv.innerHTML()
      expect(initialContent).toBeTruthy()

      // Type more
      await editor.fill('{"name":')
      await waitForJsonFormat(page)

      // Check highlighted content updated
      const updatedContent = await highlightedDiv.innerHTML()
      expect(updatedContent).toBeTruthy()
      expect(updatedContent).not.toBe(initialContent)
    })
  })

  test.describe('Responsive Design', () => {
    test('should hide sidebar on mobile viewport', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })

      // Sidebar should be hidden
      const sidebar = page.locator('.app-sidebar')
      const isVisible = await sidebar.isVisible().catch(() => false)

      // Check if sidebar has display: none or is not visible
      const sidebarDisplay = await sidebar.evaluate((el) => {
        return window.getComputedStyle(el).display
      })

      expect(sidebarDisplay).toBe('none')
    })

    test('should adapt toolbar for mobile viewport', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })

      // Toolbar should still be visible
      const toolbar = page.locator('.json-toolbar')
      await expect(toolbar).toBeVisible()

      // Editor should remain usable
      const editor = page.locator('.json-textarea')
      await expect(editor).toBeVisible()

      // Status bar should be visible
      const statusBar = page.locator('.status-bar')
      await expect(statusBar).toBeVisible()
    })
  })

  test.describe('Edge Cases', () => {
    test('should handle empty JSON input gracefully', async ({ page }) => {
      const editor = page.locator('.json-textarea')
      await editor.fill('')
      await editor.blur()

      // Item count should be 0
      const itemCount = page.locator('.item-count')
      await expect(itemCount).toContainText('0 items')
    })

    test('should handle very large JSON without crashing', async ({ page }) => {
      // Create large JSON object
      const largeJson = {}
      for (let i = 0; i < 100; i++) {
        largeJson[`key${i}`] = `value${i}`.repeat(10)
      }

      const json = JSON.stringify(largeJson, null, 2)

      const editor = page.locator('.json-textarea')
      await editor.fill(json)

      // Wait for formatting
      await waitForJsonFormat(page)

      // Should display item count correctly
      const itemCount = page.locator('.item-count')
      await expect(itemCount).toContainText('100 items')
    })

    test('should handle special characters in JSON', async ({ page }) => {
      const json = JSON.stringify({
        unicode: '中文日本語한국어',
        emojis: '😀🎉🚀',
        special: '"quotes" and \'apostrophes\'',
        newlines: 'line1\nline2\nline3'
      })

      await inputJson(page, json)

      // Should format without errors
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()

      expect(content).toContain('中文')
      expect(content).toContain('😀')
      expect(content).toContain('line1')
    })

    test('should handle null and primitive values', async ({ page }) => {
      await inputJson(page, 'null')

      // Item count should show 1
      const itemCount = page.locator('.item-count')
      await expect(itemCount).toContainText('1 items')
    })
  })

  test.describe('User Workflow Integration', () => {
    test('should complete full workflow: input, format, sort, compress, copy', async ({ page }) => {
      // Step 1: Input JSON
      const json = '{"z":1,"a":2,"m":3}'
      await inputJson(page, json)

      // Step 2: Verify auto-formatting
      const editor = page.locator('.json-textarea')
      let content = await editor.inputValue()
      expect(content).toContain('\n') // Should be formatted

      // Step 3: Sort keys
      const sortButton = getToolbarButton(page, '排序')
      await sortButton.click()
      await waitForJsonFormat(page)

      // Step 4: Verify sorted
      content = await editor.inputValue()
      const aIndex = content.indexOf('"a"')
      const zIndex = content.indexOf('"z"')
      expect(aIndex).toBeLessThan(zIndex)

      // Step 5: Compress
      const compressButton = getToolbarButton(page, '压缩')
      await compressButton.click()
      await waitForJsonFormat(page)

      // Step 6: Verify compressed
      content = await editor.inputValue()
      const newlineCount = (content.match(/\n/g) || []).length
      expect(newlineCount).toBeLessThan(2)

      // Step 7: Copy
      const copyButton = getToolbarButton(page, '复制')
      await copyButton.click()

      // Verify copy success message
      const successMessage = page.locator('.el-message--success')
      await expect(successMessage).toContainText('已复制')
    })

    test('should handle multiple operations in sequence', async ({ page }) => {
      // Input nested JSON
      const json = '{"user":{"name":"test","age":25},"settings":{"theme":"dark"}}'
      await inputJson(page, json)

      // Collapse
      const collapseButton = getToolbarButton(page, '折叠')
      await collapseButton.click()
      await waitForJsonFormat(page)

      // Change level
      const levelButton = getToolbarButton(page, '调整JSON显示层级')
      await levelButton.click()
      const level2Option = page.locator('.dropdown-item').filter({ hasText: /^2$/ })
      await level2Option.click()
      await waitForJsonFormat(page)

      // Expand
      await collapseButton.click()
      await waitForJsonFormat(page)

      // Verify we can still see the full structure
      const editor = page.locator('.json-textarea')
      const content = await editor.inputValue()
      expect(content).toContain('"name"')
      expect(content).toContain('"theme"')
    })
  })

  test.describe('Accessibility', () => {
    test('should have proper title attributes on toolbar buttons', async ({ page }) => {
      const buttons = page.locator('.toolbar-button')

      for (let i = 0; i < Math.min(8, await buttons.count()); i++) {
        const button = buttons.nth(i)
        const title = await button.getAttribute('title')
        expect(title).toBeTruthy()
      }
    })

    test('should be keyboard navigable', async ({ page }) => {
      // Focus on editor
      const editor = page.locator('.json-textarea')
      await editor.focus()

      // Type some JSON
      await page.keyboard.type('{"test":123}')

      // Tab to toolbar (may need multiple tabs)
      await page.keyboard.press('Tab')

      // Should be able to press Enter on a focused button
      // (This is a basic check - actual keyboard navigation testing would be more complex)
      const hasFocus = async () => {
        return await page.evaluate(() => document.activeElement.tagName !== 'BODY')
      }

      // At minimum, verify we can interact via keyboard
      expect(await hasFocus()).toBeTruthy()
    })
  })
})
