/**
 * TranscriptPreview 组件 — 拖拖语音助手
 *
 * 实时识别文字展示，灰色临时文字样式。
 *
 * @module components/voice/transcript-preview
 */

'use client';

import { memo } from 'react';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface TranscriptPreviewProps {
  /** 实时识别文字 */
  text: string;
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * TranscriptPreview 组件
 *
 * 显示实时语音识别的临时文字。
 */
const TranscriptPreview = memo(function TranscriptPreview({
  text,
  className,
}: TranscriptPreviewProps) {
  if (!text) return null;

  return (
    <div
      className={cn(
        'flex items-center justify-center',
        'px-4 py-2',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <p
        className={cn(
          'text-sm',
          'text-text-secondary',
          'text-center',
          'max-w-xs',
          'whitespace-pre-wrap'
        )}
      >
        {text}
      </p>
    </div>
  );
});

export { TranscriptPreview };