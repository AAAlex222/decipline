const cloud = require('wx-server-sdk')
const { createHmac } = require('node:crypto')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
})

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url')
}

function signTokenPayload(payload, tokenSecret) {
  const encoded = base64UrlEncode(JSON.stringify(payload))
  const signature = createHmac('sha256', tokenSecret).update(encoded).digest('base64url')
  return `${encoded}.${signature}`
}

exports.main = async (event) => {
  const tokenSecret = process.env.MINIAPP_AUTH_TOKEN_SECRET || ''
  if (!tokenSecret) {
    return {
      message: '云函数缺少 MINIAPP_AUTH_TOKEN_SECRET 环境变量',
    }
  }

  const wxContext = cloud.getWXContext()
  if (!wxContext.OPENID) {
    return {
      message: '云函数未获取到 OPENID',
    }
  }

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const sessionPayload = {
    openId: wxContext.OPENID,
    unionId: wxContext.UNIONID || undefined,
    issuedAt: new Date().toISOString(),
    expiresAt,
  }

  return {
    token: signTokenPayload(sessionPayload, tokenSecret),
    openId: sessionPayload.openId,
    unionId: sessionPayload.unionId,
    expiresAt,
  }
}
