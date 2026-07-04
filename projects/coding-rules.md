# Coding Rules — 拖拖语音助手

> 本文档是拖拖项目的编码规范，所有代码实现必须遵循本文档中定义的命名规范、异常处理策略、日志规范、模块开发建议与性能安全约束。

---

## 1. 代码风格

### 1.1 命名规范

#### 通用规则

| 类型 | 规范 | 示例 |
|------|------|------|
| 文件名 | `kebab-case`（短横线分隔） | `use-chat.ts`, `voice-button.tsx` |
| 组件名 | `PascalCase` | `VoiceButton`, `MessageBubble` |
| Hook 名 | `camelCase`，以 `use` 开头 | `useChat`, `useVoiceRecognition` |
| 函数名 | `camelCase` | `sendMessage`, `handleVoiceResult` |
| 变量名 | `camelCase` | `interimTranscript`, `isSpeaking` |
| 常量名 | `UPPER_SNAKE_CASE` | `MAX_HISTORY_ROUNDS`, `STORAGE_PREFIX` |
| 类型/接口 | `PascalCase` | `Message`, `VoicePhase`, `AppSettings` |
| 枚举值 | `PascalCase` 或 `UPPER_SNAKE_CASE` | `'listening'`, `'processing'` |
| CSS 类名 | Tailwind 原子类优先；自定义类用 `kebab-case` | `voice-button`, `waveform-bar` |

#### 语义命名规则

```typescript
// ✅ 布尔值：is/has/can/should 前缀
const isSpeaking = true;
const hasError = false;
const canRetry = true;

// ✅ 事件处理：handle 前缀（组件事件）/ on 前缀（Props 回调）
const handleClick = () => { ... };         // 组件内部
interface Props { onClick: () => void }    // Props 接口

// ✅ 异步函数：动词开头，语义清晰
const fetchChatResponse = async () => { ... };
const saveConversation = async () => { ... };

// ❌ 禁止
const data = ...;           // 含义不明
const temp = ...;           // 临时变量也要有意义
const flag = true;          // 用 isXxx 替代
```

### 1.2 文件与目录结构

#### 文件组织规则

| 规则 | 说明 |
|------|------|
| 一个文件一个默认导出 | 每个组件/Hook 文件只导出一个主要实体 |
| 类型导出放顶部 | `export type` / `export interface` 放在文件顶部 import 之后 |
| 辅助函数不导出 | 文件内部使用的辅助函数不加 `export` |
| 工具函数集中管理 | 通用工具放 `lib/utils.ts`，不分散在各模块 |
| 常量集中管理 | 配置项、阈值放 `lib/constants.ts` |

#### 文件内部顺序

```typescript
// 1. 类型导入
import type { Message, VoicePhase } from '@/lib/types';

// 2. 模块导入
import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';

// 3. 内部导入
import { useVoiceRecognition } from './use-voice-recognition';
import { useTTS } from './use-tts';
import { STORAGE_PREFIX, MAX_MESSAGES } from '@/lib/constants';

// 4. 类型定义（仅组件内部使用的类型）
interface InternalState { ... }

// 5. 常量（仅本文件使用）
const ANIMATION_DURATION = 0.2;

// 6. 辅助函数
function formatTimestamp(ts: number): string { ... }

// 7. 主组件/Hook 导出
export default function VoiceButton(props: Props) { ... }
```

### 1.3 注释规范

#### 何时写注释

| 场景 | 要求 |
|------|------|
| 模块/Hook 顶部 | **必须**写 JSDoc，说明职责、输入、输出 |
| 复杂业务逻辑 | **必须**写行内注释，解释"为什么"而非"做什么" |
| 简单代码 | **不写**注释，代码本身即文档 |
| TODO/FIXME | **必须**附带负责人和日期 |
| 魔法数字 | **必须**注释说明含义，或提取为命名常量 |

#### 注释格式

```typescript
/**
 * 对话编排器 — 协调 ASR → API → TTS 的完整对话流程
 *
 * 内部调用 useVoiceRecognition（语音输入）和 useTTS（语音播报），
 * 通过 /api/chat 与 Coze 智能体通信，管理消息列表和语音状态机。
 *
 * @returns {ChatResult} 对话状态与操作方法
 */
export function useChat(): ChatResult {
  // 状态机：只允许合法的状态跳转
  // idle → listening → processing → speaking → idle
  const transitionPhase = (next: VoicePhase) => {
    if (!isValidTransition(phase, next)) {
      console.warn(`[useChat] Invalid transition: ${phase} → ${next}`);
      return;
    }
    setPhase(next);
  };

  // TODO(2025-06-30): 实现对话历史截断策略，当前简单保留最近 10 轮
  const buildHistory = () => { ... };
}
```

### 1.4 常量与配置管理

#### 常量分类

```typescript
// lib/constants.ts

// ─── 业务阈值 ───
export const MAX_HISTORY_ROUNDS = 10;      // 传递给 Coze 的最大对话轮数
export const MAX_MESSAGES = 50;            // localStorage 保留的最大消息数
export const PERSIST_DEBOUNCE_MS = 500;    // 持久化防抖间隔

// ─── 存储 ───
export const STORAGE_PREFIX = 'tuotuo:';   // localStorage key 前缀

// ─── API ───
export const COZE_API_BASE = 'https://api.coze.com';

// ─── 动画 ───
export const ANIMATION = {
  messageEnter: { duration: 0.2, ease: [0, 0, 0.2, 1] as const },
  buttonPress: { stiffness: 300, damping: 20 },
  breathe: { duration: 2, repeat: Infinity },
} as const;

// ─── 默认值 ───
export const DEFAULT_SETTINGS: AppSettings = {
  autoSpeak: true,
  speechRate: 1.0,
  speechPitch: 1.0,
  voiceName: '',
};
```

#### 配置规则

| 规则 | 说明 |
|------|------|
| 禁止魔法数字 | `if (messages.length > 50)` → `if (messages.length > MAX_MESSAGES)` |
| 环境变量不硬编码 | API Token 通过 `process.env` 读取，不写入代码 |
| 动画参数常量化 | 时长、缓动曲线放 `ANIMATION` 常量对象 |
| 配置集中管理 | 所有可调参数放 `constants.ts`，不散落在组件中 |

---

## 2. 异常处理

### 2.1 异常处理原则

| 原则 | 说明 |
|------|------|
| 分层捕获 | 每层模块只处理自己能力范围内的异常，无法处理则向上抛出 |
| 永不崩溃 | 任何模块的异常不应导致整个应用白屏 |
| 优雅降级 | 功能不可用时给出友好提示，而非报错 |
| 可追踪 | 所有异常必须记录日志，包含上下文信息 |

### 2.2 各模块异常捕获策略

#### 语音识别模块（useVoiceRecognition）

```typescript
// 异常场景：浏览器不支持、权限拒绝、识别超时、网络错误
export function useVoiceRecognition(): VoiceRecognitionResult {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    // 降级：浏览器不支持
    if (!SpeechRecognition) {
      setError('当前浏览器不支持语音识别，请使用 Chrome 或 Edge');
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const errorMessages: Record<string, string> = {
        'not-allowed': '麦克风权限被拒绝，请在浏览器设置中允许访问麦克风',
        'no-speech': '未检测到语音，请重试',
        'network': '网络连接异常，语音识别失败',
        'aborted': '语音识别已取消',
      };
      const msg = errorMessages[event.error] ?? `语音识别错误: ${event.error}`;
      setError(msg);
      console.error(`[ASR] Error: ${event.error}`, event);
    };

    // ...
  }, []);

  return { /* ... */, error };
}
```

#### TTS 模块（useTTS）

```typescript
// 异常场景：无可用语音、播报中断、浏览器限制
export function useTTS(): TTSResult {
  const speak = useCallback((text: string) => {
    try {
      const utterance = new SpeechSynthesisUtterance(text);

      utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
        // TTS 错误静默降级，不影响对话流程
        console.warn(`[TTS] Playback error: ${event.error}`);
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      // SpeechSynthesis 可能在不支持的环境中抛出异常
      console.warn('[TTS] Failed to initialize:', err);
      setIsSpeaking(false);
    }
  }, []);
}
```

#### API 代理模块（/api/chat）

```typescript
// 异常场景：Coze API 超时、Token 无效、网络错误、参数错误
export async function POST(req: Request) {
  try {
    const body = await req.json();

    // 参数校验
    if (!body.message || typeof body.message !== 'string') {
      return Response.json(
        { error: '消息内容不能为空' },
        { status: 400 }
      );
    }

    // 环境变量校验
    if (!process.env.COZE_API_TOKEN || !process.env.COZE_BOT_ID) {
      console.error('[API] Missing COZE_API_TOKEN or COZE_BOT_ID');
      return sseError('服务配置错误，请联系管理员');
    }

    // 调用 Coze API
    const cozeResponse = await fetch(`${COZE_API_BASE}/v3/bot_chat`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.COZE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ /* ... */ }),
      signal: AbortSignal.timeout(30_000), // 30s 超时
    });

    if (!cozeResponse.ok) {
      const errText = await cozeResponse.text();
      console.error(`[API] Coze error: ${cozeResponse.status}`, errText);
      return sseError(`智能体响应失败 (${cozeResponse.status})`);
    }

    // 流式透传...
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[API] Unexpected error:', message);
    return sseError('服务异常，请稍后重试');
  }
}

// SSE 错误响应辅助函数
function sseError(message: string): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`));
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream' },
  });
}
```

#### 前端 API 调用（useChat）

```typescript
// 异常场景：网络断开、超时、SSE 解析错误
async function callChatAPI(message: string, history: HistoryItem[]): AsyncGenerator<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60_000); // 60s 超时

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    // 解析 SSE 流
    yield* parseSSEStream(response.body);
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('请求超时，请检查网络后重试');
    }
    throw err;
  }
}
```

#### 存储模块（storage.ts）

```typescript
// 异常场景：localStorage 满、JSON 解析失败、隐私模式限制
export const storage = {
  getConversation(): Conversation | null {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}conversation`);
      if (!raw) return null;
      return JSON.parse(raw) as Conversation;
    } catch (err) {
      console.warn('[Storage] Failed to read conversation:', err);
      return null; // 降级：返回 null，使用默认空会话
    }
  },

  setConversation(conv: Conversation): void {
    try {
      const json = JSON.stringify(conv);
      localStorage.setItem(`${STORAGE_PREFIX}conversation`, json);
    } catch (err) {
      // localStorage 满或隐私模式
      console.warn('[Storage] Failed to save conversation:', err);
      // 降级：尝试清理旧数据后重试
      try {
        localStorage.removeItem(`${STORAGE_PREFIX}conversation`);
        const trimmed = { ...conv, messages: conv.messages.slice(-20) };
        localStorage.setItem(`${STORAGE_PREFIX}conversation`, JSON.stringify(trimmed));
      } catch {
        console.error('[Storage] Failed even after cleanup');
      }
    }
  },
};
```

### 2.3 全局错误边界

```typescript
// components/error-boundary.tsx
'use client';

import { Component, type ReactNode } from 'react';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[ErrorBoundary] Uncaught error:', error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback ?? <ErrorScreen onRetry={() => this.setState({ hasError: false })} />;
    }
    return this.props.children;
  }
}
```

### 2.4 异常处理速查表

| 模块 | 异常类型 | 处理方式 | 用户感知 |
|------|----------|----------|----------|
| ASR | 浏览器不支持 | 设置 `error` 状态 | 提示"请使用 Chrome" |
| ASR | 权限拒绝 | 设置 `error` 状态 | 提示"请允许麦克风权限" |
| ASR | 网络错误 | 设置 `error` 状态 | 提示"网络异常" |
| TTS | 播报失败 | 静默降级 | 无感知（不阻塞对话） |
| API | 超时 | 标记消息 `error` | 显示"请求超时" + 重试按钮 |
| API | 服务端错误 | 标记消息 `error` | 显示错误信息 + 重试按钮 |
| Storage | 读写失败 | try-catch + 降级 | 无感知（对话仍在内存中） |
| 渲染 | 未捕获异常 | ErrorBoundary | 显示错误页面 + 刷新按钮 |

---

## 3. 日志规范

### 3.1 日志等级

| 等级 | 用途 | 生产环境 | 示例 |
|------|------|----------|------|
| `error` | 需要立即关注的错误 | ✅ 输出 | `[ASR] Error: not-allowed` |
| `warn` | 潜在问题，功能降级 | ✅ 输出 | `[TTS] Playback error, falling back` |
| `info` | 关键业务流程节点 | ❌ 不输出 | `[Chat] Message sent, waiting response` |
| `debug` | 开发调试信息 | ❌ 不输出 | `[Voice] volume: 0.42, phase: listening` |

### 3.2 日志格式

```
[模块名] 描述信息 [: 上下文数据]
```

```typescript
// ✅ 正确格式
console.error('[ASR] Error:', event.error, event);
console.warn('[TTS] No voice available, using default');
console.info('[Chat] Stream completed, total chunks:', chunkCount);
console.debug('[Voice] Volume update:', volume);

// ❌ 禁止格式
console.log('error happened');           // 无模块标识
console.log(err);                         // 无上下文
console.log('============');             // 无意义分隔符
console.log(data);                        // 无描述
```

### 3.3 模块日志标识

| 模块 | 标识 | 示例 |
|------|------|------|
| 语音识别 | `[ASR]` | `[ASR] Started listening` |
| 语音播报 | `[TTS]` | `[TTS] Speaking: 3 sentences queued` |
| 对话编排 | `[Chat]` | `[Chat] Message sent, phase: processing` |
| API 代理 | `[API]` | `[API] Coze response: 200, stream started` |
| 存储 | `[Storage]` | `[Storage] Conversation saved, 12 messages` |
| 设置 | `[Settings]` | `[Settings] Updated: autoSpeak=false` |
| 错误边界 | `[ErrorBoundary]` | `[ErrorBoundary] Uncaught error in ChatView` |

### 3.4 日志工具函数

```typescript
// lib/logger.ts

const LOG_LEVELS = { error: 0, warn: 1, info: 2, debug: 3 } as const;
type LogLevel = keyof typeof LOG_LEVELS;

// 生产环境默认 warn，开发环境默认 debug
const CURRENT_LEVEL: LogLevel = process.env.NODE_ENV === 'production' ? 'warn' : 'debug';

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] <= LOG_LEVELS[CURRENT_LEVEL];
}

export const logger = {
  error(module: string, message: string, data?: unknown): void {
    if (shouldLog('error')) {
      console.error(`[${module}] ${message}`, data ?? '');
    }
  },

  warn(module: string, message: string, data?: unknown): void {
    if (shouldLog('warn')) {
      console.warn(`[${module}] ${message}`, data ?? '');
    }
  },

  info(module: string, message: string, data?: unknown): void {
    if (shouldLog('info')) {
      console.info(`[${module}] ${message}`, data ?? '');
    }
  },

  debug(module: string, message: string, data?: unknown): void {
    if (shouldLog('debug')) {
      console.debug(`[${module}] ${message}`, data ?? '');
    }
  },
};

// 使用示例
// logger.error('ASR', 'Recognition failed', { error: event.error });
// logger.info('Chat', 'Stream completed', { chunks: 42, duration: 3200 });
```

### 3.5 日志规则

| 规则 | 说明 |
|------|------|
| 不输出敏感信息 | 禁止输出 API Token、用户语音原始数据 |
| 错误日志带上下文 | `console.error` 必须包含错误对象和模块标识 |
| 不在循环中打日志 | 波形动画 60fps 的 volume 更新不打 `debug` 日志 |
| 生产环境只输出 warn+ | 通过 `logger` 工具函数控制，不直接 `console.log` |
| 异常必须记录 | 所有 `catch` 块中必须有 `console.error` 或 `console.warn` |

---

## 4. 模块开发规范

### 4.1 UI 组件模块

#### 组件开发规则

| 规则 | 说明 |
|------|------|
| 使用函数组件 | 不使用 Class Component |
| Props 类型显式定义 | 必须定义 `interface Props`，不使用 `any` |
| 默认导出 | 每个组件文件一个 `export default` |
| `'use client'` 标注 | 使用 Hook/浏览器 API 的组件必须在顶部标注 |
| 样式使用 Tailwind | 不写内联 `style`，不使用 CSS Modules |

#### 组件模板

```typescript
'use client';

import type { VoicePhase } from '@/lib/types';
import { motion } from 'framer-motion';
import { Mic } from 'lucide-react';
import { ANIMATION } from '@/lib/constants';

interface VoiceButtonProps {
  phase: VoicePhase;
  onClick: () => void;
}

const phaseStyles: Record<VoicePhase, { bg: string; shadow: string }> = {
  idle: { bg: 'bg-bg-elevated', shadow: '' },
  listening: { bg: 'bg-white', shadow: 'shadow-[0_0_24px_rgba(0,212,255,0.3)]' },
  processing: { bg: 'bg-white', shadow: 'shadow-[0_0_24px_rgba(139,92,246,0.3)]' },
  speaking: { bg: 'bg-white', shadow: 'shadow-[0_0_24px_rgba(56,189,248,0.3)]' },
};

export default function VoiceButton({ phase, onClick }: VoiceButtonProps) {
  const style = phaseStyles[phase];

  return (
    <motion.button
      onClick={onClick}
      className={`w-[72px] h-[72px] rounded-full flex items-center justify-center ${style.bg} ${style.shadow}`}
      whileTap={{ scale: 0.92 }}
      transition={ANIMATION.buttonPress}
      aria-label={phase === 'idle' ? '点击开始对话' : '点击停止'}
    >
      <Mic size={24} className={phase === 'idle' ? 'text-text-secondary' : 'text-bg-base'} />
    </motion.button>
  );
}
```

### 4.2 动画模块

#### 动画开发规则

| 规则 | 说明 |
|------|------|
| 使用 Framer Motion | 组件动画统一使用 Framer Motion，不手写 CSS transition |
| 参数常量化 | 动画时长、缓动曲线放 `ANIMATION` 常量 |
| 只用 transform/opacity | 不动画 `width`/`height`/`left`/`top` |
| Canvas 用 rAF | 波形动画使用 `requestAnimationFrame`，不用 `setInterval` |
| 尊重 prefers-reduced-motion | 检测系统设置，降级为淡入淡出 |
| 清理动画资源 | 组件卸载时取消 rAF、停止动画 |

#### 波形动画模板

```typescript
'use client';

import { useRef, useEffect } from 'react';
import type { VoicePhase } from '@/lib/types';

interface VoiceWaveformProps {
  phase: VoicePhase;
  volume: number;
}

const BAR_COUNT = 32;
const BAR_WIDTH = 3;
const BAR_GAP = 5;

export default function VoiceWaveform({ phase, volume }: VoiceWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (phase === 'idle') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // ... 绘制波形条
      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    // 清理：组件卸载或 phase 变为 idle 时取消 rAF
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [phase, volume]);

  if (phase === 'idle') return null;

  return <canvas ref={canvasRef} width={320} height={48} className="mx-auto" />;
}
```

### 4.3 语音引擎模块

#### 语音模块开发规则

| 规则 | 说明 |
|------|------|
| 能力检测优先 | 使用前必须检测浏览器支持，不支持时优雅降级 |
| 资源清理 | `useEffect` 的 cleanup 中必须停止 recognition / cancel speech |
| 状态机严格 | 语音状态只允许合法跳转，非法跳转打 warn 日志 |
| 不阻塞主线程 | AudioContext 分析在独立节点中进行 |

#### 资源清理模板

```typescript
useEffect(() => {
  const recognition = createRecognition();
  recognition.start();

  return () => {
    // 组件卸载时必须清理
    recognition.stop();
    recognition.onresult = null;
    recognition.onerror = null;
  };
}, []);
```

### 4.4 API 代理模块

#### API 开发规则

| 规则 | 说明 |
|------|------|
| 参数校验 | 所有入参必须校验类型和必填性 |
| 超时控制 | 外部 API 调用必须设置 `AbortSignal.timeout()` |
| 环境变量校验 | 启动时检查必要的环境变量是否存在 |
| 错误不泄露 | 返回给前端的错误信息不包含内部细节（堆栈、Token 等） |
| SSE 格式统一 | 前端只接收 `data: {"text": "..."}` 或 `data: {"error": "..."}` |

### 4.5 状态管理模块

#### 状态管理规则

| 规则 | 说明 |
|------|------|
| 状态最小化 | 能从其他状态推导的值不单独存储 |
| 不可变更新 | 使用展开运算符或 `structuredClone`，不直接修改原对象 |
| 持久化防抖 | localStorage 写入使用 debounce，不每次 setState 都写 |
| Context 最小化 | 只有跨页面共享的状态才放入 Context |

```typescript
// ✅ 不可变更新
setMessages(prev => [...prev, newMessage]);
setMessages(prev => prev.map(m => m.id === id ? { ...m, content: newContent } : m));

// ❌ 禁止直接修改
messages.push(newMessage);
messages[0].content = 'xxx';
```

---

## 5. 性能与安全

### 5.1 内存泄漏防护

| 场景 | 风险 | 防护措施 |
|------|------|----------|
| `requestAnimationFrame` | 组件卸载后继续执行 | `useEffect` cleanup 中 `cancelAnimationFrame` |
| `setInterval` / `setTimeout` | 组件卸载后继续触发 | cleanup 中 `clearInterval` / `clearTimeout` |
| `EventEmitter` / 事件监听 | 重复绑定导致内存泄漏 | cleanup 中 `removeEventListener` |
| `SpeechRecognition` | 未停止导致麦克风持续占用 | cleanup 中 `recognition.stop()` |
| `SpeechSynthesis` | 队列堆积 | 组件卸载时 `speechSynthesis.cancel()` |
| `AbortController` | 请求未取消导致后台任务 | 组件卸载时 `controller.abort()` |
| `ReadableStream` | 未关闭的 reader | 使用 `try/finally` 确保 `reader.releaseLock()` |

#### 清理检查清单

```typescript
// 每个使用副作用的 Hook/组件，必须回答以下问题：
// 1. 我创建了什么需要在卸载时清理的资源？
// 2. 我绑定了什么事件监听器需要在卸载时移除？
// 3. 我发起了什么异步请求需要在卸载时取消？
// 4. 我启动了什么动画/定时器需要在卸载时停止？

useEffect(() => {
  const controller = new AbortController();
  const rafId = requestAnimationFrame(loop);
  const intervalId = setInterval(tick, 1000);

  return () => {
    controller.abort();           // 取消请求
    cancelAnimationFrame(rafId);  // 停止动画
    clearInterval(intervalId);    // 停止定时器
  };
}, []);
```

### 5.2 异步任务规范

#### 规则

| 规则 | 说明 |
|------|------|
| 必须有超时 | 所有 `fetch` 调用必须设置 `AbortSignal.timeout()` |
| 必须有错误处理 | `async` 函数必须有 `try/catch` 或调用方处理 |
| 避免竞态 | 快速连续操作时，取消前一次请求（AbortController） |
| 不阻塞渲染 | 耗时计算使用 `requestIdleCallback` 或 Web Worker |

#### 竞态处理

```typescript
// 用户快速点击两次发送，取消前一次
const latestRequestRef = useRef<AbortController | null>(null);

const sendMessage = useCallback(async (text: string) => {
  // 取消前一次请求
  latestRequestRef.current?.abort();
  const controller = new AbortController();
  latestRequestRef.current = controller;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message: text, history }),
      signal: controller.signal,
    });
    // ... 处理响应
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return; // 被取消，静默处理
    }
    throw err;
  }
}, []);
```

### 5.3 性能优化建议

#### React 渲染优化

| 策略 | 适用场景 | 示例 |
|------|----------|------|
| `React.memo` | 纯展示组件，Props 不频繁变化 | `MessageBubble`、`VoiceWaveform` |
| `useMemo` | 计算结果依赖不频繁变化的值 | 消息列表过滤、历史记录构建 |
| `useCallback` | 回调函数作为 Props 传递给子组件 | `onToggleVoice`、`onSendMessage` |
| 虚拟滚动 | 消息列表超过 50 条 | 使用 `@tanstack/react-virtual` |

```typescript
// ✅ 合理使用 memo
const MessageBubble = React.memo(function MessageBubble({ message }: Props) {
  return <div>...</div>;
});

// ✅ 合理使用 useMemo
const historyForAPI = useMemo(
  () => messages.slice(-MAX_HISTORY_ROUNDS * 2).map(m => ({ role: m.role, content: m.content })),
  [messages]
);

// ❌ 过度优化：简单组件不需要 memo
const StatusBar = ({ phase }: { phase: VoicePhase }) => <div>...</div>; // 不需要 memo
```

#### 动画性能

| 策略 | 说明 |
|------|------|
| 只用 `transform` + `opacity` | 不触发 layout/paint |
| `will-change` 按需使用 | 动画开始时添加，结束后移除 |
| Canvas 动画用 rAF | 不使用 CSS animation 或 setInterval |
| 减少 DOM 节点 | 波形条用 Canvas 绘制，不用 32 个 div |
| `contain: layout style paint` | 波形区域使用 CSS containment 限制重排范围 |

#### 加载性能

| 策略 | 说明 |
|------|------|
| 字体 `display: swap` | 避免 FOIT（Flash of Invisible Text） |
| 图片懒加载 | 非首屏图片使用 `loading="lazy"` |
| 代码分割 | Next.js App Router 自动按路由分割 |
| 依赖体积控制 | 不引入重型库，定期 `pnpm why` 检查 |

### 5.4 安全规范

| 规则 | 说明 |
|------|------|
| API Token 不暴露 | `COZE_API_TOKEN` 仅在服务端读取，不加 `NEXT_PUBLIC_` 前缀 |
| 用户输入不直接渲染 | 使用 React 默认转义，不用 `dangerouslySetInnerHTML` |
| HTTPS 强制 | 语音 API 要求 HTTPS，生产环境必须配置 SSL |
| 麦克风权限说明 | 请求权限前向用户说明用途 |
| 不存储敏感数据 | localStorage 只存对话和设置，不存 Token |
| CSP 配置 | Next.js `headers` 中配置 Content-Security-Policy |

#### 安全检查清单

```typescript
// ❌ 禁止：客户端暴露 API Token
// .env.local
NEXT_PUBLIC_COZE_TOKEN=xxx  // 危险！会被打包到前端

// ✅ 正确：仅服务端使用
// .env.local
COZE_API_TOKEN=xxx          // 安全，仅在 API Route 中可用

// ❌ 禁止：直接渲染用户输入为 HTML
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ 正确：React 自动转义
<div>{userInput}</div>
```

---

## 6. TypeScript 规范

### 6.1 类型安全规则

| 规则 | 说明 |
|------|------|
| 禁止 `any` | 不使用 `any` 类型，使用 `unknown` + 类型收窄 |
| 禁止 `as any` | 类型断言只用于安全的窄化，不用 `as any` 绕过检查 |
| 函数参数必须标注类型 | 包括回调函数、事件处理器 |
| 优先用 `interface` | 对象类型用 `interface`，联合类型用 `type` |
| 导出公共类型 | 被多个文件使用的类型放 `lib/types.ts` |

```typescript
// ✅ 正确
function handleError(err: unknown): void {
  if (err instanceof Error) {
    console.error(err.message);
  }
}

const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  event.preventDefault();
};

// ❌ 禁止
function handleError(err: any) { ... }
const handleClick = (event: any) => { ... }
```

### 6.2 严格模式配置

```jsonc
// tsconfig.json — 关键配置
{
  "compilerOptions": {
    "strict": true,                // 开启所有严格检查
    "noUncheckedIndexedAccess": true, // 数组/对象索引返回 T | undefined
    "exactOptionalPropertyTypes": true, // undefined 不能赋给可选属性
    "noImplicitReturns": true,     // 所有路径必须有返回值
    "noFallthroughCasesInSwitch": true // switch 不允许 fallthrough
  }
}
```

---

## 7. Git 提交规范

### 7.1 Commit Message 格式

遵循 Conventional Commits：

```
<type>(<scope>): <description>

[optional body]
```

| Type | 用途 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(voice): add waveform animation` |
| `fix` | 修复 Bug | `fix(chat): resolve SSE parsing error` |
| `refactor` | 重构（不改变功能） | `refactor(hooks): extract state machine` |
| `style` | 样式调整 | `style(button): update glow effect` |
| `docs` | 文档 | `docs: update architecture.md` |
| `chore` | 构建/工具 | `chore: update pnpm dependencies` |
| `perf` | 性能优化 | `perf(waveform): use canvas instead of DOM` |

### 7.2 Scope 定义

| Scope | 对应模块 |
|-------|----------|
| `voice` | 语音引擎（ASR/TTS） |
| `chat` | 对话编排 |
| `ui` | UI 组件 |
| `api` | 后端 API |
| `store` | 状态管理/持久化 |

---

## 附录：编码规范速查表

| 类别 | 规则 | 级别 |
|------|------|------|
| 命名 | 文件名 kebab-case，组件 PascalCase | 强制 |
| 命名 | 禁止单字母变量（循环变量除外） | 强制 |
| 类型 | 禁止 `any` / `as any` | 强制 |
| 类型 | 函数参数必须标注类型 | 强制 |
| 异常 | 所有 catch 块必须有日志记录 | 强制 |
| 异常 | 全局 ErrorBoundary 必须存在 | 强制 |
| 日志 | 使用 `logger` 工具函数，不直接 `console.log` | 推荐 |
| 日志 | 日志格式 `[Module] message` | 强制 |
| 性能 | useEffect 必须写 cleanup（有副作用时） | 强制 |
| 性能 | fetch 必须设置超时 | 强制 |
| 性能 | 动画只用 transform + opacity | 强制 |
| 安全 | API Token 不暴露到客户端 | 强制 |
| 安全 | 不使用 `dangerouslySetInnerHTML` | 强制 |
| Git | Commit message 遵循 Conventional Commits | 推荐 |
