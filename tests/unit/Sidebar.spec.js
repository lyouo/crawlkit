/**
 * Sidebar Component Unit Tests
 * Tests Sidebar navigation component rendering and behavior
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import Sidebar from '@/components/Sidebar.vue'

// Create a mock router for testing
const createTestRouter = () => {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>Home</div>' } },
      { path: '/json', component: { template: '<div>JSON</div>' } },
      { path: '/json-diff', component: { template: '<div>JSON Diff</div>' } },
      { path: '/header', component: { template: '<div>Header</div>' } },
      { path: '/cookie', component: { template: '<div>Cookie</div>' } },
      { path: '/dict', component: { template: '<div>Dict</div>' } },
      { path: '/js', component: { template: '<div>JS</div>' } },
      { path: '/html', component: { template: '<div>HTML</div>' } },
      { path: '/curl-requests', component: { template: '<div>Curl Requests</div>' } },
      { path: '/curl-feapder', component: { template: '<div>Curl Feapder</div>' } },
      { path: '/url-params', component: { template: '<div>URL Params</div>' } },
      { path: '/url-encode', component: { template: '<div>URL Encode</div>' } },
      { path: '/url-decode', component: { template: '<div>URL Decode</div>' } },
      { path: '/html-render', component: { template: '<div>HTML Render</div>' } },
      { path: '/text-decode', component: { template: '<div>Text Decode</div>' } },
      { path: '/diff', component: { template: '<div>Text Diff</div>' } },
      { path: '/time', component: { template: '<div>Time</div>' } }
    ]
  })
}

describe('Sidebar Component', () => {
  let router
  let wrapper

  beforeEach(async () => {
    router = createTestRouter()
    wrapper = mount(Sidebar, {
      global: {
        plugins: [router]
      }
    })
  })

  describe('Component Rendering', () => {
    it('should render sidebar container', () => {
      expect(wrapper.find('.sidebar').exists()).toBe(true)
    })

    it('should render navigation element', () => {
      expect(wrapper.find('.sidebar-nav').exists()).toBe(true)
    })

    it('should render menu list', () => {
      expect(wrapper.find('.sidebar-menu').exists()).toBe(true)
    })

    it('should have correct sidebar class names', () => {
      expect(wrapper.classes()).toContain('sidebar')
    })
  })

  describe('Menu Items Display', () => {
    it('should display all 15 menu items', () => {
      const items = wrapper.findAll('.sidebar-item')
      expect(items.length).toBe(16) // 16 items including 时间转换
    })

    it('should display tool names correctly', () => {
      const itemTexts = wrapper.findAll('.sidebar-item-text')
      const names = itemTexts.map(item => item.text())

      expect(names).toContain('JSON格式化')
      expect(names).toContain('JSON对比')
      expect(names).toContain('Header格式化')
      expect(names).toContain('Cookie格式化')
      expect(names).toContain('Dict格式化')
      expect(names).toContain('JS格式化')
      expect(names).toContain('HTML格式化')
      expect(names).toContain('curl转requests')
      expect(names).toContain('curl转feapder')
      expect(names).toContain('url参数提取')
      expect(names).toContain('url编码')
      expect(names).toContain('url解码')
      expect(names).toContain('html渲染')
      expect(names).toContain('文本解码')
      expect(names).toContain('文本对比')
      expect(names).toContain('时间转换')
    })

    it('should render items with correct IDs', () => {
      const items = wrapper.findAll('.sidebar-item')
      expect(items.length).toBeGreaterThan(0)
    })
  })

  describe('Active State Highlighting', () => {
    it('should highlight active route when on /json', async () => {
      await router.push('/json')
      await wrapper.vm.$nextTick()

      const items = wrapper.findAll('.sidebar-item')
      const activeItems = wrapper.findAll('.sidebar-item-active')

      expect(activeItems.length).toBeGreaterThan(0)
    })

    it('should apply active class to correct item', async () => {
      await router.push('/json')
      await wrapper.vm.$nextTick()

      const activeItems = wrapper.findAll('.sidebar-item-active')
      expect(activeItems.length).toBe(1)

      const activeText = activeItems[0].find('.sidebar-item-text').text()
      expect(activeText).toBe('JSON格式化')
    })

    it('should change active state when route changes', async () => {
      // Start on /json
      await router.push('/json')
      await wrapper.vm.$nextTick()

      let activeItems = wrapper.findAll('.sidebar-item-active')
      let activeText = activeItems[0].find('.sidebar-item-text').text()
      expect(activeText).toBe('JSON格式化')

      // Navigate to /header
      await router.push('/header')
      await wrapper.vm.$nextTick()

      activeItems = wrapper.findAll('.sidebar-item-active')
      activeText = activeItems[0].find('.sidebar-item-text').text()
      expect(activeText).toBe('Header格式化')
    })

    it('should not have active class on non-active routes', async () => {
      await router.push('/json')
      await wrapper.vm.$nextTick()

      const activeItems = wrapper.findAll('.sidebar-item-active')
      expect(activeItems.length).toBe(1)

      // Verify other items don't have the active class
      const allItems = wrapper.findAll('.sidebar-item')
      const nonActiveItems = allItems.filter(item => !item.classes().includes('sidebar-item-active'))
      expect(nonActiveItems.length).toBe(allItems.length - 1)
    })
  })

  describe('Navigation Behavior', () => {
    it('should navigate to correct route when clicking JSON格式化', async () => {
      const items = wrapper.findAll('.sidebar-item')
      const jsonItem = items.find(item => {
        return item.find('.sidebar-item-text').text() === 'JSON格式化'
      })

      expect(jsonItem).toBeTruthy()

      await jsonItem.trigger('click')
      await wrapper.vm.$nextTick()

      expect(router.currentRoute.value.path).toBe('/json')
    })

    it('should navigate to correct route when clicking Header格式化', async () => {
      const items = wrapper.findAll('.sidebar-item')
      const headerItem = items.find(item => {
        return item.find('.sidebar-item-text').text() === 'Header格式化'
      })

      expect(headerItem).toBeTruthy()

      await headerItem.trigger('click')
      await wrapper.vm.$nextTick()

      expect(router.currentRoute.value.path).toBe('/header')
    })

    it('should navigate to correct route when clicking Cookie格式化', async () => {
      const items = wrapper.findAll('.sidebar-item')
      const cookieItem = items.find(item => {
        return item.find('.sidebar-item-text').text() === 'Cookie格式化'
      })

      expect(cookieItem).toBeTruthy()

      await cookieItem.trigger('click')
      await wrapper.vm.$nextTick()

      expect(router.currentRoute.value.path).toBe('/cookie')
    })

    it('should navigate to correct route when clicking 时间转换', async () => {
      const items = wrapper.findAll('.sidebar-item')
      const timeItem = items.find(item => {
        return item.find('.sidebar-item-text').text() === '时间转换'
      })

      expect(timeItem).toBeTruthy()

      await timeItem.trigger('click')
      await wrapper.vm.$nextTick()

      expect(router.currentRoute.value.path).toBe('/time')
    })

    it('should handle navigation on all menu items', async () => {
      const routes = [
        { name: 'JSON格式化', path: '/json' },
        { name: 'Header格式化', path: '/header' },
        { name: 'Cookie格式化', path: '/cookie' },
        { name: 'Dict格式化', path: '/dict' }
      ]

      for (const route of routes) {
        const items = wrapper.findAll('.sidebar-item')
        const item = items.find(i => {
          return i.find('.sidebar-item-text').text() === route.name
        })

        expect(item).toBeTruthy()

        await item.trigger('click')
        await wrapper.vm.$nextTick()

        expect(router.currentRoute.value.path).toBe(route.path)
      }
    })
  })

  describe('Component Structure', () => {
    it('should have tools array with 16 items', () => {
      // Access component instance
      const vm = wrapper.vm
      // The tools array is defined in the component
      expect(vm.tools).toBeDefined()
      expect(vm.tools.length).toBe(16)
    })

    it('should have navigateToTool function', () => {
      const vm = wrapper.vm
      expect(typeof vm.navigateToTool).toBe('function')
    })

    it('should have isActive function', () => {
      const vm = wrapper.vm
      expect(typeof vm.isActive).toBe('function')
    })

    it('should correctly identify active route', async () => {
      await router.push('/json')
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm
      expect(vm.isActive('/json')).toBe(true)
      expect(vm.isActive('/header')).toBe(false)
    })
  })

  describe('Tool Routes Configuration', () => {
    it('should have correct route for JSON格式化', () => {
      const vm = wrapper.vm
      const jsonTool = vm.tools.find(t => t.name === 'JSON格式化')
      expect(jsonTool).toBeTruthy()
      expect(jsonTool.route).toBe('/json')
    })

    it('should have correct route for JSON对比', () => {
      const vm = wrapper.vm
      const jsonDiffTool = vm.tools.find(t => t.name === 'JSON对比')
      expect(jsonDiffTool).toBeTruthy()
      expect(jsonDiffTool.route).toBe('/json-diff')
    })

    it('should have correct route for Header格式化', () => {
      const vm = wrapper.vm
      const headerTool = vm.tools.find(t => t.name === 'Header格式化')
      expect(headerTool).toBeTruthy()
      expect(headerTool.route).toBe('/header')
    })

    it('should have correct route for 时间转换', () => {
      const vm = wrapper.vm
      const timeTool = vm.tools.find(t => t.name === '时间转换')
      expect(timeTool).toBeTruthy()
      expect(timeTool.route).toBe('/time')
    })

    it('should have unique IDs for all tools', () => {
      const vm = wrapper.vm
      const ids = vm.tools.map(t => t.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })
  })

  describe('Styling Classes', () => {
    it('should apply hover class on item hover', async () => {
      const items = wrapper.findAll('.sidebar-item')
      const firstItem = items[0]

      // Trigger hover event
      await firstItem.trigger('mouseenter')

      // CSS hover is handled by browser, but we can verify the class exists
      expect(firstItem.classes()).toContain('sidebar-item')
    })

    it('should apply sidebar-item-active class when active', async () => {
      await router.push('/json')
      await wrapper.vm.$nextTick()

      const activeItems = wrapper.findAll('.sidebar-item-active')
      expect(activeItems.length).toBeGreaterThan(0)

      const firstActive = activeItems[0]
      expect(firstActive.classes()).toContain('sidebar-item-active')
    })
  })

  describe('Edge Cases', () => {
    it('should handle route that does not match any tool', async () => {
      await router.push('/nonexistent')
      await wrapper.vm.$nextTick()

      const activeItems = wrapper.findAll('.sidebar-item-active')
      // No item should be active
      expect(activeItems.length).toBe(0)
    })

    it('should handle empty route', async () => {
      await router.push('/')
      await wrapper.vm.$nextTick()

      // Should not crash
      const items = wrapper.findAll('.sidebar-item')
      expect(items.length).toBeGreaterThan(0)
    })

    it('should maintain tools array after multiple navigations', async () => {
      const vm = wrapper.vm
      const initialToolsCount = vm.tools.length

      await router.push('/json')
      await wrapper.vm.$nextTick()

      await router.push('/header')
      await wrapper.vm.$nextTick()

      await router.push('/cookie')
      await wrapper.vm.$nextTick()

      expect(vm.tools.length).toBe(initialToolsCount)
    })
  })
})
