/**
 * StreamingText 组件 — 拖拖语音助手
 *
 * 流式文本显示，带打字机光标效果。
 *
 * @module components/chat/streaming-text
 */

'use client';

import { memo } from 'react';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface StreamingTextProps {
  /** 文本内容 */
  text: string;
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * StreamingText 组件
 *
 * 流式文本 + 闪烁光标。
 */
const StreamingText = memo(function StreamingText({
  text,
  className,
}: StreamingTextProps) {
  return (
    <p
      className={cn(
        'text-sm leading-relaxed whitespace-pre-wrap break-words',
        className
      )}
    >
      {text}
      {/* 流式光标 */}
      <span
        className={cn(
          'inline-block w-2 h-4 ml-0.5',
          'bg-cyan',
          'animate-pulse',
          'rounded-sm'
        )}
        aria-hidden="true"
      />
    </p>
  );
});

export { StreamingText };