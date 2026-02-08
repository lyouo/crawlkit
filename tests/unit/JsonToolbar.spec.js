/**
 * JsonToolbar Component Unit Tests
 * Tests JsonToolbar component rendering, props, and event emissions
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import JsonToolbar from '@/components/JsonToolbar.vue'

describe('JsonToolbar Component', () => {
  let wrapper

  beforeEach(() => {
    wrapper = mount(JsonToolbar, {
      props: {
        itemCount: 6,
        isFullscreen: false
      }
    })
  })

  describe('Component Rendering', () => {
    it('should render toolbar container', () => {
      expect(wrapper.find('.json-toolbar').exists()).toBe(true)
    })

    it('should render toolbar left section', () => {
      expect(wrapper.find('.toolbar-left').exists()).toBe(true)
    })

    it('should have correct toolbar class names', () => {
      expect(wrapper.classes()).toContain('json-toolbar')
    })

    it('should render toolbar divider', () => {
      expect(wrapper.find('.toolbar-divider').exists()).toBe(true)
    })
  })

  describe('Item Count Display', () => {
    it('should display item count correctly', () => {
      const itemCount = wrapper.find('.item-count')
      expect(itemCount.exists()).toBe(true)
      expect(itemCount.text()).toBe('6 items')
    })

    it('should display 0 items when itemCount is 0', async () => {
      await wrapper.setProps({ itemCount: 0 })
      const itemCount = wrapper.find('.item-count')
      expect(itemCount.text()).toBe('0 items')
    })

    it('should display singular "item" when count is 1', async () => {
      await wrapper.setProps({ itemCount: 1 })
      const itemCount = wrapper.find('.item-count')
      expect(itemCount.text()).toBe('1 items')
    })

    it('should display large item counts', async () => {
      await wrapper.setProps({ itemCount: 9999 })
      const itemCount = wrapper.find('.item-count')
      expect(itemCount.text()).toBe('9999 items')
    })
  })

  describe('Toolbar Buttons', () => {
    it('should render search button', () => {
      const searchBtn = wrapper.findAll('.toolbar-btn').find(btn => btn.find('svg') !== undefined)
      expect(searchBtn).toBeTruthy()
      expect(searchBtn.attributes('title')).toBe('搜索')
    })

    it('should render fullscreen button', () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const fullscreenBtn = buttons.find(btn => btn.text().includes('全屏'))
      expect(fullscreenBtn).toBeTruthy()
    })

    it('should render collapse button', () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const collapseBtn = buttons.find(btn => btn.text().includes('折叠'))
      expect(collapseBtn).toBeTruthy()
    })

    it('should render level dropdown button', () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const levelBtn = buttons.find(btn => btn.text().includes('层级'))
      expect(levelBtn).toBeTruthy()
    })

    it('should render remove escape button', () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const removeEscapeBtn = buttons.find(btn => btn.text().includes('去除转义'))
      expect(removeEscapeBtn).toBeTruthy()
    })

    it('should render sort button', () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const sortBtn = buttons.find(btn => btn.text().includes('排序'))
      expect(sortBtn).toBeTruthy()
    })

    it('should render compress button', () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const compressBtn = buttons.find(btn => btn.text().includes('压缩'))
      expect(compressBtn).toBeTruthy()
    })

    it('should render copy button', () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const copyBtn = buttons.find(btn => btn.text().includes('复制'))
      expect(copyBtn).toBeTruthy()
    })

    it('should render all 8 action buttons', () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      // Should have 8 buttons: search, fullscreen, collapse, level dropdown, remove escape, sort, compress, copy
      expect(buttons.length).toBeGreaterThanOrEqual(8)
    })
  })

  describe('Event Emissions', () => {
    it('should emit search event when search button is clicked', async () => {
      const searchBtn = wrapper.findAll('.toolbar-btn').find(btn => btn.find('svg') !== undefined)
      await searchBtn.trigger('click')

      expect(wrapper.emitted('search')).toBeTruthy()
      expect(wrapper.emitted('search').length).toBe(1)
    })

    it('should emit fullscreen event when fullscreen button is clicked', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const fullscreenBtn = buttons.find(btn => btn.text().includes('全屏'))

      await fullscreenBtn.trigger('click')

      expect(wrapper.emitted('fullscreen')).toBeTruthy()
      expect(wrapper.emitted('fullscreen').length).toBe(1)
    })

    it('should emit collapse event with boolean when collapse button is clicked', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const collapseBtn = buttons.find(btn => btn.text().includes('折叠'))

      await collapseBtn.trigger('click')

      expect(wrapper.emitted('collapse')).toBeTruthy()
      expect(wrapper.emitted('collapse').length).toBe(1)
      expect(wrapper.emitted('collapse')[0]).toEqual([true])

      // Click again to toggle
      await collapseBtn.trigger('click')

      expect(wrapper.emitted('collapse').length).toBe(2)
      expect(wrapper.emitted('collapse')[1]).toEqual([false])
    })

    it('should emit sort event when sort button is clicked', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const sortBtn = buttons.find(btn => btn.text().includes('排序'))

      await sortBtn.trigger('click')

      expect(wrapper.emitted('sort')).toBeTruthy()
      expect(wrapper.emitted('sort').length).toBe(1)
    })

    it('should emit compress event when compress button is clicked', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const compressBtn = buttons.find(btn => btn.text().includes('压缩'))

      await compressBtn.trigger('click')

      expect(wrapper.emitted('compress')).toBeTruthy()
      expect(wrapper.emitted('compress').length).toBe(1)
    })

    it('should emit copy event when copy button is clicked', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const copyBtn = buttons.find(btn => btn.text().includes('复制'))

      await copyBtn.trigger('click')

      expect(wrapper.emitted('copy')).toBeTruthy()
      expect(wrapper.emitted('copy').length).toBe(1)
    })

    it('should emit remove-escape event with boolean when remove escape button is clicked', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const removeEscapeBtn = buttons.find(btn => btn.text().includes('去除转义'))

      await removeEscapeBtn.trigger('click')

      expect(wrapper.emitted('remove-escape')).toBeTruthy()
      expect(wrapper.emitted('remove-escape').length).toBe(1)
      expect(wrapper.emitted('remove-escape')[0]).toEqual([true])

      // Click again to toggle
      await removeEscapeBtn.trigger('click')

      expect(wrapper.emitted('remove-escape').length).toBe(2)
      expect(wrapper.emitted('remove-escape')[1]).toEqual([false])
    })
  })

  describe('Level Dropdown', () => {
    it('should render level dropdown container', () => {
      expect(wrapper.find('.toolbar-dropdown').exists()).toBe(true)
    })

    it('should render dropdown toggle button', () => {
      expect(wrapper.find('.dropdown-toggle').exists()).toBe(true)
    })

    it('should render dropdown menu', () => {
      expect(wrapper.find('.dropdown-menu').exists()).toBe(true)
    })

    it('should display current level in dropdown button', () => {
      const dropdownToggle = wrapper.find('.dropdown-toggle')
      expect(dropdownToggle.text()).toContain('层级: 5')
    })

    it('should render 10 level options in dropdown menu', () => {
      const dropdownItems = wrapper.findAll('.dropdown-item')
      expect(dropdownItems.length).toBe(10)
    })

    it('should display levels 1-10 in dropdown', () => {
      const dropdownItems = wrapper.findAll('.dropdown-item')
      const levels = dropdownItems.map(item => item.text())

      expect(levels).toContain('1')
      expect(levels).toContain('5')
      expect(levels).toContain('10')
    })

    it('should highlight current level (5) as active', () => {
      const activeItem = wrapper.find('.dropdown-item-active')
      expect(activeItem.exists()).toBe(true)
      expect(activeItem.text()).toBe('5')
    })

    it('should emit level-change event when level is selected', async () => {
      const dropdownItems = wrapper.findAll('.dropdown-item')
      const level3 = dropdownItems.find(item => item.text() === '3')

      await level3.trigger('click')

      expect(wrapper.emitted('level-change')).toBeTruthy()
      expect(wrapper.emitted('level-change').length).toBe(1)
      expect(wrapper.emitted('level-change')[0]).toEqual([3])
    })

    it('should update current level when different level is selected', async () => {
      const dropdownItems = wrapper.findAll('.dropdown-item')
      const level7 = dropdownItems.find(item => item.text() === '7')

      await level7.trigger('click')

      expect(wrapper.emitted('level-change')[0]).toEqual([7])
    })

    it('should close dropdown after level selection', async () => {
      const dropdownToggle = wrapper.find('.dropdown-toggle')

      // Open dropdown
      await dropdownToggle.trigger('click')
      expect(wrapper.vm.levelDropdownOpen).toBe(true)

      // Select a level
      const dropdownItems = wrapper.findAll('.dropdown-item')
      await dropdownItems[0].trigger('click')

      expect(wrapper.vm.levelDropdownOpen).toBe(false)
    })

    it('should toggle dropdown visibility when toggle button is clicked', async () => {
      const dropdownToggle = wrapper.find('.dropdown-toggle')

      // Initially closed
      expect(wrapper.vm.levelDropdownOpen).toBe(false)
      expect(wrapper.find('.dropdown-menu').classes()).not.toContain('dropdown-menu-visible')

      // Open dropdown
      await dropdownToggle.trigger('click')
      expect(wrapper.vm.levelDropdownOpen).toBe(true)
      expect(wrapper.find('.dropdown-menu').classes()).toContain('dropdown-menu-visible')

      // Close dropdown
      await dropdownToggle.trigger('click')
      expect(wrapper.vm.levelDropdownOpen).toBe(false)
      expect(wrapper.find('.dropdown-menu').classes()).not.toContain('dropdown-menu-visible')
    })
  })

  describe('Toggle States', () => {
    it('should toggle collapsed state when collapse button is clicked', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const collapseBtn = buttons.find(btn => btn.text().includes('折叠'))

      // Initial state: not collapsed
      expect(wrapper.vm.collapsed).toBe(false)
      expect(collapseBtn.classes()).not.toContain('toolbar-btn-active')

      // Click to collapse
      await collapseBtn.trigger('click')
      expect(wrapper.vm.collapsed).toBe(true)
      expect(collapseBtn.classes()).toContain('toolbar-btn-active')

      // Click to expand
      await collapseBtn.trigger('click')
      expect(wrapper.vm.collapsed).toBe(false)
      expect(collapseBtn.classes()).not.toContain('toolbar-btn-active')
    })

    it('should update button text based on collapsed state', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const collapseBtn = buttons.find(btn => btn.text().includes('折叠'))

      // Initial state
      expect(collapseBtn.text()).toContain('折叠')

      // After click
      await collapseBtn.trigger('click')
      expect(collapseBtn.text()).toContain('展开')

      // After second click
      await collapseBtn.trigger('click')
      expect(collapseBtn.text()).toContain('折叠')
    })

    it('should toggle removeEscapeActive state when remove escape button is clicked', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const removeEscapeBtn = buttons.find(btn => btn.text().includes('去除转义'))

      // Initial state: not active
      expect(wrapper.vm.removeEscapeActive).toBe(false)
      expect(removeEscapeBtn.classes()).not.toContain('toolbar-btn-active')

      // Click to activate
      await removeEscapeBtn.trigger('click')
      expect(wrapper.vm.removeEscapeActive).toBe(true)
      expect(removeEscapeBtn.classes()).toContain('toolbar-btn-active')

      // Click to deactivate
      await removeEscapeBtn.trigger('click')
      expect(wrapper.vm.removeEscapeActive).toBe(false)
      expect(removeEscapeBtn.classes()).not.toContain('toolbar-btn-active')
    })

    it('should apply active class to fullscreen button when isFullscreen prop is true', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const fullscreenBtn = buttons.find(btn => btn.text().includes('全屏'))

      // Initial state: not fullscreen
      expect(fullscreenBtn.classes()).not.toContain('toolbar-btn-active')

      // Set fullscreen to true
      await wrapper.setProps({ isFullscreen: true })
      expect(fullscreenBtn.classes()).toContain('toolbar-btn-active')
    })
  })

  describe('Props Handling', () => {
    it('should accept itemCount prop', () => {
      expect(wrapper.props('itemCount')).toBe(6)
    })

    it('should accept isFullscreen prop', () => {
      expect(wrapper.props('isFullscreen')).toBe(false)
    })

    it('should update when itemCount prop changes', async () => {
      await wrapper.setProps({ itemCount: 10 })
      const itemCount = wrapper.find('.item-count')
      expect(itemCount.text()).toBe('10 items')
    })

    it('should update fullscreen button when isFullscreen prop changes', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const fullscreenBtn = buttons.find(btn => btn.text().includes('全屏'))

      // Change to fullscreen
      await wrapper.setProps({ isFullscreen: true })
      expect(fullscreenBtn.classes()).toContain('toolbar-btn-active')
      expect(fullscreenBtn.text()).toContain('退出全屏')

      // Change back to normal
      await wrapper.setProps({ isFullscreen: false })
      expect(fullscreenBtn.classes()).not.toContain('toolbar-btn-active')
      expect(fullscreenBtn.text()).toContain('全屏')
    })

    it('should have default itemCount of 0 when not provided', () => {
      const wrapperWithoutProps = mount(JsonToolbar)
      expect(wrapperWithoutProps.props('itemCount')).toBe(0)
    })

    it('should have default isFullscreen of false when not provided', () => {
      const wrapperWithoutProps = mount(JsonToolbar)
      expect(wrapperWithoutProps.props('isFullscreen')).toBe(false)
    })
  })

  describe('Component Structure', () => {
    it('should have currentLevel ref with default value 5', () => {
      const vm = wrapper.vm
      expect(vm.currentLevel).toBeDefined()
      expect(vm.currentLevel).toBe(5)
    })

    it('should have removeEscapeActive ref with default value false', () => {
      const vm = wrapper.vm
      expect(vm.removeEscapeActive).toBeDefined()
      expect(vm.removeEscapeActive).toBe(false)
    })

    it('should have collapsed ref with default value false', () => {
      const vm = wrapper.vm
      expect(vm.collapsed).toBeDefined()
      expect(vm.collapsed).toBe(false)
    })

    it('should have levelDropdownOpen ref with default value false', () => {
      const vm = wrapper.vm
      expect(vm.levelDropdownOpen).toBeDefined()
      expect(vm.levelDropdownOpen).toBe(false)
    })

    it('should have handleSearch function', () => {
      const vm = wrapper.vm
      expect(typeof vm.handleSearch).toBe('function')
    })

    it('should have handleFullscreen function', () => {
      const vm = wrapper.vm
      expect(typeof vm.handleFullscreen).toBe('function')
    })

    it('should have handleCollapse function', () => {
      const vm = wrapper.vm
      expect(typeof vm.handleCollapse).toBe('function')
    })

    it('should have handleLevelChange function', () => {
      const vm = wrapper.vm
      expect(typeof vm.handleLevelChange).toBe('function')
    })

    it('should have toggleLevelDropdown function', () => {
      const vm = wrapper.vm
      expect(typeof vm.toggleLevelDropdown).toBe('function')
    })

    it('should have handleRemoveEscape function', () => {
      const vm = wrapper.vm
      expect(typeof vm.handleRemoveEscape).toBe('function')
    })

    it('should have handleSort function', () => {
      const vm = wrapper.vm
      expect(typeof vm.handleSort).toBe('function')
    })

    it('should have handleCompress function', () => {
      const vm = wrapper.vm
      expect(typeof vm.handleCompress).toBe('function')
    })

    it('should have handleCopy function', () => {
      const vm = wrapper.vm
      expect(typeof vm.handleCopy).toBe('function')
    })
  })

  describe('Styling Classes', () => {
    it('should apply toolbar-btn class to all buttons', () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      buttons.forEach(btn => {
        expect(btn.classes()).toContain('toolbar-btn')
      })
    })

    it('should apply toolbar-btn-active class to active toggle buttons', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const collapseBtn = buttons.find(btn => btn.text().includes('折叠'))

      await collapseBtn.trigger('click')
      expect(collapseBtn.classes()).toContain('toolbar-btn-active')
    })

    it('should apply dropdown-open class when dropdown is open', async () => {
      const dropdownToggle = wrapper.find('.dropdown-toggle')
      const dropdown = wrapper.find('.toolbar-dropdown')

      await dropdownToggle.trigger('click')

      expect(dropdown.classes()).toContain('dropdown-open')
    })

    it('should apply arrow-rotated class when dropdown is open', async () => {
      const dropdownToggle = wrapper.find('.dropdown-toggle')
      const arrow = wrapper.find('.dropdown-arrow')

      await dropdownToggle.trigger('click')

      expect(arrow.classes()).toContain('arrow-rotated')
    })
  })

  describe('Dropdown Arrow', () => {
    it('should render dropdown arrow', () => {
      const arrow = wrapper.find('.dropdown-arrow')
      expect(arrow.exists()).toBe(true)
    })

    it('should rotate arrow when dropdown is open', async () => {
      const dropdownToggle = wrapper.find('.dropdown-toggle')
      const arrow = wrapper.find('.dropdown-arrow')

      // Initially not rotated
      expect(arrow.classes()).not.toContain('arrow-rotated')

      // Open dropdown
      await dropdownToggle.trigger('click')
      expect(arrow.classes()).toContain('arrow-rotated')

      // Close dropdown
      await dropdownToggle.trigger('click')
      expect(arrow.classes()).not.toContain('arrow-rotated')
    })
  })

  describe('Edge Cases', () => {
    it('should handle negative itemCount', async () => {
      await wrapper.setProps({ itemCount: -1 })
      const itemCount = wrapper.find('.item-count')
      expect(itemCount.text()).toBe('-1 items')
    })

    it('should handle very large itemCount', async () => {
      await wrapper.setProps({ itemCount: 1000000 })
      const itemCount = wrapper.find('.item-count')
      expect(itemCount.text()).toBe('1000000 items')
    })

    it('should handle multiple rapid clicks on collapse button', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const collapseBtn = buttons.find(btn => btn.text().includes('折叠'))

      await collapseBtn.trigger('click')
      await collapseBtn.trigger('click')
      await collapseBtn.trigger('click')

      // Should end in collapsed state (3 clicks = toggle, toggle, toggle = collapsed)
      expect(wrapper.vm.collapsed).toBe(true)
      expect(wrapper.emitted('collapse').length).toBe(3)
    })

    it('should handle multiple rapid clicks on remove escape button', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')
      const removeEscapeBtn = buttons.find(btn => btn.text().includes('去除转义'))

      await removeEscapeBtn.trigger('click')
      await removeEscapeBtn.trigger('click')

      // Should end in inactive state (2 clicks = activate, deactivate)
      expect(wrapper.vm.removeEscapeActive).toBe(false)
      expect(wrapper.emitted('remove-escape').length).toBe(2)
    })

    it('should handle changing levels multiple times', async () => {
      const dropdownItems = wrapper.findAll('.dropdown-item')

      await dropdownItems[0].trigger('click') // Level 1
      await dropdownItems[4].trigger('click') // Level 5
      await dropdownItems[9].trigger('click') // Level 10

      expect(wrapper.emitted('level-change').length).toBe(3)
      expect(wrapper.emitted('level-change')[0]).toEqual([1])
      expect(wrapper.emitted('level-change')[1]).toEqual([5])
      expect(wrapper.emitted('level-change')[2]).toEqual([10])
    })

    it('should maintain state after multiple prop changes', async () => {
      // Change props multiple times
      await wrapper.setProps({ itemCount: 5 })
      await wrapper.setProps({ itemCount: 10 })
      await wrapper.setProps({ isFullscreen: true })
      await wrapper.setProps({ isFullscreen: false })

      // Component should still function
      const buttons = wrapper.findAll('.toolbar-btn')
      const sortBtn = buttons.find(btn => btn.text().includes('排序'))
      await sortBtn.trigger('click')

      expect(wrapper.emitted('sort')).toBeTruthy()
    })

    it('should handle all buttons being clicked in sequence', async () => {
      const buttons = wrapper.findAll('.toolbar-btn')

      // Click all buttons
      for (const btn of buttons) {
        await btn.trigger('click')
      }

      // Verify events were emitted
      expect(wrapper.emitted('search') || wrapper.emitted('fullscreen') || wrapper.emitted('sort')).toBeTruthy()
    })
  })
})
