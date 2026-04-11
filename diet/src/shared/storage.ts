import Taro from '@tarojs/taro'
import type { StorageAdapter } from './types'

function hasLocalStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function createMemoryStorageAdapter(): StorageAdapter {
  const memory = new Map<string, string>()

  return {
    getItem(key: string) {
      return memory.has(key) ? memory.get(key)! : null
    },
    setItem(key: string, value: string) {
      memory.set(key, value)
    },
    removeItem(key: string) {
      memory.delete(key)
    },
  }
}

export function createWebStorageAdapter(): StorageAdapter {
  return {
    getItem(key: string) {
      try {
        return window.localStorage.getItem(key)
      } catch {
        return null
      }
    },
    setItem(key: string, value: string) {
      try {
        window.localStorage.setItem(key, value)
      } catch {
        // ignore storage failures
      }
    },
    removeItem(key: string) {
      try {
        window.localStorage.removeItem(key)
      } catch {
        // ignore storage failures
      }
    },
  }
}

export function createTaroStorageAdapter(): StorageAdapter {
  return {
    getItem(key: string) {
      try {
        const value = Taro.getStorageSync(key)
        return typeof value === 'string' ? value : value == null ? null : JSON.stringify(value)
      } catch {
        return null
      }
    },
    setItem(key: string, value: string) {
      try {
        Taro.setStorageSync(key, value)
      } catch {
        // ignore storage failures
      }
    },
    removeItem(key: string) {
      try {
        Taro.removeStorageSync(key)
      } catch {
        // ignore storage failures
      }
    },
  }
}

export function resolveStorageAdapter(): StorageAdapter {
  try {
    if (typeof Taro?.getStorageSync === 'function') {
      return createTaroStorageAdapter()
    }
  } catch {
    // ignore and fall through
  }

  if (hasLocalStorage()) {
    return createWebStorageAdapter()
  }

  return createMemoryStorageAdapter()
}

