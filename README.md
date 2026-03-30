# IELTS Speaker 部署指南

## 快速部署到公网

### 方式一: Vercel (推荐 - 免费)

1. 安装 Vercel CLI:
```bash
npm i -g vercel
```

2. 在项目目录执行:
```bash
cd ielts-speaker
vercel
```

3. 按提示操作，获得公网地址如: `https://your-app.vercel.app`

### 方式二: Railway (支持 Node.js)

1. 访问 https://railway.app
2. GitHub 登录，连接仓库
3. 点击 Deploy Now

### 方式三: 手动部署到服务器

```bash
npm install
npm start
# 服务器需要安装 Node.js
```

---

## 微信公众号集成

### 前提条件
- 已认证的微信公众号（服务号最佳）
- 已备案的域名（微信要求）

### 配置步骤

#### 1. 微信公众号后台设置

1. 登录微信公众平台: https://mp.weixin.qq.com
2. 设置 -> 公众号设置 -> 功能设置
   - JS接口安全域名: 添加你的域名
   - 网页授权域名: 添加你的域名
3. 设置 -> 基本配置
   - 获取 AppID 和 AppSecret

#### 2. 配置 WeChat SDK

在 `public/index.html` 中设置微信配置:

```html
<script>
  // 初始化时从后端获取签名
  async function initWeChat() {
    const response = await fetch(`/api/wechat?appId=YOUR_APPID&appSecret=YOUR_SECRET&url=${location.href}`);
    const config = await response.json();

    wx.config({
      appId: config.appId,
      timestamp: config.timestamp,
      nonceStr: config.nonceStr,
      signature: config.signature,
      jsApiList: ['startRecord', 'stopRecord', 'playVoice', 'uploadVoice']
    });

    wx.ready(() => {
      console.log('WeChat SDK ready');
    });
  }

  if (location.hostname !== 'localhost') {
    initWeChat();
  }
</script>
```

#### 3. 服务器验证 (可选)

如果需要在微信公众号后台验证 URL:

```
GET /api/verify?signature=xxx&timestamp=xxx&nonce=xxx&echostr=xxx
```

### 环境变量

```bash
WECHAT_TOKEN=your_token
WECHAT_APPID=your_appid
WECHAT_APPSECRET=your_secret
```

---

## 功能说明

### 录音功能

- **普通浏览器**: 使用 MediaRecorder API
- **微信内置浏览器**: 使用微信 JS-SDK (`wx.startRecord`)

### API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/topics` | GET | 获取所有题目 |
| `/api/topics/:part` | GET | 按 Part 获取题目 |
| `/api/wechat` | GET | 获取微信 JS-SDK 签名 |
| `/api/verify` | GET | 微信公众号 URL 验证 |

---

## 技术栈

- Frontend: Vanilla HTML/CSS/JS
- Backend: Node.js + Express
- 部署: Vercel / Railway / 任意 Node.js 主机
