# Decipline Miniapp Auth Server

这是给微信小程序登录用的最小后端。

## 接口

- `GET /health`
- `POST /auth/wechat/miniapp/login`
- `POST /auth/wechat/miniapp/phone`
- `GET /auth/me`

## 环境变量

复制 `.env.example` 后按真实值填写：

- `WECHAT_MINIAPP_APP_ID`
- `WECHAT_MINIAPP_APP_SECRET`
- `MINIAPP_AUTH_TOKEN_SECRET`
- `PORT`

## 本地启动

```bash
cd server
PORT=3000 \
WECHAT_MINIAPP_APP_ID=wx9b03269194a74c62 \
WECHAT_MINIAPP_APP_SECRET=你的小程序AppSecret \
MINIAPP_AUTH_TOKEN_SECRET=换成一串很长的随机字符串 \
node src/index.js
```

## 小程序侧环境变量

如果你走的是微信云托管 `wx.cloud.callContainer`，优先配置：

```bash
TARO_APP_CLOUD_ENV=prod-2gxcpsc4b009e55b
TARO_APP_CLOUD_SERVICE=express-hd9c
```

如果你走的是公网域名直连，再配置 `TARO_APP_API_BASE_URL`。

构建或开发小程序时，把后端地址传给 `TARO_APP_API_BASE_URL`：

```bash
cd miniapp
TARO_APP_API_BASE_URL=https://你的服务域名 npm run dev:weapp
```

## 微信后台还要配置

1. 把服务域名加到小程序 `request 合法域名`
2. 真机调试时使用真实 `AppID`
3. 手机号能力要求小程序主体和能力开通状态满足微信平台要求
