/**
 * Advanced JSON Features Unit Tests
 * Tests utility functions for JSON manipulation: sort, compress, remove escape, collapse, level control
 */

import { describe, it, expect } from 'vitest'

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

// Helper function to escape special regex characters
const escapeRegex = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

describe('Advanced JSON Features', () => {
  describe('sortObjectKeys', () => {
    it('should return primitive values as-is', () => {
      expect(sortObjectKeys(42)).toBe(42)
      expect(sortObjectKeys('test')).toBe('test')
      expect(sortObjectKeys(true)).toBe(true)
      expect(sortObjectKeys(null)).toBe(null)
      expect(sortObjectKeys(undefined)).toBe(undefined)
    })

    it('should sort keys of a simple object alphabetically', () => {
      const input = { z: 1, a: 2, m: 3 }
      const result = sortObjectKeys(input)
      const keys = Object.keys(result)
      expect(keys).toEqual(['a', 'm', 'z'])
    })

    it('should preserve values after sorting', () => {
      const input = { z: 1, a: 2, m: 3 }
      const result = sortObjectKeys(input)
      expect(result.a).toBe(2)
      expect(result.m).toBe(3)
      expect(result.z).toBe(1)
    })

    it('should sort nested object keys recursively', () => {
      const input = {
        z: { y: 1, x: 2 },
        a: { b: { c: 3, a: 4 } }
      }
      const result = sortObjectKeys(input)
      expect(Object.keys(result.z)).toEqual(['x', 'y'])
      expect(Object.keys(result.a.b)).toEqual(['a', 'c'])
    })

    it('should handle arrays by processing each element', () => {
      const input = [
        { z: 1, a: 2 },
        { m: 3, b: 4 }
      ]
      const result = sortObjectKeys(input)
      expect(Object.keys(result[0])).toEqual(['a', 'z'])
      expect(Object.keys(result[1])).toEqual(['b', 'm'])
    })

    it('should handle arrays of objects with nested objects', () => {
      const input = [
        { outer: { z: 1, a: 2 } }
      ]
      const result = sortObjectKeys(input)
      expect(Object.keys(result[0].outer)).toEqual(['a', 'z'])
    })

    it('should handle empty objects', () => {
      expect(sortObjectKeys({})).toEqual({})
    })

    it('should handle empty arrays', () => {
      expect(sortObjectKeys([])).toEqual([])
    })

    it('should handle complex nested structures', () => {
      const input = {
        d: [{ z: 1, a: 2 }, { m: 3, b: 4 }],
        a: { z: { y: 1, x: 2 }, a: [3, 2, 1] }
      }
      const result = sortObjectKeys(input)
      expect(Object.keys(result)).toEqual(['a', 'd'])
      expect(Object.keys(result.a)).toEqual(['a', 'z'])
      expect(Object.keys(result.a.z)).toEqual(['x', 'y'])
    })

    it('should handle numeric keys sorted as strings', () => {
      const input = { 2: 'b', 1: 'a', 10: 'c' }
      const result = sortObjectKeys(input)
      const keys = Object.keys(result)
      expect(keys).toEqual(['1', '10', '2'])
    })
  })

  describe('removeEscapesFromJson', () => {
    it('should return primitive values as-is', () => {
      expect(removeEscapesFromJson(42)).toBe(42)
      expect(removeEscapesFromJson(true)).toBe(true)
      expect(removeEscapesFromJson(null)).toBe(null)
      expect(removeEscapesFromJson(undefined)).toBe(undefined)
    })

    it('should remove \\n escape sequences from strings', () => {
      expect(removeEscapesFromJson('Hello\\nWorld')).toBe('Hello\nWorld')
    })

    it('should remove \\t escape sequences from strings', () => {
      expect(removeEscapesFromJson('Hello\\tWorld')).toBe('Hello\tWorld')
    })

    it('should remove \\r escape sequences from strings', () => {
      expect(removeEscapesFromJson('Hello\\rWorld')).toBe('Hello\rWorld')
    })

    it('should remove multiple escape sequences from strings', () => {
      expect(removeEscapesFromJson('Line1\\nLine2\\tTabbed\\rReturn'))
        .toBe('Line1\nLine2\tTabbed\rReturn')
    })

    it('should process all strings in nested objects', () => {
      const input = {
        text1: 'Hello\\nWorld',
        nested: { text2: 'Tab\\tHere' }
      }
      const result = removeEscapesFromJson(input)
      expect(result.text1).toBe('Hello\nWorld')
      expect(result.nested.text2).toBe('Tab\tHere')
    })

    it('should process all strings in arrays', () => {
      const input = ['Line1\\nLine2', 'Tab\\tHere']
      const result = removeEscapesFromJson(input)
      expect(result[0]).toBe('Line1\nLine2')
      expect(result[1]).toBe('Tab\tHere')
    })

    it('should handle complex nested structures', () => {
      const input = {
        array: [{ text: 'A\\nB' }, { text: 'C\\tD' }],
        nested: { deep: { text: 'E\\rF' } }
      }
      const result = removeEscapesFromJson(input)
      expect(result.array[0].text).toBe('A\nB')
      expect(result.array[1].text).toBe('C\tD')
      expect(result.nested.deep.text).toBe('E\rF')
    })

    it('should handle empty strings', () => {
      expect(removeEscapesFromJson('')).toBe('')
    })

    it('should handle strings without escape sequences', () => {
      expect(removeEscapesFromJson('No escapes')).toBe('No escapes')
    })

    it('should handle mixed content with primitives', () => {
      const input = {
        num: 42,
        bool: true,
        str: 'Hello\\nWorld',
        nil: null
      }
      const result = removeEscapesFromJson(input)
      expect(result.num).toBe(42)
      expect(result.bool).toBe(true)
      expect(result.str).toBe('Hello\nWorld')
      expect(result.nil).toBe(null)
    })
  })

  describe('collapseJson', () => {
    it('should return primitive values as-is', () => {
      expect(collapseJson(42)).toBe(42)
      expect(collapseJson('test')).toBe('test')
      expect(collapseJson(true)).toBe(true)
      expect(collapseJson(null)).toBe(null)
    })

    it('should collapse nested objects to placeholders at level 1', () => {
      const input = { a: { b: { c: 1 } } }
      const result = collapseJson(input)
      expect(result).toEqual({ a: '{...}' })
    })

    it('should collapse nested arrays to placeholders at level 1', () => {
      const input = { a: [[1, 2], [3, 4]] }
      const result = collapseJson(input)
      expect(result).toEqual({ a: '[...]' })
    })

    it('should preserve primitive values at level 1', () => {
      const input = {
        str: 'test',
        num: 42,
        bool: true,
        nil: null
      }
      const result = collapseJson(input)
      expect(result).toEqual(input)
    })

    it('should handle mixed content with primitives and nested structures', () => {
      const input = {
        name: 'John',
        age: 30,
        address: { street: 'Main St', city: 'NYC' },
        tags: ['a', 'b']
      }
      const result = collapseJson(input)
      expect(result.name).toBe('John')
      expect(result.age).toBe(30)
      expect(result.address).toBe('{...}')
      expect(result.tags).toBe('[...]')
    })

    it('should collapse all elements in array to placeholders if nested', () => {
      const input = [[1, 2], [3, 4], [5, 6]]
      const result = collapseJson(input)
      expect(result).toEqual(['[...]', '[...]', '[...]'])
    })

    it('should preserve primitive array elements', () => {
      const input = [1, 2, 3, 'test', true, null]
      const result = collapseJson(input)
      expect(result).toEqual([1, 2, 3, 'test', true, null])
    })

    it('should handle empty objects', () => {
      expect(collapseJson({})).toEqual({})
    })

    it('should handle empty arrays', () => {
      expect(collapseJson([])).toEqual([])
    })

    it('should handle complex nested structures', () => {
      const input = {
        users: [
          { name: 'Alice', details: { age: 25 } },
          { name: 'Bob', details: { age: 30 } }
        ],
        metadata: { count: 2, info: { version: '1.0' } }
      }
      const result = collapseJson(input)
      expect(result.users).toEqual(['{...}', '{...}'])
      expect(result.metadata).toBe('{...}')
    })

    it('should handle arrays with mixed primitive and object elements', () => {
      const input = [1, { a: 2 }, 'test', [3, 4]]
      const result = collapseJson(input)
      expect(result).toEqual([1, '{...}', 'test', '[...]'])
    })
  })

  describe('limitJsonLevel', () => {
    it('should return primitive values as-is', () => {
      expect(limitJsonLevel(42, 0, 5)).toBe(42)
      expect(limitJsonLevel('test', 0, 5)).toBe('test')
      expect(limitJsonLevel(true, 0, 5)).toBe(true)
      expect(limitJsonLevel(null, 0, 5)).toBe(null)
    })

    it('should limit nesting to maxLevel 1', () => {
      const input = { a: { b: { c: 1 } } }
      const result = limitJsonLevel(input, 0, 1)
      expect(result).toEqual({ a: '{...}' })
    })

    it('should limit nesting to maxLevel 2', () => {
      const input = { a: { b: { c: { d: 1 } } } }
      const result = limitJsonLevel(input, 0, 2)
      expect(result.a.b).toBe('{...}')
    })

    it('should limit nesting to maxLevel 3', () => {
      const input = { a: { b: { c: { d: { e: 1 } } } } }
      const result = limitJsonLevel(input, 0, 3)
      expect(result.a.b.c).toBe('{...}')
    })

    it('should use default maxLevel of 5', () => {
      const input = {
        l1: { l2: { l3: { l4: { l5: { l6: 1 } } } } }
      }
      const result = limitJsonLevel(input)
      expect(result.l1.l2.l3.l4.l5).toBe('{...}')
    })

    it('should handle arrays with nesting', () => {
      const input = { a: [[1]] }
      const result = limitJsonLevel(input, 0, 1)
      expect(result).toEqual({ a: ['[...]'] })
    })

    it('should preserve primitive values at all levels', () => {
      const input = {
        l1: {
          l2: {
            l3: {
              value: 'test',
              num: 42
            }
          }
        }
      }
      const result = limitJsonLevel(input, 0, 2)
      expect(result.l1.l2.value).toBe('test')
      expect(result.l1.l2.num).toBe(42)
    })

    it('should handle complex nested structures', () => {
      const input = {
        users: [
          { name: 'Alice', details: { age: 25, location: { city: 'NYC' } } }
        ]
      }
      const result = limitJsonLevel(input, 0, 2)
      expect(result.users[0].name).toBe('Alice')
      expect(result.users[0].details).toBe('{...}')
    })

    it('should handle empty objects and arrays', () => {
      expect(limitJsonLevel({}, 0, 2)).toEqual({})
      expect(limitJsonLevel([], 0, 2)).toEqual([])
    })

    it('should track depth correctly across objects and arrays', () => {
      const input = {
        a: [
          { b: { c: 1 } }
        ]
      }
      const result = limitJsonLevel(input, 0, 2)
      expect(result.a).toEqual(['{...}'])
    })

    it('should handle maxLevel of 10', () => {
      const input = {
        l1: { l2: { l3: { l4: { l5: { l6: { l7: { l8: { l9: { l10: { l11: 1 } } } } } } } } }
      }
      const result = limitJsonLevel(input, 0, 10)
      expect(result.l1.l2.l3.l4.l5.l6.l7.l8.l9.l10).toBe('{...}')
    })
  })

  describe('escapeRegex', () => {
    it('should escape special regex characters', () => {
      expect(escapeRegex('.')).toBe('\\.')
      expect(escapeRegex('*')).toBe('\\*')
      expect(escapeRegex('+')).toBe('\\+')
      expect(escapeRegex('?')).toBe('\\?')
      expect(escapeRegex('^')).toBe('\\^')
      expect(escapeRegex('$')).toBe('\\$')
      expect(escapeRegex('{')).toBe('\\{')
      expect(escapeRegex('}')).toBe('\\}')
      expect(escapeRegex('(')).toBe('\\(')
      expect(escapeRegex(')')).toBe('\\)')
      expect(escapeRegex('|')).toBe('\\|')
      expect(escapeRegex('[')).toBe('\\[')
      expect(escapeRegex(']')).toBe('\\]')
      expect(escapeRegex('\\')).toBe('\\\\')
    })

    it('should escape multiple special characters in a string', () => {
      expect(escapeRegex('a.b*c')).toBe('a\\.b\\*c')
      expect(escapeRegex('test+file?txt')).toBe('test\\+file\\?txt')
    })

    it('should handle strings with all special characters', () => {
      const input = '.*+?^${}()|[]\\'
      const result = escapeRegex(input)
      expect(result).toBe('\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\')
    })

    it('should not escape normal characters', () => {
      expect(escapeRegex('abc123')).toBe('abc123')
      expect(escapeRegex('test-string')).toBe('test-string')
      expect(escapeRegex('hello_world')).toBe('hello_world')
    })

    it('should handle empty strings', () => {
      expect(escapeRegex('')).toBe('')
    })

    it('should handle mixed special and normal characters', () => {
      expect(escapeRegex('file.name.txt')).toBe('file\\.name\\.txt')
      expect(escapeRegex('test+123*abc')).toBe('test\\+123\\*abc')
    })

    it('should handle strings with spaces', () => {
      expect(escapeRegex('test string')).toBe('test string')
      expect(escapeRegex('a.b c')).toBe('a\\.b c')
    })
  })

  describe('JSON Compress Functionality', () => {
    it('should compress JSON by removing whitespace', () => {
      const input = { a: 1, b: 2 }
      const formatted = JSON.stringify(input, null, 2)
      const compressed = JSON.stringify(input, null, 0)
      expect(compressed).toBe('{"a":1,"b":2}')
      expect(compressed.indexOf('\n')).toBe(-1)
      expect(compressed.indexOf(' ')).toBe(-1)
    })

    it('should handle nested objects', () => {
      const input = { a: { b: { c: 1 } } }
      const compressed = JSON.stringify(input, null, 0)
      expect(compressed).toBe('{"a":{"b":{"c":1}}}')
    })

    it('should handle arrays', () => {
      const input = [1, 2, 3, { a: 4 }]
      const compressed = JSON.stringify(input, null, 0)
      expect(compressed).toBe('[1,2,3,{"a":4}]')
    })

    it('should preserve string content spaces', () => {
      const input = { text: 'hello world' }
      const compressed = JSON.stringify(input, null, 0)
      expect(compressed).toBe('{"text":"hello world"}')
    })

    it('should handle complex structures', () => {
      const input = {
        users: [
          { name: 'Alice', age: 25 },
          { name: 'Bob', age: 30 }
        ],
        count: 2
      }
      const compressed = JSON.stringify(input, null, 0)
      expect(compressed).toBe('{"users":[{"name":"Alice","age":25},{"name":"Bob","age":30}],"count":2}')
    })
  })

  describe('Edge Cases and Error Handling', () => {
    it('should handle null values in sortObjectKeys', () => {
      const input = { a: null, b: 1 }
      const result = sortObjectKeys(input)
      expect(result.a).toBe(null)
      expect(result.b).toBe(1)
    })

    it('should handle undefined in removeEscapesFromJson', () => {
      expect(removeEscapesFromJson(undefined)).toBe(undefined)
    })

    it('should handle deeply nested structures in collapseJson', () => {
      const input = { a: { b: { c: { d: { e: { f: 1 } } } } } }
      const result = collapseJson(input)
      expect(result).toEqual({ a: '{...}' })
    })

    it('should handle very deep nesting in limitJsonLevel', () => {
      let obj = { value: 1 }
      for (let i = 0; i < 20; i++) {
        obj = { level: obj }
      }
      const result = limitJsonLevel(obj, 0, 5)
      // Should truncate at level 5
      expect(result).toBeDefined()
    })

    it('should handle special characters in escapeRegex', () => {
      const special = '$100 * 2 + (3 / 4)'
      const result = escapeRegex(special)
      expect(result).toContain('\\$')
      expect(result).toContain('\\*')
      expect(result).toContain('\\+')
      expect(result).toContain('\\(')
      expect(result).toContain('\\)')
    })

    it('should handle empty arrays in all functions', () => {
      expect(sortObjectKeys([])).toEqual([])
      expect(removeEscapesFromJson([])).toEqual([])
      expect(collapseJson([])).toEqual([])
      expect(limitJsonLevel([], 0, 2)).toEqual([])
    })

    it('should handle empty objects in all functions', () => {
      expect(sortObjectKeys({})).toEqual({})
      expect(removeEscapesFromJson({})).toEqual({})
      expect(collapseJson({})).toEqual({})
      expect(limitJsonLevel({}, 0, 2)).toEqual({})
    })

    it('should handle objects with only primitive values', () => {
      const input = {
        str: 'test',
        num: 42,
        bool: true,
        nil: null
      }
      expect(sortObjectKeys(input)).toBeDefined()
      expect(removeEscapesFromJson(input)).toEqual(input)
      expect(collapseJson(input)).toEqual(input)
      expect(limitJsonLevel(input, 0, 2)).toEqual(input)
    })
  })
})
