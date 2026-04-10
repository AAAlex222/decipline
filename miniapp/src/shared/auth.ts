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

interface MiniappPhoneResponse {
  token?: string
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
  return baseUrl.replace(/\/$/, '')
}

function getCloudContainerConfig() {
  const env = process.env.TARO_APP_CLOUD_ENV?.trim()
  const service = process.env.TARO_APP_CLOUD_SERVICE?.trim()
  const basePath = process.env.TARO_APP_CLOUD_CONTAINER_BASE_PATH?.trim() || '/api'

  return {
    env,
    service,
    basePath: basePath.replace(/\/$/, ''),
  }
}

function normalizePath(path: string): string {
  const { basePath } = getCloudContainerConfig()
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${basePath}${normalized}` || normalized
}

function buildContainerPaths(path: string): string[] {
  const normalized = path.startsWith('/') ? path : `/${path}`
  const paths = new Set<string>([
    normalizePath(normalized),
    normalized,
  ])

  return [...paths]
}

function canUseCloudContainer(): boolean {
  const { env, service } = getCloudContainerConfig()
  return Boolean(env && service && typeof wx !== 'undefined' && typeof wx.cloud?.callContainer === 'function')
}

function tryParseJson<T>(value: unknown): T | unknown {
  if (typeof value !== 'string') {
    return value
  }

  try {
    return JSON.parse(value) as T
  } catch {
    return value
  }
}

function unwrapCloudContainerPayload<T>(response: any): { statusCode: number; payload: T } {
  const statusCode = Number(response?.statusCode ?? response?.status ?? 200)
  let rawPayload = response?.data

  rawPayload = tryParseJson(rawPayload)

  if (rawPayload && typeof rawPayload === 'object' && 'body' in rawPayload) {
    rawPayload = tryParseJson((rawPayload as { body?: unknown }).body)
  }

  if (rawPayload && typeof rawPayload === 'object' && 'data' in rawPayload && Object.keys(rawPayload).length <= 4) {
    rawPayload = (rawPayload as { data: unknown }).data
  }

  return {
    statusCode,
    payload: rawPayload as T,
  }
}

function resolveErrorMessage(payload: any, fallback: string): string {
  if (payload && typeof payload === 'object' && typeof payload.message === 'string' && payload.message) {
    return payload.message
  }

  if (typeof payload === 'string' && payload) {
    return payload
  }

  return fallback
}

function resolveContainerErrorMessage(error: any, fallback: string): string {
  if (!error) {
    return fallback
  }

  if (typeof error === 'string' && error) {
    return error
  }

  if (typeof error === 'object') {
    const errMsg = typeof error.errMsg === 'string' ? error.errMsg : ''
    const message = typeof error.message === 'string' ? error.message : ''
    const code = typeof error.errCode === 'number' ? `errCode=${error.errCode}` : ''
    return [message, errMsg, code].filter(Boolean).join(' | ') || fallback
  }

  return fallback
}

async function postJson<T>(path: string, data: Record<string, unknown>): Promise<T> {
  if (canUseCloudContainer()) {
    const cloud = getCloudContainerConfig()
    const containerPaths = buildContainerPaths(path)
    const containerErrors: string[] = []

    for (const requestPath of containerPaths) {
      try {
        const response = await wx.cloud.callContainer({
          config: {
            env: cloud.env!,
          },
          path: requestPath,
          header: {
            'X-WX-SERVICE': cloud.service!,
            'content-type': 'application/json',
            Authorization: authState.session?.token ? `Bearer ${authState.session.token}` : '',
          },
          method: 'POST',
          data,
        })

        const { statusCode, payload } = unwrapCloudContainerPayload<T>(response)
        if (statusCode < 200 || statusCode >= 300) {
          throw new Error(resolveErrorMessage(payload, `云托管请求失败，HTTP ${statusCode}`))
        }

        if (!payload) {
          throw new Error('云托管没有返回可用数据')
        }
        return payload
      } catch (error) {
        containerErrors.push(`[${requestPath}] ${resolveContainerErrorMessage(error, '云托管请求失败')}`)
      }
    }

    const fallbackUrl = getApiBaseUrl()
    if (!fallbackUrl) {
      throw new Error(containerErrors.join('；') || '云托管请求失败')
    }

    const requestPaths = containerPaths
    const requestErrors: string[] = []

    for (const requestPath of requestPaths) {
      try {
        const response = await Taro.request<T>({
          url: `${fallbackUrl}${requestPath}`,
          method: 'POST',
          data,
          header: {
            'content-type': 'application/json',
            Authorization: authState.session?.token ? `Bearer ${authState.session.token}` : '',
          },
        })

        if (response.statusCode < 200 || response.statusCode >= 300 || !response.data) {
          throw new Error(resolveErrorMessage(response.data, `服务端登录失败，HTTP ${response.statusCode}`))
        }

        return response.data
      } catch (error) {
        requestErrors.push(`[${requestPath}] ${resolveContainerErrorMessage(error, '直连请求失败')}`)
      }
    }

    throw new Error([...containerErrors, ...requestErrors].join('；') || '微信登录请求失败')
  }

  const baseUrl = getApiBaseUrl()
  if (!baseUrl) {
    throw new Error('请先配置 TARO_APP_CLOUD_ENV/TARO_APP_CLOUD_SERVICE，或配置 TARO_APP_API_BASE_URL')
  }

  const response = await Taro.request<T>({
    url: `${baseUrl}${normalizePath(path)}`,
    method: 'POST',
    data,
    header: {
      'content-type': 'application/json',
      Authorization: authState.session?.token ? `Bearer ${authState.session.token}` : '',
    },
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
  if (authState.session) {
    try {
      await Taro.checkSession()
      return authRepository.getState()
    } catch {
      authRepository.clear()
    }
  }

  return loginWithWechat()
}

export async function loginWithWechat(): Promise<AuthState> {
  const loginResult = await Taro.login()

  if (!loginResult.code) {
    throw new Error('微信没有返回可用的登录 code')
  }

  const payload = await postJson<MiniappLoginResponse>('/auth/wechat/miniapp/login', {
    code: loginResult.code,
  })

  if (!payload.token) {
    throw new Error('服务端缺少 token，无法建立登录态')
  }

  return authRepository.saveSession(buildSession(payload), payload.profile ?? null)
}

export async function bindWechatPhoneNumber(phoneCode: string): Promise<AuthState> {
  if (!phoneCode) {
    throw new Error('缺少手机号授权 code')
  }

  const payload = await postJson<MiniappPhoneResponse>('/auth/wechat/miniapp/phone', {
    code: phoneCode,
  })

  const nextSession = authState.session
    ? buildSession({
        token: payload.token ?? authState.session.token,
        openId: payload.openId ?? authState.session.openId,
        unionId: payload.unionId ?? authState.session.unionId,
        phoneNumber: payload.phoneNumber ?? authState.session.phoneNumber,
        expiresAt: payload.expiresAt ?? authState.session.expiresAt,
      })
    : null

  return persist({
    session: nextSession,
    profile: payload.profile ? { ...(authState.profile ?? {}), ...payload.profile } : authState.profile,
  })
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
