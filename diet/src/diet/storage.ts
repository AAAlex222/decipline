import Taro from '@tarojs/taro'

export interface StorageAdapter {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function createMemoryStorageAdapter(): StorageAdapter {
  const memory = new Map<string, string>()

  return {
    getItem(key: string) {
      return memory.get(key) ?? null
    },
    setItem(key: string, value: string) {
      memory.set(key, value)
    },
  }
}

function createTaroStorageAdapter(): StorageAdapter {
  return {
    getItem(key: string) {
      try {
        const value = Taro.getStorageSync(key)
        return typeof value === 'string' ? value : null
      } catch {
        return null
      }
    },
    setItem(key: string, value: string) {
      try {
        Taro.setStorageSync(key, value)
      } catch {
        // ignore storage failures in MVP mode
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
    // ignore fallback errors
  }

  return createMemoryStorageAdapter()
}
