/**
 * 日志工具 — 拖拖语音助手
 *
 * 本文件提供统一的日志输出接口，支持 4 级日志，生产环境自动过滤。
 * 所有代码必须使用本文件的 logger 工具函数，禁止直接使用 console.log。
 *
 * @module lib/logger
 *
 * @example
 * ```typescript
 * import { logger } from '@/lib/logger';
 *
 * logger.error('ASR', 'Recognition failed', { error: 'not-allowed' });
 * logger.warn('TTS', 'No voice available, using default');
 * logger.info('Chat', 'Stream completed', { chunks: 42, duration: 3200 });
 * logger.debug('Waveform', 'Volume update', { volume: 0.42 });
 * ```
 */

import type { LogModule, LogLevel } from './types';

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 1: 日志级别定义
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 日志级别权重
 * 数值越大，级别越高
 */
const LOG_LEVELS: Record<LogLevel, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

/**
 * 当前日志级别
 * 生产环境只输出 error + warn
 * 开发环境输出全部级别
 */
const CURRENT_LEVEL: LogLevel =
  process.env.NODE_ENV === 'production' ? 'warn' : 'debug';

/**
 * 检查是否应该输出该级别的日志
 */
function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] <= LOG_LEVELS[CURRENT_LEVEL];
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 2: 日志输出函数
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 格式化日志输出
 * 格式：[Module] message [: data]
 */
function formatOutput(
  module: LogModule,
  message: string,
  data?: unknown
): [string, unknown?] {
  const prefix = `[${module}]`;
  if (data !== undefined) {
    return [`${prefix} ${message}`, data];
  }
  return [`${prefix} ${message}`];
}

/**
 * 错误级别日志
 * 用于功能失败、异常情况，需要立即关注
 *
 * @param module - 模块标识（使用注册表中的名称）
 * @param message - 日志描述
 * @param data - 可选的上下文数据
 */
function error(module: LogModule, message: string, data?: unknown): void {
  if (shouldLog('error')) {
    const [formatted, optionalData] = formatOutput(module, message, data);
    console.error(formatted, optionalData ?? '');
  }
}

/**
 * 警告级别日志
 * 用于潜在问题、功能降级但可用的情况
 *
 * @param module - 模块标识（使用注册表中的名称）
 * @param message - 日志描述
 * @param data - 可选的上下文数据
 */
function warn(module: LogModule, message: string, data?: unknown): void {
  if (shouldLog('warn')) {
    const [formatted, optionalData] = formatOutput(module, message, data);
    console.warn(formatted, optionalData ?? '');
  }
}

/**
 * 信息级别日志
 * 用于关键业务流程节点，如对话开始/结束、API 调用完成等
 * 生产环境不输出
 *
 * @param module - 模块标识（使用注册表中的名称）
 * @param message - 日志描述
 * @param data - 可选的上下文数据
 */
function info(module: LogModule, message: string, data?: unknown): void {
  if (shouldLog('info')) {
    const [formatted, optionalData] = formatOutput(module, message, data);
    console.info(formatted, optionalData ?? '');
  }
}

/**
 * 调试级别日志
 * 用于开发调试信息，如高频数据、内部状态变化
 * 生产环境不输出
 * 注意：不要在高频循环（如波形 60fps）中使用
 *
 * @param module - 模块标识（使用注册表中的名称）
 * @param message - 日志描述
 * @param data - 可选的上下文数据
 */
function debug(module: LogModule, message: string, data?: unknown): void {
  if (shouldLog('debug')) {
    const [formatted, optionalData] = formatOutput(module, message, data);
    console.debug(formatted, optionalData ?? '');
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 3: 导出 logger 对象
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 日志工具对象
 *
 * 使用规范：
 * 1. 使用模块标识注册表中的名称（ASR / TTS / Chat / API / Storage / Settings）
 * 2. 错误日志必须包含错误对象或关键参数
 * 3. 不在高频循环中打 debug 日志
 * 4. 不输出敏感信息（API Token、用户语音原始数据）
 */
export const logger = {
  error,
  warn,
  info,
  debug,
};

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 4: 类型导出（方便外部使用）
// ═══════════════════════════════════════════════════════════════════════════════

export type { LogModule, LogLevel };