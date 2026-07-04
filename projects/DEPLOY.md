# 部署指南

## 快速部署到 Vercel

### 1. 准备工作

确保你的代码已推送到 GitHub：

```bash
git add .
git commit -m "feat: 拖拖语音助手"
git push origin main
```

### 2. 部署到 Vercel

#### 方法一：通过 Web 界面（推荐）

1. 访问 [vercel.com](https://vercel.com)
2. 使用 GitHub 账号登录
3. 点击 "Add New Project"
4. 选择你的 GitHub 仓库
5. 点击 "Deploy"
6. 等待部署完成（约 2-3 分钟）

#### 方法二：通过 CLI

```bash
# 安装 Vercel CLI
npm i -g vercel

# 在项目目录执行
vercel login
vercel
```

### 3. 配置环境变量

部署完成后，需要在 Vercel 项目设置中配置环境变量：

1. 进入项目 → Settings → Environment Variables
2. 添加以下变量：

| 变量名 | 说明 | 示例值 | 必填 |
|--------|------|--------|------|
| `COZE_API_TOKEN` | 扣子智能体 API Token | `pat_xxxxxxxxxxxx` | 是 |
| `COZE_API_DOMAIN` | 智能体 API 域名 | `https://api.coze.cn` | 否 |

#### 获取 API Token

1. 登录 [coze.cn](https://www.coze.cn)
2. 进入 **"API Key 管理"**
3. 创建新的 API Token 并复制

#### API 域名

- 国内版：`https://api.coze.cn`
- 国际版：`https://api.coze.com`
- 自定义域名：使用你的智能体专属域名

### 4. 访问应用

部署完成后，Vercel 会给你一个域名，如：
- `https://your-app.vercel.app`
- 或自定义域名

## 部署到 Netlify

### 1. 创建 `netlify.toml`

在项目根目录创建 `netlify.toml`：

```toml
[build]
  command = "pnpm build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "20"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

### 2. 部署

```bash
# 安装 Netlify CLI
npm i -g netlify-cli

# 部署
netlify login
netlify deploy --prod
```

## 部署到自有服务器

### 1. 构建生产版本

```bash
pnpm install
pnpm build
```

### 2. 启动服务

```bash
# 使用 PM2 管理进程
npm i -g pm2
pm2 start "pnpm start" --name tuotuo-voice

# 或使用 Docker
docker build -t tuotuo-voice .
docker run -p 3000:3000 tuotuo-voice
```

### 3. 配置 Nginx（可选）

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 环境变量说明

### 必填变量

| 变量名 | 说明 | 获取方式 |
|--------|------|----------|
| `COZE_API_KEY` | Coze 平台 API Key | [Coze 控制台](https://www.coze.cn) → API Key 管理 |
| `COZE_BOT_ID` | 智能体 ID | Coze 控制台 → 智能体详情 |

### 可选变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `NEXT_PUBLIC_APP_NAME` | 应用名称 | 拖拖语音助手 |
| `NEXT_PUBLIC_APP_VERSION` | 应用版本 | 1.0.0 |

## 浏览器兼容性

语音识别功能（Web Speech API）需要：

| 浏览器 | 支持情况 |
|--------|----------|
| Chrome | ✅ 完全支持 |
| Edge | ✅ 完全支持 |
| Firefox | ⚠️ 部分支持 |
| Safari | ⚠️ 部分支持 |

**建议**：使用 Chrome 或 Edge 浏览器获得最佳体验。

## 常见问题

### Q: 语音识别不工作？

A: 检查以下几点：
1. 使用 Chrome 或 Edge 浏览器
2. 允许麦克风权限
3. 确保网络可以访问 Google 服务（语音识别需要联网）

### Q: AI 回复失败？

A: 检查环境变量：
1. 确认 `COZE_API_KEY` 和 `COZE_BOT_ID` 已正确配置
2. 检查 Coze 平台 API 额度是否充足

### Q: 部署后样式异常？

A: 尝试：
1. 清除浏览器缓存
2. 检查 `pnpm build` 是否有错误
3. 查看 Vercel 部署日志

## 本地开发

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 访问 http://localhost:5000
```

## 技术支持

如有问题，请检查：
1. 浏览器控制台日志
2. Vercel 部署日志
3. Coze 平台调用记录
