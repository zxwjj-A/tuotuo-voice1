/**
 * 常量配置 — 拖拖语音助手
 *
 * 本文件定义所有业务阈值、超时配置、动画参数、存储前缀和默认值。
 * 所有代码中的魔法数字必须提取为本文件的常量。
 *
 * @module lib/constants
 */

import type { AppSettings } from './types';

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 1: 业务阈值
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 发送给 Coze 的历史消息最大轮数
 * 超出此数量将截断旧消息，保留最近 N 轮
 */
export const MAX_HISTORY_ROUNDS = 10;

/**
 * 内存中保留的最大消息数量
 * 超出此数量将截断旧消息，避免内存占用过大
 */
export const MAX_MESSAGES = 50;

/**
 * 持久化写入防抖时间（毫秒）
 * 避免频繁写入 localStorage
 */
export const PERSIST_DEBOUNCE_MS = 500;

/**
 * 波形动画条数
 */
export const WAVEFORM_BARS = 32;

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 2: 超时配置
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 各类超时时间（毫秒）
 */
export const TIMEOUT = {
  /** API 请求总超时（包括流式响应） */
  API_REQUEST: 60_000,
  /** Coze 上游 API 超时 */
  COZE_UPSTREAM: 30_000,
  /** 语音识别无输入超时（自动停止） */
  SPEECH_RECOGNITION: 10_000,
  /** SSE 连接无数据超时 */
  SSE_IDLE: 30_000,
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 3: 动画参数
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Framer Motion 动画参数
 *
 * 使用方式：
 * ```tsx
 * <motion.div animate={ANIMATION.messageEnter}>...</motion.div>
 * ```
 */
export const ANIMATION = {
  /** 消息气泡入场动画 */
  messageEnter: {
    duration: 0.2,
    ease: [0, 0, 0.2, 1] as const, // ease-out
  },
  /** 消息气泡退场动画 */
  messageExit: {
    duration: 0.15,
    ease: [0.4, 0, 1, 1] as const, // ease-in
  },
  /** 语音按钮点击动画（spring 物理效果） */
  buttonPress: {
    stiffness: 300,
    damping: 20,
  },
  /** 语音按钮呼吸动画 */
  buttonBreathe: {
    duration: 2,
    repeat: Infinity,
    ease: 'easeInOut',
  },
  /** 波形条动画 */
  waveformBar: {
    duration: 0.1,
    ease: 'easeOut',
  },
  /** 光标闪烁动画 */
  cursorBlink: {
    duration: 0.5,
    repeat: Infinity,
    ease: 'linear',
  },
  /** 淡入淡出（用于 reduced-motion 降级） */
  fadeIn: {
    duration: 0.15,
    ease: 'easeOut',
  },
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 4: 存储配置
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * localStorage 键名前缀
 * 避免与其他应用冲突
 */
export const STORAGE_PREFIX = 'tuotuo:';

/**
 * localStorage 键名
 */
export const STORAGE_KEYS = {
  /** 会话数据 */
  CONVERSATION: `${STORAGE_PREFIX}conversation`,
  /** 设置数据 */
  SETTINGS: `${STORAGE_PREFIX}settings`,
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 5: 默认值
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 默认应用设置
 */
export const DEFAULT_SETTINGS: AppSettings = {
  autoSpeak: true,
  speechRate: 1.0,
  speechPitch: 1.0,
  voiceName: '',
};

/**
 * 默认会话标题（无消息时）
 */
export const DEFAULT_CONVERSATION_TITLE = '新对话';

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 6: API 配置
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Coze API 基础地址
 */
export const COZE_API_BASE = 'https://api.coze.com';

/**
 * SSE 结束标记
 */
export const SSE_DONE_MARKER = '[DONE]';

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 7: 语音配置
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 语音识别语言
 */
export const SPEECH_LANG = 'zh-CN';

/**
 * 语音识别连续模式
 */
export const SPEECH_CONTINUOUS = true;

/**
 * 语音识别返回临时结果
 */
export const SPEECH_INTERIM_RESULTS = true;

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 8: 状态文案
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 各状态对应的状态栏文案
 */
export const STATUS_TEXT = {
  idle: '点击下方按钮开始对话',
  listening: '正在聆听...',
  processing: '拖拖正在思考...',
  speaking: '正在播报...',
} as const;

/**
 * 错误提示文案
 */
export const ERROR_MESSAGES = {
  /** 浏览器不支持语音识别 */
  BROWSER_NOT_SUPPORTED: '请使用 Chrome 或 Edge 浏览器',
  /** 麦克风权限被拒绝 */
  MIC_PERMISSION_DENIED: '请在浏览器设置中允许麦克风权限',
  /** 未检测到语音 */
  NO_SPEECH: '未检测到语音，请重试',
  /** 网络异常 */
  NETWORK_ERROR: '网络连接异常，请检查网络',
  /** API 错误 */
  API_ERROR: '服务响应失败，请稍后重试',
  /** API 超时 */
  API_TIMEOUT: '请求超时，请重试',
  /** 服务配置错误 */
  CONFIG_ERROR: '服务配置错误，请联系管理员',
  /** 未知错误 */
  UNKNOWN_ERROR: '发生未知错误，请重试',
} as const;