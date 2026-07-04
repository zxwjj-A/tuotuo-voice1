/**
 * 类型定义 — 拖拖语音助手
 *
 * 本文件定义所有共享类型和接口，确保模块间类型安全。
 * 所有 Hook 和组件必须遵循本文件定义的接口契约。
 *
 * @module lib/types
 */

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 1: 核心枚举与类型
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 语音状态机阶段
 *
 * 状态转换规则：
 * - idle → listening（用户点击语音按钮）
 * - listening → processing（识别完成）
 * - listening → idle（用户取消或错误）
 * - processing → speaking（API 响应完成 + autoSpeak=true）
 * - processing → idle（API 响应完成 + autoSpeak=false 或错误）
 * - speaking → idle（TTS 播报完成）
 * - speaking → listening（用户打断）
 */
export type VoicePhase = 'idle' | 'listening' | 'processing' | 'speaking';

/**
 * 消息角色
 */
export type MessageRole = 'user' | 'assistant';

/**
 * 消息状态
 */
export type MessageStatus = 'pending' | 'streaming' | 'done' | 'error';

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 2: 数据模型
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 对话消息
 */
export interface Message {
  /** 消息唯一标识（nanoid 生成） */
  id: string;
  /** 消息角色：用户或助手 */
  role: MessageRole;
  /** 消息文本内容 */
  content: string;
  /** 消息创建时间（Unix ms） */
  timestamp: number;
  /** 消息状态 */
  status: MessageStatus;
}

/**
 * 对话会话
 */
export interface Conversation {
  /** 会话唯一标识 */
  id: string;
  /** 会话标题（自动取第一条用户消息摘要） */
  title: string;
  /** 消息列表 */
  messages: Message[];
  /** 会话创建时间（Unix ms） */
  createdAt: number;
  /** 会话最后更新时间（Unix ms） */
  updatedAt: number;
}

/**
 * 应用设置
 */
export interface AppSettings {
  /** 是否自动播报助手回复 */
  autoSpeak: boolean;
  /** 语音播报速率（0.5 ~ 2.0） */
  speechRate: number;
  /** 语音播报音调（0.5 ~ 2.0） */
  speechPitch: number;
  /** TTS 语音名称（空字符串表示使用默认） */
  voiceName: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 3: Hook 返回值接口
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 语音识别 Hook 返回值
 */
export interface VoiceRecognitionResult {
  /** 当前语音状态 */
  phase: VoicePhase;
  /** 实时识别中的临时文字 */
  interimTranscript: string;
  /** 识别完成的最终文字 */
  finalTranscript: string;
  /** 麦克风音量（0 ~ 1） */
  volume: number;
  /** 错误信息（无错误时为 null） */
  error: string | null;
  /** 浏览器是否支持语音识别 */
  isSupported: boolean;
  /** 开始识别 */
  start: () => void;
  /** 停止识别 */
  stop: () => void;
}

/**
 * 语音播报 Hook 返回值
 */
export interface TTSResult {
  /** 是否正在播报 */
  isSpeaking: boolean;
  /** 播报文本 */
  speak: (text: string) => void;
  /** 停止播报 */
  stop: () => void;
}

/**
 * 对话编排 Hook 返回值
 */
export interface ChatResult {
  /** 消息列表 */
  messages: Message[];
  /** 当前语音状态 */
  phase: VoicePhase;
  /** 错误信息（如有） */
  error: string | null;
  /** 实时识别临时文字 */
  interimTranscript: string;
  /** 麦克风音量 */
  volume: number;
  /** 发送文本消息 */
  sendMessage: (text: string) => void;
  /** 切换语音状态（开始/停止识别） */
  toggleVoice: () => void;
  /** 开始语音识别（长按按下） */
  startListening: () => void;
  /** 停止语音识别并发送（长按松开） */
  stopListening: () => void;
  /** 重试失败的消息 */
  retryMessage: (id: string) => void;
  /** 清空对话 */
  clearConversation: () => void;
  /** 清除错误 */
  clearError: () => void;
}

/**
 * 会话管理 Hook 返回值
 */
export interface ConversationResult {
  /** 当前会话 */
  conversation: Conversation;
  /** 添加消息 */
  addMessage: (msg: Message) => void;
  /** 更新消息 */
  updateMessage: (id: string, patch: Partial<Message>) => void;
  /** 清空消息列表 */
  clearMessages: () => void;
}

/**
 * 设置管理 Hook 返回值
 */
export interface SettingsResult {
  /** 当前设置 */
  settings: AppSettings;
  /** 更新设置 */
  updateSettings: (patch: Partial<AppSettings>) => void;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 4: API 接口
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * API 请求体
 */
export interface ChatRequest {
  /** 用户消息文本 */
  message: string;
  /** 历史消息列表（用于多轮对话上下文） */
  history: Array<{ role: MessageRole; content: string }>;
}

/**
 * SSE 流式响应块
 *
 * 格式：
 * - 正常：data: {"text": "..."}
 * - 结束：data: [DONE]
 * - 错误：data: {"error": "..."}
 */
export interface ChatSSEChunk {
  /** 文本片段 */
  text?: string;
  /** 错误信息 */
  error?: string;
  /** 是否结束 */
  done?: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 5: 组件 Props 接口
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 语音按钮 Props
 */
export interface VoiceButtonProps {
  /** 当前语音状态 */
  phase: VoicePhase;
  /** 点击回调 */
  onClick: () => void;
  /** 是否禁用 */
  disabled?: boolean;
}

/**
 * 语音波形 Props
 */
export interface VoiceWaveformProps {
  /** 当前语音状态 */
  phase: VoicePhase;
  /** 麦克风音量（0 ~ 1） */
  volume: number;
  /** 波形条数量 */
  bars?: number;
}

/**
 * 消息气泡 Props
 */
export interface MessageBubbleProps {
  /** 消息数据 */
  message: Message;
  /** 是否为最新一条（用于显示流式光标） */
  isLatest: boolean;
}

/**
 * 对话视图 Props
 */
export interface ChatViewProps {
  /** 消息列表 */
  messages: Message[];
  /** 实时识别临时文字 */
  interimTranscript: string;
}

/**
 * 语音面板 Props
 */
export interface VoicePanelProps {
  /** 当前语音状态 */
  phase: VoicePhase;
  /** 麦克风音量 */
  volume: number;
  /** 实时识别临时文字 */
  interimTranscript: string;
  /** 切换语音回调 */
  onToggleVoice: () => void;
}

/**
 * 状态栏 Props
 */
export interface StatusBarProps {
  /** 当前语音状态 */
  phase: VoicePhase;
}

/**
 * 流式文本 Props
 */
export interface StreamingTextProps {
  /** 文本内容 */
  text: string;
  /** 是否正在流式接收 */
  isStreaming: boolean;
}

/**
 * 空状态 Props
 */
export interface EmptyStateProps {
  /** 点击回调 */
  onClick: () => void;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 6: 日志模块标识
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 日志模块标识注册表
 */
export type LogModule =
  | 'ASR'         // 语音识别
  | 'XF-ASR'      // 讯飞语音识别
  | 'TTS'         // 语音播报
  | 'Chat'        // 对话编排
  | 'API'         // API 代理
  | 'Storage'     // 存储
  | 'Settings'    // 设置
  | 'Conversation' // 会话管理
  | 'ErrorBoundary' // 错误边界
  | 'Waveform';   // 波形渲染

/**
 * 日志级别
 */
export type LogLevel = 'error' | 'warn' | 'info' | 'debug';