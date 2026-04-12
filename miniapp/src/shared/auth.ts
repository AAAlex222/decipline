import Taro from '@tarojs/taro'
import { useEffect, useState } from 'react'

import { STORAGE_KEYS } from './constants'
import { resolveStorageAdapter } from './storage'
import type { AuthProfile, AuthSession, AuthState, StorageAdapter } from './types'

interface MiniappLoginResponse {
  token: string
  openId?: string
  unionId?: string
  phoneNumber?: string
  expiresAt?: string
  expiresIn?: number
  profile?: AuthProfile
}

type AuthListener = (state: AuthState) => void

const storage = resolveStorageAdapter()
const listeners = new Set<AuthListener>()
let authState = loadAuthState(storage)

function parseJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback

  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function loadAuthState(adapter: StorageAdapter): AuthState {
  return {
    session: parseJSON<AuthSession | null>(adapter.getItem(STORAGE_KEYS.authSession), null),
    profile: parseJSON<AuthProfile | null>(adapter.getItem(STORAGE_KEYS.authProfile), null),
  }
}

function emit() {
  const snapshot = authRepository.getState()
  listeners.forEach((listener) => listener(snapshot))
}

function persist(nextState: AuthState) {
  authState = nextState

  if (nextState.session) {
    storage.setItem(STORAGE_KEYS.authSession, JSON.stringify(nextState.session))
  } else {
    storage.removeItem(STORAGE_KEYS.authSession)
  }

  if (nextState.profile) {
    storage.setItem(STORAGE_KEYS.authProfile, JSON.stringify(nextState.profile))
  } else {
    storage.removeItem(STORAGE_KEYS.authProfile)
  }

  emit()
  return authRepository.getState()
}

function cloneState(state: AuthState): AuthState {
  return {
    session: state.session ? { ...state.session } : null,
    profile: state.profile ? { ...state.profile } : null,
  }
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.TARO_APP_API_BASE_URL?.trim()
  return baseUrl ? baseUrl.replace(/\/$/, '') : ''
}

function buildRequestHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'content-type': 'application/json',
  }

  if (authState.session?.token) {
    headers.Authorization = `Bearer ${authState.session.token}`
  }

  return headers
}

function wechatLogin(): Promise<WechatMiniprogram.LoginSuccessCallbackResult> {
  return new Promise((resolve, reject) => {
    if (typeof wx === 'undefined' || typeof wx.login !== 'function') {
      reject(new Error('当前环境不支持 wx.login'))
      return
    }

    wx.login({
      success: resolve,
      fail: reject,
    })
  })
}

function resolveErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object' && typeof (payload as { message?: unknown }).message === 'string') {
    const message = (payload as { message: string }).message
    if (message) {
      return message
    }
  }

  if (typeof payload === 'string' && payload) {
    return payload
  }

  return fallback
}

function resolveRuntimeError(error: unknown, fallback: string): string {
  if (!error) {
    return fallback
  }

  if (error instanceof Error) {
    return error.message || fallback
  }

  if (typeof error === 'string') {
    return error || fallback
  }

  if (typeof error === 'object') {
    const maybeError = error as Record<string, unknown>
    const parts = [
      typeof maybeError.message === 'string' ? maybeError.message : '',
      typeof maybeError.errMsg === 'string' ? maybeError.errMsg : '',
      typeof maybeError.errCode === 'number' ? `errCode=${maybeError.errCode}` : '',
    ].filter(Boolean)

    return parts.join(' | ') || fallback
  }

  return fallback
}

async function postJson<T>(path: string, data: Record<string, unknown>): Promise<T> {
  const baseUrl = getApiBaseUrl()

  if (!baseUrl) {
    throw new Error('请先配置 TARO_APP_API_BASE_URL')
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const response = await Taro.request<T>({
    url: `${baseUrl}${normalizedPath}`,
    method: 'POST',
    data,
    header: buildRequestHeaders(),
  })

  if (response.statusCode < 200 || response.statusCode >= 300 || !response.data) {
    throw new Error(resolveErrorMessage(response.data, `服务端登录失败，HTTP ${response.statusCode}`))
  }

  return response.data
}

function buildSession(payload: MiniappLoginResponse): AuthSession {
  const expiresAt = payload.expiresAt
    ?? (typeof payload.expiresIn === 'number' ? new Date(Date.now() + payload.expiresIn * 1000).toISOString() : undefined)

  return {
    token: payload.token,
    openId: payload.openId,
    unionId: payload.unionId,
    phoneNumber: payload.phoneNumber,
    issuedAt: new Date().toISOString(),
    expiresAt,
  }
}

function isDevelopmentAuthFallbackEnabled(): boolean {
  return process.env.NODE_ENV !== 'production'
}

function createMockLoginResponse(loginCode: string): MiniappLoginResponse {
  const now = new Date().toISOString()
  const token = `mock.${Date.now().toString(36)}.${Math.random().toString(36).slice(2)}`

  return {
    token,
    openId: `mock-${loginCode.slice(0, 8)}`,
    unionId: undefined,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    profile: {
      nickName: '微信用户',
    },
  }
}

export const authRepository = {
  getState(): AuthState {
    return cloneState(authState)
  },
  subscribe(listener: AuthListener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  saveSession(session: AuthSession, profile?: AuthProfile | null) {
    return persist({
      session: { ...session },
      profile: profile === undefined ? authState.profile : profile ? { ...profile } : null,
    })
  },
  updateProfile(profile: AuthProfile | null) {
    return persist({
      session: authState.session ? { ...authState.session } : null,
      profile: profile ? { ...profile } : null,
    })
  },
  clear() {
    return persist({
      session: null,
      profile: null,
    })
  },
}

export async function ensureWechatSession(): Promise<AuthState> {
  return loginWithWechat()
}

export async function loginWithWechat(): Promise<AuthState> {
  let loginResult

  try {
    loginResult = await wechatLogin()
  } catch (error) {
    throw new Error(resolveRuntimeError(error, '微信登录启动失败'))
  }

  if (!loginResult.code) {
    throw new Error('微信没有返回可用的登录 code')
  }

  let payload: MiniappLoginResponse

  try {
    payload = await postJson<MiniappLoginResponse>('/auth/wechat/miniapp/login', {
      code: loginResult.code,
    })
  } catch (error) {
    if (!isDevelopmentAuthFallbackEnabled()) {
      throw error
    }

    console.warn('后端登录暂时不可用，已切换为开发态 mock 登录。', error)
    payload = createMockLoginResponse(loginResult.code)
  }

  if (!payload.token) {
    throw new Error('服务端缺少 token，无法建立登录态')
  }

  return authRepository.saveSession(buildSession(payload), payload.profile ?? null)
}

export function useAuthState(): AuthState {
  const [state, setState] = useState<AuthState>(() => authRepository.getState())

  useEffect(() => {
    return authRepository.subscribe((nextState) => {
      setState(nextState)
    })
  }, [])

  return state
}
