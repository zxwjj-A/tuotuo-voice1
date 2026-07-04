# PRD: 拖拖 — 网页版汽车语音助手

> **版本**: v1.0 (MVP)
> **状态**: Draft
> **最后更新**: 2025-06-29

---

## 1. 产品概述

### 1.1 产品定位

**拖拖**是一款面向驾驶场景的网页版语音助手，用户通过浏览器即可免安装使用。核心交互方式为语音，后端接入 Coze 智能体提供对话能力。首版以 PWA 形式交付，后续可通过 Capacitor 低成本拓展至 iOS / Android 原生应用。

### 1.2 产品愿景

让驾驶过程中的信息查询、闲聊陪伴、简单指令变得**安全、自然、零门槛** —— 双手不离方向盘，开口即达。

### 1.3 核心价值

| 维度 | 价值 |
|------|------|
| 安全性 | 语音交互减少驾驶中手动操作手机 |
| 便捷性 | 网页打开即用，无需下载安装 App |
| 智能性 | 接入 Coze 智能体，具备多轮对话与知识问答能力 |
| 可扩展 | PWA → 原生 App 的渐进式演进路径 |

---

## 2. 目标用户与使用场景

### 2.1 目标用户

| 用户画像 | 描述 |
|----------|------|
| **日常通勤车主** | 每天驾车上下班，希望在路上获取信息、收听内容 |
| **长途驾驶者** | 长时间驾驶需要陪伴，避免疲劳驾驶 |
| **科技尝鲜者** | 对车载智能交互有兴趣，愿意尝试新体验 |

### 2.2 核心使用场景

| 场景 | 描述 | 示例 |
|------|------|------|
| 信息查询 | 驾驶中查询天气、新闻、百科 | "今天北京天气怎么样？" |
| 闲聊陪伴 | 长途驾驶时的对话解闷 | "给我讲个笑话" |
| 行程辅助 | 询问路线、时间、地点信息 | "从这到机场要多久？" |
| 指令执行 | 设置提醒、记录备忘 | "帮我记一下，到了公司提醒我开会" |

---

## 3. 核心功能

### 3.1 功能清单

| 优先级 | 功能 | 描述 |
|--------|------|------|
| P0 | 语音输入（ASR） | 点击触发语音录制，实时识别为文字 |
| P0 | 智能对话 | 将识别文字发送至 Coze 智能体，流式返回回复 |
| P0 | 语音播报（TTS） | 助手回复自动转为语音播放 |
| P0 | 对话界面 | 可视化对话气泡 + 流式文字渲染 + 语音波形动画 |
| P1 | 对话历史持久化 | 刷新页面保留历史对话 |
| P1 | 语音设置 | 语速、音调、自动播报开关 |
| P2 | PWA 离线壳 | 支持"添加到主屏幕"，类原生体验 |

### 3.2 功能详细说明

#### F1: 语音输入（ASR）

- **触发方式**: 点击语音按钮开始监听，再次点击或语音停顿后自动停止
- **实时反馈**: 识别过程中显示临时文字（灰色）+ 波形动画
- **语言**: 首版仅支持中文（zh-CN）
- **降级方案**: 浏览器不支持 Web Speech API 时，提示用户使用 Chrome/Edge

#### F2: 智能对话（Coze Agent）

- **多轮上下文**: 维护最近 10 轮对话历史，传递给 Coze 保持上下文连贯
- **流式输出**: 后端 SSE 透传 Coze 流式响应，前端逐字渲染
- **错误处理**: 网络异常/超时给出友好提示，支持重试

#### F3: 语音播报（TTS）

- **自动播报**: 默认开启，助手回复完成后自动朗读
- **分段播放**: 按标点切分句子，边生成边播报，降低首句延迟
- **可中断**: 播报中用户点击语音按钮可中断当前播报
- **设置可调**: 语速、音调可在设置页调整

#### F4: 对话界面

- **消息气泡**: 用户消息靠右（蓝色），助手消息靠左（深色）
- **流式渲染**: 助手回复逐字显示 + 光标闪烁
- **自动滚动**: 新消息自动滚动到底部
- **空状态引导**: 首次进入显示引导语，如"点击麦克风，和拖拖说句话吧"

---

## 4. 不做的事情（v1.0 Scope Exclusion）

| 不做 | 原因 |
|------|------|
| 车辆硬件控制（CAN/OBD） | 需车企深度合作，超出 MVP 范围 |
| 离线语音识别 | 网页端不支持，模型体积过大 |
| 唤醒词（"你好拖拖"） | 网页端持续监听功耗高、隐私风险大；后续原生版再做 |
| 多语言支持 | 首版聚焦中文 |
| 用户账号体系 | 首版聚焦核心体验，后续迭代 |
| 多模态输入（视觉/摄像头） | 驾驶场景优先级低 |
| CarPlay / Android Auto 适配 | 技术路线不同，需单独规划 |

---

## 5. 系统架构

### 5.1 整体架构图

```mermaid
graph TB
    subgraph Client["客户端 (Browser / PWA)"]
        UI[React UI 层]
        Hooks[Hooks 层<br/>useVoice / useChat / useTTS]
        SW[Service Worker<br/>缓存 & 离线]
    end

    subgraph Server["Next.js 服务端"]
        API[API Routes<br/>/api/chat]
        Proxy[请求代理<br/>安全鉴权]
    end

    subgraph External["外部服务"]
        Coze[Coze 智能体<br/>Bot API]
    end

    UI --> Hooks
    Hooks -->|HTTP SSE| API
    API --> Proxy
    Proxy -->|HTTPS| Coze
    Coze -->|SSE Stream| Proxy
    Proxy -->|SSE Stream| API
    API -->|SSE Stream| Hooks

    SW -.->|缓存静态资源| UI

    style Client fill:#1a1a2e,stroke:#e94560,color:#fff
    style Server fill:#16213e,stroke:#0f3460,color:#fff
    style External fill:#0f3460,stroke:#e94560,color:#fff
```

### 5.2 技术选型

| 层 | 技术 | 理由 |
|----|------|------|
| 框架 | Next.js 16 (App Router) + React 19 + TypeScript | SSR/API Routes 一体化，生态成熟 |
| 样式 | Tailwind CSS 4 | 原子化 CSS，高效开发 |
| 动画 | Framer Motion | 丝滑语音波形、气泡入场、状态切换 |
| 语音输入 | Web Speech API | 浏览器原生，零依赖 |
| 语音输出 | Web Speech Synthesis API | 浏览器原生 TTS，零依赖 |
| 后端中间层 | Next.js API Routes | 保护 API Key，流式转发 |
| 智能体 | Coze Bot OpenAPI (HTTP) | 流式对话能力 |
| 跨平台演进 | PWA → Capacitor | 代码复用率 >90% |
| 包管理 | pnpm | 快速、节省磁盘 |

---

## 6. 数据结构设计

### 6.1 核心数据模型

```typescript
// 对话消息
interface Message {
  id: string;                    // nanoid 生成
  role: 'user' | 'assistant';
  content: string;               // 文本内容
  audioUrl?: string;             // TTS 音频缓存 URL（可选）
  timestamp: number;             // Unix 毫秒时间戳
  status: 'pending' | 'streaming' | 'done' | 'error';
  duration?: number;             // 语音时长（秒）
}

// 对话会话
interface Conversation {
  id: string;
  title: string;                 // 自动取首条用户消息前 20 字
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

// 语音引擎状态
interface VoiceState {
  phase: 'idle' | 'listening' | 'processing' | 'speaking';
  interimTranscript: string;     // 实时识别临时文字
  volume: number;                // 0~1 麦克风音量
  error?: string;
}

// 应用设置
interface AppSettings {
  autoSpeak: boolean;            // 自动播报开关
  speechRate: number;            // 语速 0.5~2.0
  speechPitch: number;           // 音调 0.5~2.0
  voiceName: string;             // TTS 语音名称
}
```

### 6.2 存储策略

| 数据 | 存储 | 理由 |
|------|------|------|
| 对话历史 | `localStorage` | 首版无账号体系，本地持久化即可 |
| 语音设置 | `localStorage` | 轻量配置 |
| 流式上下文 | React State（内存） | 临时数据，刷新可丢 |

---

## 7. 页面与组件设计

### 7.1 页面结构

```
app/
├── layout.tsx              # 根布局: PWA manifest, 全局字体, 深色主题
├── page.tsx                # 主页 = 对话页（核心页面）
├── settings/
│   └── page.tsx            # 设置页: 语音参数, 关于
└── api/
    └── chat/
        └── route.ts        # 后端中间层: 代理 Coze Bot API
```

### 7.2 组件树

```mermaid
graph TD
    Page[HomePage] --> Header[Header<br/>标题 + 设置入口]
    Page --> ChatView[ChatView<br/>对话区域]
    Page --> VoicePanel[VoicePanel<br/>语音交互区]
    Page --> StatusBar[StatusBar<br/>状态指示]

    ChatView --> MessageBubble[MessageBubble<br/>消息气泡]
    ChatView --> StreamingText[StreamingText<br/>流式文字渲染]
    ChatView --> EmptyState[EmptyState<br/>空状态引导]

    VoicePanel --> VoiceButton[VoiceButton<br/>语音按钮]
    VoicePanel --> VoiceWaveform[VoiceWaveform<br/>波形动画]
    VoicePanel --> TranscriptPreview[TranscriptPreview<br/>实时识别预览]

    style Page fill:#1a1a2e,stroke:#e94560,color:#fff
    style ChatView fill:#16213e,stroke:#0f3460,color:#fff
    style VoicePanel fill:#16213e,stroke:#0f3460,color:#fff
```

### 7.3 组件职责

| 组件 | 职责 |
|------|------|
| `Header` | 顶部导航栏：产品名"拖拖"、设置入口图标 |
| `ChatView` | 消息列表容器，自动滚动到底部，入场动画 |
| `MessageBubble` | 单条消息气泡，区分用户（右/蓝色）与助手（左/深色） |
| `StreamingText` | 接收流式 chunk 逐字渲染 + 光标闪烁 |
| `EmptyState` | 无对话时展示引导语和示例问题 |
| `VoiceButton` | 核心交互入口，点击切换状态，按下缩放动画 |
| `VoiceWaveform` | Canvas/CSS 波形动画，绑定麦克风音量 |
| `TranscriptPreview` | 显示实时识别的临时文字 |
| `StatusBar` | 底部状态条："正在聆听" / "拖拖在思考..." / "正在播报..." |

### 7.4 核心 Hooks

| Hook | 职责 |
|------|------|
| `useVoiceRecognition` | 封装 Web Speech API，输出 VoiceState |
| `useChat` | 对话管理：发送消息、接收流式回复、维护消息列表 |
| `useTTS` | 封装 Speech Synthesis API，控制语音播报 |
| `useConversation` | 会话持久化：读写 localStorage |
| `useSettings` | 设置管理：读写 localStorage |

---

## 8. 核心流程

### 8.1 语音对话主流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant V as VoiceButton
    participant ASR as Web Speech API
    participant API as /api/chat
    participant Coze as Coze Bot API
    participant TTS as Speech Synthesis

    U->>V: 点击语音按钮
    V->>ASR: startListening()
    V->>V: phase = 'listening'
    
    loop 实时识别
        ASR-->>V: interimTranscript (临时文字)
        V->>V: 更新波形动画
    end

    U->>V: 再次点击 / 语音停顿
    V->>ASR: stopListening()
    ASR-->>V: finalTranscript (最终文字)
    V->>V: phase = 'processing'

    V->>API: POST { message, history }
    API->>Coze: 转发请求 (stream=true)
    
    loop 流式响应
        Coze-->>API: SSE chunk
        API-->>V: SSE chunk (透传)
        V->>V: 逐字渲染 + 追加到消息列表
    end

    V->>V: phase = 'speaking' (if autoSpeak)
    V->>TTS: 按句分段播放
    
    TTS-->>V: 播报完成
    V->>V: phase = 'idle'
```

### 8.2 语音状态机

```mermaid
stateDiagram-v2
    [*] --> idle

    idle --> listening : 点击语音按钮
    listening --> processing : 识别完成 / 点击停止
    listening --> idle : 取消 / 错误
    processing --> speaking : 收到回复 + autoSpeak=true
    processing --> idle : 收到回复 + autoSpeak=false
    processing --> idle : 请求失败
    speaking --> idle : 播报完成
    speaking --> listening : 用户中断并开始新对话
    speaking --> idle : 用户中断

    state listening {
        [*] --> 录制中
        录制中 --> 实时识别 : 音频输入
        实时识别 --> 录制中 : 持续输入
    }

    state speaking {
        [*] --> 分段播报
        分段播报 --> 等待下一句 : 当前句播完
        等待下一句 --> 分段播报 : 有新句子
        等待下一句 --> [*] : 全部播完
    }
```

### 8.3 后端请求流程

```mermaid
flowchart LR
    A[前端 fetch] -->|POST /api/chat<br/>SSE| B[Next.js API Route]
    B -->|鉴权 + 参数校验| C{请求合法?}
    C -->|否| D[返回 400 错误]
    C -->|是| E[构造 Coze 请求<br/>注入 API Token]
    E -->|HTTPS POST| F[Coze Bot API]
    F -->|SSE Stream| G[ReadableStream<br/>透传]
    G -->|SSE Stream| A

    style A fill:#e94560,stroke:#fff,color:#fff
    style F fill:#0f3460,stroke:#e94560,color:#fff
    style B fill:#16213e,stroke:#0f3460,color:#fff
```

---

## 9. 动画与交互规范

### 9.1 动画清单

| 场景 | 动画 | 实现 |
|------|------|------|
| 语音波形 | 实时波形条随音量跳动 | Canvas 绘制 + `requestAnimationFrame` |
| 消息气泡 | 从底部滑入 + 淡入 | Framer Motion `initial/animate` |
| 状态切换 | 语音按钮颜色渐变 + 缩放 | Framer Motion `animate` |
| 打字机 | 逐字渲染 + 光标闪烁 | CSS `@keyframes` + `useState` |
| 按钮按下 | 缩放至 0.95 + spring 回弹 | Framer Motion `whileTap` |
| 页面切换 | 淡入淡出 | Framer Motion `AnimatePresence` |

### 9.2 交互原则

- **即时反馈**: 任何操作 100ms 内给出视觉反馈
- **状态可见**: 语音状态（听/想/说）始终通过颜色+文字+动画三重提示
- **容错设计**: 识别错误、网络异常均有友好提示和重试入口
- **单手操作**: 核心交互（语音按钮）位于屏幕底部中央，拇指可达

---

## 10. 技术难点与风险

### 10.1 风险评估矩阵

| 风险 | 概率 | 影响 | 应对方案 |
|------|------|------|----------|
| iOS Safari 语音识别兼容性差 | 高 | 高 | 能力检测 + 降级提示；首版目标浏览器定为 Chrome/Edge |
| Coze 流式 API 格式变更 | 低 | 高 | 后端做协议适配层，隔离前端与 Coze 协议细节 |
| 端到端延迟过高 (>5s) | 中 | 高 | 流式输出 + 按句 TTS 分段播放 + 动画缓解等待焦虑 |
| 车内噪音导致识别率低 | 中 | 中 | 提示用户在安静环境使用；后续考虑接入降噪算法 |
| 麦克风权限获取失败 | 中 | 中 | 首次进入主动请求；失败时给出明确引导 |
| localStorage 容量不足 | 低 | 低 | 限制保留最近 50 条对话，超出自动清理 |

### 10.2 技术难点详解

**难点 1: 流式 TTS 分段播放**

助手回复是逐字流式的，但 TTS 需要完整句子才能自然朗读。

解决方案：按标点（。！？）切分句子，每完成一句立即送 TTS 播放队列，实现"边生成边播报"。

**难点 2: 语音状态机管理**

四个状态（idle/listening/processing/speaking）相互切换，容易出现非法跳转或状态卡死。

解决方案：使用 `useReducer` 实现严格状态机，定义合法转换表，禁止非法跳转。

**难点 3: SSE 流式解析**

Coze Bot API 的 SSE 响应有特定格式，需要正确解析 event/data 字段。

解决方案：后端统一解析 Coze 协议，向前端输出简化的纯文本 SSE 流，隔离协议复杂度。

---

## 11. 非功能性需求

| 维度 | 要求 |
|------|------|
| 性能 | 首屏加载 < 3s (4G 网络)；语音识别响应 < 500ms |
| 兼容性 | Chrome 90+, Edge 90+, Safari 15+ (语音识别能力检测) |
| 安全 | API Key 仅存服务端；HTTPS 强制；无敏感信息泄露 |
| 可访问性 | 支持键盘操作；ARIA 标签；高对比度配色 |
| 离线 | PWA 静态资源缓存；API 请求 network-only |

---

## 12. 迭代计划

### v1.0 — MVP（当前）

- 语音输入 + 智能对话 + 语音播报
- 对话界面 + 流式渲染
- 对话历史持久化
- 基础设置页

### v1.1 — 体验增强

- 唤醒词支持（需原生能力或第三方 SDK）
- 多轮对话优化（上下文摘要压缩）
- 对话导出 / 分享

### v1.2 — 跨平台

- Capacitor 打包 iOS / Android
- 原生麦克风权限管理
- 推送通知

### v2.0 — 能力扩展

- 用户账号体系（Supabase Auth）
- 跨设备同步对话历史
- 车辆信息集成（需 OBD 硬件配合）
- 多语言支持

---

## 13. 待确认问题

| # | 问题 | 建议 | 状态 |
|---|------|------|------|
| 1 | Coze 智能体是否已创建？Bot ID 和 API Token 是否就绪？ | 没有的话先搭前端，用 mock 数据 | 待确认 |
| 2 | 首版交互方式：点击切换 vs 按住说话？ | 建议"点击切换"，驾驶场景单手更方便 | 待确认 |
| 3 | 助手人设/角色定位？（幽默副驾 / 专业助手 / 其他） | 影响 system prompt 和 UI 文案 | 待确认 |
| 4 | 视觉风格偏好？（深色科技 / 浅色简约 / 仪表盘风） | 建议深色主题，减少车内屏幕眩光 | 待确认 |
| 5 | 是否需要对话历史持久化？ | 建议首版就做，用 localStorage | 待确认 |

---

## 附录 A: 项目目录结构

```
src/
├── app/
│   ├── layout.tsx                  # 根布局
│   ├── page.tsx                    # 对话主页
│   ├── settings/
│   │   └── page.tsx                # 设置页
│   └── api/
│       └── chat/
│           └── route.ts            # Coze 代理接口
├── components/
│   ├── chat/
│   │   ├── chat-view.tsx           # 对话视图
│   │   ├── message-bubble.tsx      # 消息气泡
│   │   ├── streaming-text.tsx      # 流式文字
│   │   └── empty-state.tsx         # 空状态引导
│   ├── voice/
│   │   ├── voice-panel.tsx         # 语音交互区
│   │   ├── voice-button.tsx        # 语音按钮
│   │   ├── voice-waveform.tsx      # 波形动画
│   │   └── transcript-preview.tsx  # 实时识别预览
│   └── ui/                         # shadcn/ui 基础组件
├── hooks/
│   ├── use-voice-recognition.ts    # 语音识别
│   ├── use-chat.ts                 # 对话管理
│   ├── use-tts.ts                  # 语音播报
│   ├── use-conversation.ts         # 会话持久化
│   └── use-settings.ts            # 设置管理
├── lib/
│   ├── types.ts                    # 数据结构定义
│   ├── constants.ts                # 常量配置
│   └── utils.ts                    # 工具函数
└── styles/
    └── globals.css                 # 全局样式
```
