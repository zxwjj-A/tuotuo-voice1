/**
 * 存储封装 — 拖拖语音助手
 *
 * 本文件提供类型安全的 localStorage 操作接口，处理异常情况并自动降级。
 * 所有持久化操作必须使用本文件的函数，禁止直接操作 localStorage。
 *
 * @module lib/storage
 *
 * @example
 * ```typescript
 * import { getConversation, setConversation } from '@/lib/storage';
 *
 * const conv = getConversation(); // 读取失败返回 null
 * setConversation(conv); // 写入失败自动截断重试
 * ```
 */

import type { Conversation, AppSettings } from './types';
import { STORAGE_KEYS, DEFAULT_SETTINGS, MAX_MESSAGES } from './constants';
import { logger } from './logger';

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 1: 基础读写函数
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 从 localStorage 读取 JSON 数据
 * 异常情况返回 null（不抛出异常）
 *
 * @param key - 存储键名
 * @returns 解析后的数据，或 null（读取失败/不存在/解析失败）
 */
function readJSON<T>(key: string): T | null {
  // SSR 兜底：localStorage 仅在浏览器环境可用
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return null;
    }
    return JSON.parse(raw) as T;
  } catch (err) {
    logger.warn('Storage', `Read failed for key: ${key}`, err);
    return null;
  }
}

/**
 * 向 localStorage 写入 JSON 数据
 * 异常情况尝试截断重试
 *
 * @param key - 存储键名
 * @param data - 要写入的数据
 * @returns 是否写入成功
 */
function writeJSON<T>(key: string, data: T): boolean {
  // SSR 兜底：localStorage 仅在浏览器环境可用
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (err) {
    logger.warn('Storage', `Write failed for key: ${key}`, err);

    // 降级：尝试清理后重试（localStorage 满的情况）
    try {
      // 尝试清理本应用的数据后重试
      localStorage.removeItem(key);
      localStorage.setItem(key, JSON.stringify(data));
      logger.info('Storage', 'Write succeeded after cleanup');
      return true;
    } catch (retryErr) {
      logger.error('Storage', 'Write failed even after cleanup', retryErr);
      return false;
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 2: 会话存储
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 默认空会话
 */
const EMPTY_CONVERSATION: Conversation = {
  id: '',
  title: '新对话',
  messages: [],
  createdAt: 0,
  updatedAt: 0,
};

/**
 * 读取会话数据
 *
 * @returns 会话数据，读取失败返回 null
 */
export function getConversation(): Conversation | null {
  return readJSON<Conversation>(STORAGE_KEYS.CONVERSATION);
}

/**
 * 写入会话数据
 * 写入失败时自动截断消息后重试
 *
 * @param conversation - 会话数据
 * @returns 是否写入成功
 */
export function setConversation(conversation: Conversation): boolean {
  const success = writeJSON(STORAGE_KEYS.CONVERSATION, conversation);

  if (!success && conversation.messages.length > MAX_MESSAGES) {
    // 降级：截断消息后重试
    logger.warn('Storage', 'Attempting truncate retry');
    const trimmed: Conversation = {
      ...conversation,
      messages: conversation.messages.slice(-MAX_MESSAGES),
    };
    return writeJSON(STORAGE_KEYS.CONVERSATION, trimmed);
  }

  return success;
}

/**
 * 清空会话数据
 */
export function clearConversation(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.CONVERSATION);
  } catch (err) {
    logger.warn('Storage', 'Clear conversation failed', err);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 3: 设置存储
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 读取设置数据
 *
 * @returns 设置数据，读取失败返回默认值
 */
export function getSettings(): AppSettings {
  const stored = readJSON<AppSettings>(STORAGE_KEYS.SETTINGS);
  if (stored === null) {
    return DEFAULT_SETTINGS;
  }
  // 合并默认值，确保新增字段有默认值
  return { ...DEFAULT_SETTINGS, ...stored };
}

/**
 * 写入设置数据
 *
 * @param settings - 设置数据
 * @returns 是否写入成功
 */
export function setSettings(settings: AppSettings): boolean {
  return writeJSON(STORAGE_KEYS.SETTINGS, settings);
}

/**
 * 清空设置数据（恢复默认）
 */
export function clearSettings(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  } catch (err) {
    logger.warn('Storage', 'Clear settings failed', err);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 4: 存储状态检测
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 检测 localStorage 是否可用
 * 用于隐私模式或受限环境
 */
export function isStorageAvailable(): boolean {
  try {
    const testKey = `${STORAGE_KEYS.CONVERSATION}_test`;
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    logger.warn('Storage', 'localStorage not available (privacy mode?)');
    return false;
  }
}