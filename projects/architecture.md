# Architecture — 拖拖语音助手

> 本文档是拖拖项目的架构设计指南，定义技术栈、目录结构、模块职责、数据流与扩展点。所有代码实现必须遵循本文档的架构约束。

---

## 1. 架构概览

### 1.1 架构风格

采用 **分层 + 功能模块化** 的混合架构：

- **纵向分层**：表现层（UI）→ 业务逻辑层（Hooks）→ 服务层（API/语音引擎）→ 基础设施层（存储/工具）
- **横向模块化**：按功能域（语音、对话、设置）划分模块，模块间通过 Hook 接口通信

### 1.2 系统架构图

```mermaid
graph TB
    subgraph Presentation["表现层 (Components)"]
        Page[page.tsx<br/>对话主页]
        Settings[settings/page.tsx<br/>设置页]
        ChatView[chat-view.tsx]
        VoicePanel[voice-panel.tsx]
        MessageBubble[message-bubble.tsx]
        VoiceButton[voice-button.tsx]
        VoiceWaveform[voice-waveform.tsx]
    end

    subgraph Business["业务逻辑层 (Hooks)"]
        UseChat[useChat<br/>对话编排器]
        UseVoice[useVoiceRecognition<br/>语音识别]
        UseTTS[useTTS<br/>语音播报]
        UseConversation[useConversation<br/>会话管理]
        UseSettings[useSettings<br/>设置管理]
    end

    subgraph Service["服务层 (Services)"]
        ChatAPI[/api/chat<br/>Coze 代理]
        SpeechAPI[Web Speech API<br/>浏览器原生]
        SynthAPI[Speech Synthesis<br/>浏览器原生]
    end

    subgraph Infra["基础设施层 (Infrastructure)"]
        Storage[localStorage<br/>持久化]
        Types[types.ts<br/>类型定义]
        Constants[constants.ts<br/>常量配置]
        Utils[utils.ts<br/>工具函数]
    end

    subgraph External["外部服务"]
        Coze[Coze Bot API]
    end

    Page --> UseChat
    Page --> UseConversation
    Page --> UseSettings
    ChatView --> MessageBubble
    VoicePanel --> VoiceButton
    VoicePanel --> VoiceWaveform

    UseChat --> UseVoice
    UseChat --> UseTTS
    UseChat --> ChatAPI

    UseVoice --> SpeechAPI
    UseTTS --> SynthAPI
    ChatAPI --> Coze

    UseConversation --> Storage
    UseSettings --> Storage

    UseChat --> Types
    UseVoice --> Types
    UseTTS --> Types

    style Presentation fill:#0F1420,stroke:#00D4FF,color:#E8ECF4
    style Business fill:#151B2B,stroke:#00D4FF,color:#E8ECF4
    style Service fill:#1A2035,stroke:#00D4FF,color:#E8ECF4
    style Infra fill:#080B14,stroke:#1A2035,color:#7A8599
    style External fill:#080B14,stroke:#00D4FF,color:#00D4FF
```

### 1.3 核心设计原则

| 原则 | 说明 | 约束 |
|------|------|------|
| **单一职责** | 每个文件只做一件事 | 一个 Hook 一个文件，一个组件一个文件 |
| **依赖倒置** | 上层模块依赖抽象接口，不依赖具体实现 | 语音引擎通过 Hook 接口暴露，内部实现可替换 |
| **最小状态** | 状态只在需要的最小范围内存在 | 不引入全局状态管理库，Context 仅用于跨组件共享 |
| **协议隔离** | 外部 API 协议细节不泄露到前端 | `/api/chat` 统一输出纯文本 SSE，前端不感知 Coze 协议 |
| **渐进增强** | 核心功能先跑通，高级特性后续叠加 | PWA、离线缓存、多会话等作为增强功能，不阻塞 MVP |

---

## 2. 技术栈

| 层 | 技术 | 版本 | 理由 |
|----|------|------|------|
| 框架 | Next.js (App Router) | 16 | SSR/API Routes 一体化 |
| 核心 | React | 19 | 生态成熟，Server Components 支持 |
| 语言 | TypeScript | 5 | 类型安全，AI 代理友好 |
| 样式 | Tailwind CSS | 4 | 原子化 CSS，与 Design Token 体系配合 |
| 动画 | Framer Motion | 11+ | 声明式动画 API，状态驱动动画 |
| 图标 | Lucide React | latest | 与 shadcn/ui 生态一致 |
| 语音输入 | Web Speech API | 浏览器原生 | 零依赖 |
| 语音输出 | Web Speech Synthesis API | 浏览器原生 | 零依赖 |
| 包管理 | pnpm | latest | 快速、节省磁盘 |

**不引入的技术（MVP 阶段）：**

| 技术 | 不引入的理由 |
|------|-------------|
| Redux / Zustand / Jotai | 状态复杂度不够高，Context + useReducer 足够 |
| React Query / SWR | 只有一个 API 调用，手写 fetch + SSE 即可 |
| Axios | 原生 fetch 支持 SSE，不需要额外依赖 |
| i18n 库 | 首版仅中文 |
| 测试框架 | MVP 阶段手动验证，后续补充 |

---

## 3. 目录结构

```
src/
├── app/                          # Next.js App Router 页面
│   ├── layout.tsx                # 根布局：主题、字体、PWA meta
│   ├── page.tsx                  # 对话主页（核心页面）
│   ├── settings/
│   │   └── page.tsx              # 设置页
│   └── api/
│       └── chat/
│           └── route.ts          # Coze 代理接口（SSE）
│
├── components/                   # UI 组件（按功能域分组）
│   ├── chat/                     # 对话域组件
│   │   ├── chat-view.tsx         # 对话视图容器
│   │   ├── message-bubble.tsx    # 消息气泡
│   │   ├── streaming-text.tsx    # 流式文字渲染
│   │   └── empty-state.tsx       # 空状态引导
│   ├── voice/                    # 语音域组件
│   │   ├── voice-panel.tsx       # 语音交互区容器
│   │   ├── voice-button.tsx      # 语音按钮（核心交互）
│   │   ├── voice-waveform.tsx    # 波形动画（Canvas）
│   │   └── transcript-preview.tsx # 实时识别文字预览
│   ├── layout/                   # 布局组件
│   │   ├── header.tsx            # 顶部导航
│   │   └── status-bar.tsx        # 底部状态条
│   └── ui/                       # shadcn/ui 基础组件
│       ├── button.tsx
│       ├── icon.tsx
│       └── ...
│
├── hooks/                        # 自定义 Hooks（业务逻辑核心）
│   ├── use-chat.ts               # 对话编排器（协调语音/API/TTS）
│   ├── use-voice-recognition.ts  # 语音识别封装
│   ├── use-tts.ts                # 语音播报封装
│   ├── use-conversation.ts       # 会话持久化
│   └── use-settings.ts           # 设置管理
│
├── lib/                          # 基础设施
│   ├── types.ts                  # 全局类型定义
│   ├── constants.ts              # 常量配置
│   ├── utils.ts                  # 工具函数
│   └── storage.ts                # localStorage 封装
│
└── styles/
    └── globals.css               # 全局样式 + Design Tokens
```

### 3.1 目录规则

| 规则 | 说明 |
|------|------|
| 组件按功能域分组 | `components/chat/`、`components/voice/`、`components/layout/` |
| 一个文件一个导出 | 每个组件文件只导出一个默认组件 |
| Hook 文件以 `use-` 开头 | 如 `use-chat.ts`、`use-voice-recognition.ts` |
| 类型集中定义 | 所有共享类型在 `lib/types.ts`，组件内部类型可内联 |
| 常量集中管理 | 魔法数字、配置项放 `lib/constants.ts` |
| API 路由与页面同构 | `app/api/` 下的路由结构与 `app/` 页面结构平行 |

---

## 4. 模块设计

### 4.1 语音引擎模块

语音引擎模块封装浏览器原生语音 API，对外暴露统一的 Hook 接口。内部实现可替换（如未来切换为后端 ASR）。

#### useVoiceRecognition

```
┌─────────────────────────────────────────────────────┐
│  useVoiceRecognition()                               │
│                                                      │
│  输入: 无                                             │
│  输出: {                                             │
│    phase: VoicePhase,        // idle|listening|...   │
│    interimTranscript: string, // 实时临时文字         │
│    finalTranscript: string,   // 最终识别结果         │
│    volume: number,           // 0~1 麦克风音量        │
│    error: string | null,     // 错误信息              │
│    isSupported: boolean,     // 浏览器是否支持        │
│    start: () => void,        // 开始监听              │
│    stop: () => void,         // 停止监听              │
│  }                                                   │
│                                                      │
│  内部: SpeechRecognition 实例管理                     │
│        事件监听 (onresult/onaudiostart/onerror)       │
│        AudioContext 音量分析                          │
│        自动清理 (useEffect cleanup)                   │
└─────────────────────────────────────────────────────┘
```

**关键设计决策：**

- `finalTranscript` 在每次识别完成后重置为空，由调用方（useChat）负责消费并清空
- `volume` 通过 `AudioContext` + `AnalyserNode` 计算 RMS 音量，驱动波形动画
- 浏览器不支持时 `isSupported = false`，`start()` 为空操作，由 UI 层展示降级提示

#### useTTS

```
┌─────────────────────────────────────────────────────┐
│  useTTS()                                            │
│                                                      │
│  输入: settings (speechRate, speechPitch, voiceName) │
│  输出: {                                             │
│    isSpeaking: boolean,     // 是否正在播报           │
│    speak: (text: string) => void,  // 播报文本       │
│    stop: () => void,        // 停止播报              │
│  }                                                   │
│                                                      │
│  内部: SpeechSynthesis 实例管理                       │
│        按标点切分句子，逐句入队播放                    │
│        事件监听 (onstart/onend/onerror)               │
└─────────────────────────────────────────────────────┘
```

**关键设计决策：**

- 按标点（。！？.!?）切分句子，每句创建独立 `SpeechSynthesisUtterance`
- 句子按序入队，前一句 `onend` 触发后播放下一句
- `stop()` 调用 `speechSynthesis.cancel()` 清空队列

### 4.2 对话编排模块

`useChat` 是整个应用的核心编排器，协调语音输入、API 调用、TTS 播报的时序。

```
┌──────────────────────────────────────────────────────────┐
│  useChat()                                                │
│                                                           │
│  内部调用:                                                │
│    ├── useVoiceRecognition()  ← 语音输入                  │
│    ├── useTTS()               ← 语音播报                  │
│    └── fetch('/api/chat')     ← API 调用                  │
│                                                           │
│  输出: {                                                  │
│    messages: Message[],          // 消息列表               │
│    phase: VoicePhase,            // 当前语音状态           │
│    interimTranscript: string,    // 实时识别文字           │
│    volume: number,               // 麦克风音量             │
│    sendMessage: (text: string) => void,  // 发送文字消息   │
│    toggleVoice: () => void,      // 切换语音监听          │
│    retryMessage: (id: string) => void,   // 重试失败消息  │
│    clearConversation: () => void,        // 清空对话      │
│  }                                                        │
│                                                           │
│  状态机:                                                   │
│    idle → listening (toggleVoice)                         │
│    listening → processing (voice stop, finalTranscript)   │
│    processing → streaming (API response starts)           │
│    streaming → speaking (response done, autoSpeak=true)   │
│    streaming → idle (response done, autoSpeak=false)      │
│    speaking → idle (TTS done)                             │
│    speaking → listening (user interrupt + toggleVoice)    │
└──────────────────────────────────────────────────────────┘
```

**核心编排流程（伪代码）：**

```typescript
// useChat 内部核心逻辑
async function handleVoiceResult(transcript: string) {
  // 1. 添加用户消息
  const userMsg = createMessage('user', transcript);
  setMessages(prev => [...prev, userMsg]);

  // 2. 创建助手消息占位
  const assistantMsg = createMessage('assistant', '');
  assistantMsg.status = 'streaming';
  setMessages(prev => [...prev, assistantMsg]);

  // 3. 调用 API（流式）
  const response = await fetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({
      message: transcript,
      history: buildHistory(messages),
    }),
  });

  // 4. 读取 SSE 流，逐 chunk 更新助手消息
  const reader = response.body.getReader();
  let fullText = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decodeChunk(value);
    fullText += chunk;
    updateMessage(assistantMsg.id, { content: fullText });
  }

  // 5. 标记完成
  updateMessage(assistantMsg.id, { status: 'done' });

  // 6. 触发 TTS（如果 autoSpeak）
  if (settings.autoSpeak) {
    tts.speak(fullText);
  }
}
```

### 4.3 API 代理模块

`/api/chat` 是唯一的后端接口，职责是代理 Coze Bot API，隔离协议细节。

```
┌──────────────────────────────────────────────────────────┐
│  POST /api/chat                                           │
│                                                           │
│  Request:                                                 │
│    {                                                      │
│      message: string,        // 用户消息文本              │
│      history: { role, content }[]  // 对话历史（最近10轮） │
│    }                                                        │
│                                                           │
│  Response: SSE (text/event-stream)                        │
│    data: {"text": "你"}                                   │
│    data: {"text": "好"}                                   │
│    data: {"text": "，"}                                   │
│    data: {"text": "我是拖拖"}                             │
│    data: [DONE]                                           │
│                                                           │
│  内部流程:                                                │
│    1. 参数校验                                            │
│    2. 构造 Coze 请求（注入 API Token、Bot ID）             │
│    3. 调用 Coze Bot API (stream=true)                     │
│    4. 解析 Coze SSE 协议 → 提取纯文本 chunk               │
│    5. 重新封装为简化 SSE 格式透传给前端                    │
└──────────────────────────────────────────────────────────┘
```

**关键设计决策：**

- 前端**不直接调用 Coze API**，API Token 仅存在服务端环境变量
- Coze 的 SSE 协议细节（event 类型、JSON 结构）在 `/api/chat` 内部解析，前端只接收 `data: {"text": "..."}` 格式
- 错误统一封装为 `data: {"error": "..."}` 格式

### 4.4 持久化模块

```
┌──────────────────────────────────────────────────────────┐
│  storage.ts                                               │
│                                                           │
│  职责: localStorage 的类型安全封装                          │
│                                                           │
│  接口:                                                    │
│    storage.getConversation(): Conversation | null         │
│    storage.setConversation(conv: Conversation): void      │
│    storage.getSettings(): AppSettings                     │
│    storage.setSettings(settings: AppSettings): void       │
│    storage.clear(): void                                  │
│                                                           │
│  约束:                                                    │
│    - 所有 key 以 'tuotuo:' 前缀                           │
│    - JSON 序列化/反序列化内置 try-catch                    │
│    - 读取失败返回默认值，不抛异常                          │
└──────────────────────────────────────────────────────────┘
```

### 4.5 会话管理模块

```
┌──────────────────────────────────────────────────────────┐
│  useConversation()                                        │
│                                                           │
│  职责: 管理对话历史的 CRUD + 持久化                        │
│                                                           │
│  输出: {                                                  │
│    conversation: Conversation,   // 当前会话               │
│    addMessage: (msg: Message) => void,                    │
│    updateMessage: (id: string, patch: Partial<Message>) => void, │
│    clearMessages: () => void,                             │
│  }                                                        │
│                                                           │
│  内部:                                                    │
│    - 初始化时从 localStorage 读取                         │
│    - 每次消息变更时自动持久化（debounce 500ms）            │
│    - 消息超过 50 条时自动截断旧消息                        │
└──────────────────────────────────────────────────────────┘
```

---

## 5. 数据流

### 5.1 语音对话数据流（主流程）

```mermaid
sequenceDiagram
    participant User as 用户
    participant VP as VoicePanel<br/>(UI)
    participant UC as useChat<br/>(编排器)
    participant VR as useVoiceRecognition<br/>(ASR)
    participant TTS as useTTS<br/>(TTS)
    participant API as /api/chat<br/>(代理)
    participant Coze as Coze Bot API

    User->>VP: 点击语音按钮
    VP->>UC: toggleVoice()
    UC->>VR: start()
    VR-->>UC: phase='listening', volume, interimTranscript

    User->>VP: 再次点击
    VP->>UC: toggleVoice()
    UC->>VR: stop()
    VR-->>UC: finalTranscript

    UC->>UC: addMessage(user, transcript)
    UC->>UC: addMessage(assistant, '') status=streaming
    UC->>API: POST /api/chat {message, history}
    API->>Coze: 转发请求 (stream=true)

    loop SSE 流式响应
        Coze-->>API: Coze SSE chunk
        API->>API: 解析 Coze 协议 → 提取纯文本
        API-->>UC: data: {"text": "..."}
        UC->>UC: updateMessage(assistant, content+=chunk)
    end

    API-->>UC: data: [DONE]
    UC->>UC: updateMessage(assistant, status='done')

    alt autoSpeak = true
        UC->>TTS: speak(fullText)
        TTS-->>UC: isSpeaking=true
        TTS-->>UC: isSpeaking=false (播报完成)
    end

    UC->>UC: phase='idle'
```

### 5.2 状态管理数据流

```mermaid
graph LR
    subgraph GlobalState["全局状态 (Context)"]
        Settings[AppSettings<br/>autoSpeak, speechRate...]
    end

    subgraph HookState["Hook 状态 (内部)"]
        VoiceState[VoicePhase<br/>interimTranscript<br/>volume]
        ChatState[messages[]<br/>streaming buffer]
        ConvState[conversation<br/>metadata]
    end

    subgraph ComponentState["组件状态 (useState)"]
        UIState[scrollPosition<br/>isAtBottom<br/>pressedState]
    end

    subgraph Persistence["持久化 (localStorage)"]
        LS1["tuotuo:conversation"]
        LS2["tuotuo:settings"]
    end

    Settings --> UC[useChat]
    ConvState --> UC
    VoiceState --> UC
    ChatState --> UC

    UC --> VoiceState
    UC --> ChatState

    ConvState <-->|debounce 500ms| LS1
    Settings <-->|即时| LS2

    style GlobalState fill:#151B2B,stroke:#00D4FF,color:#E8ECF4
    style HookState fill:#0F1420,stroke:#00D4FF,color:#E8ECF4
    style ComponentState fill:#0F1420,stroke:#1A2035,color:#7A8599
    style Persistence fill:#080B14,stroke:#1A2035,color:#7A8599
```

### 5.3 状态分层策略

| 层级 | 存储方式 | 内容 | 生命周期 |
|------|----------|------|----------|
| 全局状态 | React Context | AppSettings（语音参数） | 页面生命周期 |
| 模块状态 | Hook 内部 useState/useReducer | messages[]、voicePhase、interimTranscript | 页面生命周期 |
| 组件状态 | 组件内 useState | scrollPosition、isPressed、hoverState | 组件挂载周期 |
| 持久化 | localStorage | conversation、settings | 跨会话 |

**为什么不引入外部状态管理库：**

1. MVP 阶段状态结构简单，Context + useReducer 足够
2. 减少依赖项，降低构建体积和复杂度
3. AI 代理更容易理解 React 原生模式
4. 如果后续状态复杂度增长，可平滑迁移到 Zustand（接口相似）

---

## 6. 接口定义

### 6.1 类型定义（lib/types.ts）

```typescript
// ─── 语音状态 ───
export type VoicePhase = 'idle' | 'listening' | 'processing' | 'speaking';

export interface VoiceState {
  phase: VoicePhase;
  interimTranscript: string;
  volume: number;
  error: string | null;
}

// ─── 对话消息 ───
export type MessageRole = 'user' | 'assistant';
export type MessageStatus = 'pending' | 'streaming' | 'done' | 'error';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  status: MessageStatus;
}

// ─── 对话会话 ───
export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

// ─── 应用设置 ───
export interface AppSettings {
  autoSpeak: boolean;
  speechRate: number;
  speechPitch: number;
  voiceName: string;
}

// ─── API 请求/响应 ───
export interface ChatRequest {
  message: string;
  history: { role: MessageRole; content: string }[];
}

export interface ChatSSEChunk {
  text?: string;
  error?: string;
  done?: boolean;
}
```

### 6.2 常量定义（lib/constants.ts）

```typescript
export const MAX_HISTORY_ROUNDS = 10;      // 传递给 Coze 的最大对话轮数
export const MAX_MESSAGES = 50;            // localStorage 保留的最大消息数
export const PERSIST_DEBOUNCE_MS = 500;    // 持久化防抖间隔
export const STORAGE_PREFIX = 'tuotuo:';   // localStorage key 前缀

export const DEFAULT_SETTINGS: AppSettings = {
  autoSpeak: true,
  speechRate: 1.0,
  speechPitch: 1.0,
  voiceName: '',
};

export const COZE_API_BASE = 'https://api.coze.com';
```

---

## 7. 组件通信模式

### 7.1 Props 下传，Events 上报

```
                    ┌─────────────┐
                    │  page.tsx   │
                    │  (编排层)    │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │ Header   │ │ ChatView │ │ VoicePanel│
        └──────────┘ └────┬─────┘ └────┬─────┘
                          │            │
                     props ↓       props ↓
                          │            │
                    ┌─────┴─────┐ ┌───┴──────┐
                    │ Message   │ │ Voice    │
                    │ Bubble    │ │ Button   │
                    └───────────┘ └──────────┘
```

- **父组件**通过 `useChat` Hook 获取状态，通过 props 下发给子组件
- **子组件**通过回调函数（`onClick`、`onScroll` 等）向上事件
- **不跨层级传递 props**，超过 2 层级的数据通过 Context 或提升到父级

### 7.2 Context 使用范围

仅 `AppSettings` 使用 Context（因为设置页和主页都需要读写）：

```typescript
// app/providers.tsx
'use client';

export function AppProviders({ children }) {
  const settings = useSettings();
  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
}
```

其他状态（messages、voiceState）通过 `useChat` Hook 在 `page.tsx` 中统一管理，通过 props 下发。

---

## 8. 错误处理策略

### 8.1 错误分类

| 类别 | 来源 | 处理方式 |
|------|------|----------|
| 语音识别错误 | Web Speech API | `useVoiceRecognition` 内部捕获，设置 `error` 状态，UI 展示提示 |
| 网络错误 | fetch /api/chat | `useChat` 内部捕获，标记消息 `status='error'`，提供重试按钮 |
| Coze API 错误 | 后端代理 | `/api/chat` 返回 `data: {"error": "..."}` 格式，前端展示 |
| TTS 错误 | Speech Synthesis | `useTTS` 内部捕获，静默降级（不影响对话流程） |
| 存储错误 | localStorage | `storage.ts` 内部 try-catch，读取失败返回默认值 |

### 8.2 错误边界

```typescript
// app/layout.tsx
<ErrorBoundary fallback={<ErrorScreen />}>
  <AppProviders>
    {children}
  </AppProviders>
</ErrorBoundary>
```

- 全局 ErrorBoundary 捕获未处理的渲染错误
- API 错误不触发 ErrorBoundary，由组件内部处理

---

## 9. 扩展点设计

### 9.1 语音引擎替换

当前使用 Web Speech API，未来可能需要替换为后端 ASR（提升兼容性）。

```
当前:  useVoiceRecognition → Web Speech API (浏览器)
未来:  useVoiceRecognition → MediaRecorder + /api/asr (后端)

接口不变，仅内部实现替换。UI 层零改动。
```

### 9.2 多会话支持

当前仅支持单会话。扩展路径：

```
当前:  useConversation → 单个 Conversation → localStorage
未来:  useConversation → Conversation[] → Supabase

新增 useConversationList Hook，管理会话列表。
现有 useConversation 保持不变，作为"当前活跃会话"。
```

### 9.3 用户账号体系

```
当前:  无账号，数据存 localStorage
未来:  Supabase Auth → 数据迁移到云端

扩展点:
- storage.ts 抽象为 interface，可切换 localStorage / Supabase 实现
- useConversation 注入 storage 实现，不关心底层存储
```

### 9.4 原生 App 封装

```
当前:  PWA (浏览器)
未来:  Capacitor 封装 → iOS / Android

扩展点:
- 语音引擎 Hook 可检测 Capacitor 环境，切换为原生插件
- UI 组件零改动（React 代码复用）
- 仅需添加 Capacitor 配置 + 原生权限插件
```

---

## 10. 性能约束

| 指标 | 目标 | 策略 |
|------|------|------|
| 首屏加载 | < 3s (4G) | Next.js 自动代码分割；字体 `display: swap` |
| 语音识别延迟 | < 500ms | Web Speech API 原生，无额外网络开销 |
| 消息渲染 | 60fps | 虚拟滚动（消息 >50 条时启用） |
| 波形动画 | 60fps | Canvas + requestAnimationFrame |
| 持久化写入 | 不阻塞 UI | debounce 500ms + 异步写入 |
| 包体积 | < 200KB (gzip) | 不引入重型依赖；图标 tree-shaking |

---

## 11. 环境变量

| 变量名 | 用途 | 作用域 |
|--------|------|--------|
| `COZE_API_TOKEN` | Coze Bot API 访问令牌 | 仅服务端（API Routes） |
| `COZE_BOT_ID` | Coze Bot ID | 仅服务端（API Routes） |

**安全约束：**

- 这两个变量**绝不能**暴露给客户端（不加 `NEXT_PUBLIC_` 前缀）
- 仅在 `app/api/chat/route.ts` 中通过 `process.env` 读取
- 部署时通过环境变量注入，不写入代码或 `.env` 提交到 git

---

## 12. AGENTS.md 导航索引

> 以下内容同步写入 AGENTS.md，帮助 AI 代理快速定位代码。

| 我想... | 去哪里 |
|---------|--------|
| 修改对话界面布局 | `src/app/page.tsx` + `src/components/chat/` |
| 修改语音按钮样式/交互 | `src/components/voice/voice-button.tsx` |
| 修改语音识别逻辑 | `src/hooks/use-voice-recognition.ts` |
| 修改 TTS 播报逻辑 | `src/hooks/use-tts.ts` |
| 修改对话编排流程 | `src/hooks/use-chat.ts` |
| 修改 Coze 对接逻辑 | `src/app/api/chat/route.ts` |
| 修改数据模型 | `src/lib/types.ts` |
| 修改配置常量 | `src/lib/constants.ts` |
| 修改 Design Tokens | `src/styles/globals.css` |
| 修改设置页 | `src/app/settings/page.tsx` |
