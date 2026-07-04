import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 1: CSS 类名合并
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 合并 Tailwind CSS 类名
 * 处理类名冲突，后面的类名覆盖前面的
 *
 * @param inputs - 类名列表
 * @returns 合并后的类名字符串
 *
 * @example
 * ```tsx
 * <div className={cn('px-4', 'px-6')} /> // 'px-6'
 * <div className={cn('text-red', isActive && 'text-blue')} /> // 条件类名
 * ```
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 2: ID 生成
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 生成唯一 ID
 * 使用 crypto.randomUUID（浏览器原生支持）
 *
 * @returns 唯一 ID 字符串
 *
 * @example
 * ```typescript
 * const messageId = generateId(); // 'a1b2c3d4-...'
 * ```
 */
export function generateId(): string {
  // crypto.randomUUID 在现代浏览器中广泛支持
  // 不支持的环境（极旧浏览器）降级为 Date.now + Math.random
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // 降级方案：时间戳 + 随机数
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 3: 防抖函数
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 防抖函数
 * 延迟执行，在延迟期间再次调用会重新计时
 *
 * @param fn - 要执行的函数
 * @param delay - 延迟时间（毫秒）
 * @returns 防抖后的函数
 *
 * @example
 * ```typescript
 * const debouncedSave = debounce(saveToStorage, 500);
 * debouncedSave(data); // 500ms 后执行，期间再次调用会重新计时
 * ```
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 4: 时间格式化
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 格式化时间戳为显示时间
 *
 * @param timestamp - Unix 时间戳（毫秒）
 * @returns 格式化后的时间字符串（HH:MM）
 *
 * @example
 * ```typescript
 * formatTime(Date.now()); // '20:30'
 * ```
 */
export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 5: 文本处理
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 按句子分割文本（用于 TTS 分段播报）
 *
 * @param text - 要分割的文本
 * @returns 分割后的句子数组
 *
 * @example
 * ```typescript
 * splitBySentence('你好。今天天气不错！'); // ['你好。', '今天天气不错！']
 * ```
 */
export function splitBySentence(text: string): string[] {
  // 按中文句号、问号、感叹号分割，保留分隔符
  const sentences = text.split(/(?<=[。？！])/g).filter(s => s.trim() !== '');
  // 如果没有分隔符，返回原文
  if (sentences.length === 0 && text.trim() !== '') {
    return [text.trim()];
  }
  return sentences;
}

/**
 * 截断文本（用于会话标题）
 *
 * @param text - 要截断的文本
 * @param maxLength - 最大长度
 * @returns 截断后的文本（超出时添加省略号）
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength) + '...';
}
