import { createHmac, timingSafeEqual } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

loadDotEnv(path.resolve(__dirname, '../.env'))

function loadDotEnv(filePath) {
  if (!existsSync(filePath)) {
    return
  }

  const raw = readFileSync(filePath, 'utf8')
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) {
      continue
    }

    const equalIndex = trimmed.indexOf('=')
    if (equalIndex <= 0) {
      continue
    }

    const key = trimmed.slice(0, equalIndex).trim()
    const value = trimmed.slice(equalIndex + 1).trim().replace(/^['"]|['"]$/g, '')
    if (!(key in process.env)) {
      process.env[key] = value
    }
  }
}

const env = {
  port: Number(process.env.PORT || 3000),
  appId: process.env.WECHAT_MINIAPP_APP_ID || 'wx9b03269194a74c62',
  appSecret: process.env.WECHAT_MINIAPP_APP_SECRET || '',
  tokenSecret: process.env.MINIAPP_AUTH_TOKEN_SECRET || '',
  allowedOrigin: process.env.MINIAPP_ALLOWED_ORIGIN || '*',
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url')
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8')
}

function json(data, statusCode = 200) {
  return {
    statusCode,
    headers: {
      'content-type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(data),
  }
}

function signTokenPayload(payload) {
  const encoded = base64UrlEncode(JSON.stringify(payload))
  const signature = createHmac('sha256', env.tokenSecret).update(encoded).digest('base64url')
  return `${encoded}.${signature}`
}

function verifyToken(token) {
  if (!token || !env.tokenSecret) {
    return null
  }

  const [encodedPayload, signature] = token.split('.')
  if (!encodedPayload || !signature) {
    return null
  }

  const expected = createHmac('sha256', env.tokenSecret).update(encodedPayload).digest('base64url')
  if (signature.length !== expected.length) {
    return null
  }
  const valid = timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  if (!valid) {
    return null
  }

  const payload = JSON.parse(base64UrlDecode(encodedPayload))
  if (payload.expiresAt && Date.parse(payload.expiresAt) <= Date.now()) {
    return null
  }

  return payload
}

function issueSessionToken(payload) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const sessionPayload = {
    openId: payload.openId,
    unionId: payload.unionId,
    phoneNumber: payload.phoneNumber,
    issuedAt: new Date().toISOString(),
    expiresAt,
  }

  return {
    token: signTokenPayload(sessionPayload),
    openId: sessionPayload.openId,
    unionId: sessionPayload.unionId,
    phoneNumber: sessionPayload.phoneNumber,
    expiresAt,
  }
}

async function parseJsonBody(req) {
  const chunks = []

  for await (const chunk of req) {
    chunks.push(chunk)
  }

  const raw = Buffer.concat(chunks).toString('utf8')
  if (!raw) {
    return {}
  }

  try {
    return JSON.parse(raw)
  } catch {
    throw new Error('请求体不是合法 JSON')
  }
}

async function fetchWechatJson(url, options) {
  const response = await fetch(url, options)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(`微信接口请求失败，HTTP ${response.status}`)
  }

  if (typeof data.errcode === 'number' && data.errcode !== 0) {
    throw new Error(`微信接口报错：${data.errmsg || data.errcode}`)
  }

  return data
}

async function getAccessToken() {
  const url = new URL('https://api.weixin.qq.com/cgi-bin/token')
  url.searchParams.set('grant_type', 'client_credential')
  url.searchParams.set('appid', env.appId)
  url.searchParams.set('secret', env.appSecret)
  const data = await fetchWechatJson(url)
  return data.access_token
}

async function code2Session(code) {
  const url = new URL('https://api.weixin.qq.com/sns/jscode2session')
  url.searchParams.set('appid', env.appId)
  url.searchParams.set('secret', env.appSecret)
  url.searchParams.set('js_code', code)
  url.searchParams.set('grant_type', 'authorization_code')
  return fetchWechatJson(url)
}

async function getUserPhoneNumber(code) {
  const accessToken = await getAccessToken()
  const url = new URL('https://api.weixin.qq.com/wxa/business/getuserphonenumber')
  url.searchParams.set('access_token', accessToken)

  const data = await fetchWechatJson(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({ code }),
  })

  return data.phone_info || {}
}

function getBearerToken(req) {
  const authorization = req.headers.authorization || ''
  const [scheme, token] = authorization.split(' ')
  return scheme === 'Bearer' ? token : ''
}

function send(res, payload) {
  res.writeHead(payload.statusCode, {
    ...payload.headers,
    'access-control-allow-origin': env.allowedOrigin,
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'Content-Type, Authorization',
  })
  res.end(payload.body)
}

function normalizeRequestPath(pathname) {
  if (pathname.startsWith('/api/')) {
    return pathname.slice(4)
  }

  if (pathname === '/api') {
    return '/'
  }

  return pathname
}

function validateServerEnv() {
  const missingKeys = []
  if (!env.appId) missingKeys.push('WECHAT_MINIAPP_APP_ID')
  if (!env.appSecret) missingKeys.push('WECHAT_MINIAPP_APP_SECRET')
  if (!env.tokenSecret) missingKeys.push('MINIAPP_AUTH_TOKEN_SECRET')
  return missingKeys
}

const server = createServer(async (req, res) => {
  if (!req.url || !req.method) {
    send(res, json({ message: 'Bad Request' }, 400))
    return
  }

  if (req.method === 'OPTIONS') {
    send(res, json({ ok: true }))
    return
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
  const pathname = normalizeRequestPath(url.pathname)

  try {
    if (req.method === 'GET' && (pathname === '/health' || url.pathname === '/api/health')) {
      const missingKeys = validateServerEnv()
      send(res, json({
        ok: missingKeys.length === 0,
        appId: env.appId,
        missingKeys,
      }))
      return
    }

    if (req.method === 'POST' && (pathname === '/auth/wechat/miniapp/login' || url.pathname === '/api/auth/wechat/miniapp/login')) {
      const missingKeys = validateServerEnv()
      if (missingKeys.length > 0) {
        send(res, json({
          message: '服务端环境变量未配置完整',
          missingKeys,
        }, 500))
        return
      }

      const body = await parseJsonBody(req)
      if (!body.code || typeof body.code !== 'string') {
        send(res, json({ message: '缺少 code' }, 400))
        return
      }

      const session = await code2Session(body.code)
      if (!session.openid) {
        send(res, json({ message: '微信没有返回 openid' }, 502))
        return
      }

      send(res, json(issueSessionToken({
        openId: session.openid,
        unionId: session.unionid,
      })))
      return
    }

    if (req.method === 'POST' && (pathname === '/auth/wechat/miniapp/phone' || url.pathname === '/api/auth/wechat/miniapp/phone')) {
      const missingKeys = validateServerEnv()
      if (missingKeys.length > 0) {
        send(res, json({
          message: '服务端环境变量未配置完整',
          missingKeys,
        }, 500))
        return
      }

      const authToken = getBearerToken(req)
      const session = verifyToken(authToken)
      if (!session) {
        send(res, json({ message: '登录态无效，请重新登录' }, 401))
        return
      }

      const body = await parseJsonBody(req)
      if (!body.code || typeof body.code !== 'string') {
        send(res, json({ message: '缺少手机号授权 code' }, 400))
        return
      }

      const phoneInfo = await getUserPhoneNumber(body.code)
      const nextToken = issueSessionToken({
        openId: session.openId,
        unionId: session.unionId,
        phoneNumber: phoneInfo.phoneNumber,
      })

      send(res, json(nextToken))
      return
    }

    if (req.method === 'GET' && (pathname === '/auth/me' || url.pathname === '/api/auth/me')) {
      const authToken = getBearerToken(req)
      const session = verifyToken(authToken)
      if (!session) {
        send(res, json({ message: '未登录' }, 401))
        return
      }

      send(res, json(session))
      return
    }

    send(res, json({ message: 'Not Found' }, 404))
  } catch (error) {
    send(res, json({
      message: error instanceof Error ? error.message : '服务端异常',
    }, 500))
  }
})

server.listen(env.port, () => {
  console.log(`Miniapp auth server listening on http://0.0.0.0:${env.port}`)
})
