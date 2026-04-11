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
const WECHAT_LOGIN_FUNCTION_NAME = 'wechatLogin'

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

function canUseCloudContainer(): boolean {
  const { env, service } = getCloudContainerConfig()
  return Boolean(env && service && typeof wx !== 'undefined' && typeof wx.cloud?.callContainer === 'function')
}

function canUseCloudFunction(): boolean {
  return typeof wx !== 'undefined' && typeof wx.cloud?.callFunction === 'function'
}

function getSDKVersion(): string {
  if (typeof wx === 'undefined' || typeof wx.getSystemInfoSync !== 'function') {
    return ''
  }

  try {
    return wx.getSystemInfoSync().SDKVersion || ''
  } catch {
    return ''
  }
}

function compareVersion(left: string, right: string): number {
  const leftParts = left.split('.').map((part) => Number(part) || 0)
  const rightParts = right.split('.').map((part) => Number(part) || 0)
  const length = Math.max(leftParts.length, rightParts.length)

  for (let index = 0; index < length; index += 1) {
    const diff = (leftParts[index] ?? 0) - (rightParts[index] ?? 0)
    if (diff !== 0) {
      return diff > 0 ? 1 : -1
    }
  }

  return 0
}

function getCloudDiagnostics() {
  const cloud = getCloudContainerConfig()
  const sdkVersion = getSDKVersion()
  const hasCallContainer = typeof wx !== 'undefined' && typeof wx.cloud?.callContainer === 'function'
  const hasCallFunction = typeof wx !== 'undefined' && typeof wx.cloud?.callFunction === 'function'
  const hasInit = typeof wx !== 'undefined' && typeof wx.cloud?.init === 'function'

  return [
    `SDKVersion=${sdkVersion || 'unknown'}`,
    `callContainer=${hasCallContainer ? 'yes' : 'no'}`,
    `callFunction=${hasCallFunction ? 'yes' : 'no'}`,
    `cloudInit=${hasInit ? 'yes' : 'no'}`,
    `env=${cloud.env || 'missing'}`,
    `service=${cloud.service || 'missing'}`,
    `basePath=${cloud.basePath || 'missing'}`,
  ].join(', ')
}

function assertCloudContainerSupported() {
  const cloud = getCloudContainerConfig()

  if (!cloud.env || !cloud.service) {
    return
  }

  const sdkVersion = getSDKVersion()
  if (sdkVersion && compareVersion(sdkVersion, '2.23.0') < 0) {
    throw new Error(`当前小程序基础库版本为 ${sdkVersion}，低于云托管调用要求的 2.23.0，请在微信公众平台把最低基础库版本设置为 2.23.0 以上，并升级真机微信后重试`)
  }

  if (typeof wx === 'undefined' || typeof wx.cloud?.callContainer !== 'function') {
    throw new Error('当前环境不支持 wx.cloud.callContainer，请确认已启用云开发能力并使用支持云托管调用的基础库')
  }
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

function wechatCheckSession(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof wx === 'undefined' || typeof wx.checkSession !== 'function') {
      reject(new Error('当前环境不支持 wx.checkSession'))
      return
    }

    wx.checkSession({
      success: () => resolve(),
      fail: reject,
    })
  })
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

function unwrapCloudFunctionResult<T>(response: any): T {
  const result = response?.result
  const parsed = tryParseJson<T>(result)

  if (parsed && typeof parsed === 'object' && 'body' in (parsed as Record<string, unknown>)) {
    return tryParseJson<T>((parsed as { body?: unknown }).body) as T
  }

  return parsed as T
}

async function loginWithCloudFunction(): Promise<MiniappLoginResponse> {
  if (!canUseCloudFunction()) {
    throw new Error(`当前环境不支持 wx.cloud.callFunction；${getCloudDiagnostics()}`)
  }

  let response: any

  try {
    response = await wx.cloud.callFunction({
      name: WECHAT_LOGIN_FUNCTION_NAME,
      data: {
        action: 'login',
      },
    })
  } catch (error) {
    throw new Error(`云函数登录失败：${resolveRuntimeError(error, 'unknown')}; ${getCloudDiagnostics()}`)
  }

  const payload = unwrapCloudFunctionResult<MiniappLoginResponse & { message?: string }>(response)
  if (!payload || typeof payload !== 'object') {
    throw new Error(`云函数没有返回可用数据；${getCloudDiagnostics()}`)
  }

  if ('message' in payload && typeof payload.message === 'string' && !('token' in payload)) {
    throw new Error(payload.message)
  }

  return payload
}

async function postJson<T>(path: string, data: Record<string, unknown>): Promise<T> {
  if (canUseCloudContainer()) {
    const cloud = getCloudContainerConfig()
    let response: any

    try {
      assertCloudContainerSupported()
      response = await wx.cloud.callContainer({
        config: {
          env: cloud.env!,
        },
        path: normalizePath(path),
        header: {
          'X-WX-SERVICE': cloud.service!,
          ...buildRequestHeaders(),
        },
        method: 'POST',
        data,
      })
    } catch (error) {
      throw new Error(`云托管调用失败：${resolveRuntimeError(error, 'unknown')}; ${getCloudDiagnostics()}`)
    }

    const { statusCode, payload } = unwrapCloudContainerPayload<T>(response)
    if (statusCode < 200 || statusCode >= 300) {
      throw new Error(resolveErrorMessage(payload, `云托管请求失败，HTTP ${statusCode}`))
    }

    if (!payload) {
      throw new Error('云托管没有返回可用数据')
    }
    return payload
  }

  const baseUrl = getApiBaseUrl()

  if (!baseUrl) {
    throw new Error('请先在微信开发者工具启用云开发环境，或配置 TARO_APP_API_BASE_URL')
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
  let payload: MiniappLoginResponse

  if (canUseCloudFunction()) {
    payload = await loginWithCloudFunction()
  } else {
    let loginResult

    try {
      loginResult = await wechatLogin()
    } catch (error) {
      throw new Error(resolveRuntimeError(error, '微信登录启动失败'))
    }

    if (!loginResult.code) {
      throw new Error('微信没有返回可用的登录 code')
    }

    payload = await postJson<MiniappLoginResponse>('/auth/wechat/miniapp/login', {
      code: loginResult.code,
    })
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
