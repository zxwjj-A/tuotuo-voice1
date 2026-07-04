/**
 * StatusBar 组件 — 拖拖语音助手
 *
 * 展示当前语音交互状态，状态颜色映射：
 * - idle: 灰色（静默）
 * - listening: 薄荷绿（聆听）
 * - processing: 紫罗兰（思考）
 * - speaking: 天蓝（播报）
 *
 * @module components/layout/status-bar
 *
 * @example
 * ```tsx
 * <StatusBar phase="listening" />
 * ```
 */

'use client';

import { memo } from 'react';
import { cn } from '@/lib/utils';
import type { VoicePhase } from '@/lib/types';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface StatusBarProps {
  /** 当前语音状态 */
  phase: VoicePhase;
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 状态映射配置
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 状态文字与样式映射
 */
const STATUS_CONFIG: Record<VoicePhase, { text: string; colorClass: string }> = {
  idle: {
    text: '准备就绪',
    colorClass: 'text-text-muted',
  },
  listening: {
    text: '正在聆听...',
    colorClass: 'text-mint',
  },
  processing: {
    text: '思考中...',
    colorClass: 'text-violet',
  },
  speaking: {
    text: '正在播报...',
    colorClass: 'text-sky',
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * StatusBar 组件
 *
 * 展示当前语音状态，带状态指示点。
 */
const StatusBar = memo(function StatusBar({
  phase,
  className,
}: StatusBarProps) {
  const config = STATUS_CONFIG[phase];

  return (
    <div
      className={cn(
        // 基础样式
        'flex items-center justify-center gap-2',
        'h-8 px-4',
        'bg-bg-base',
        className
      )}
      role="status"
      aria-live="polite"
    >
      {/* 状态指示点 */}
      <span
        className={cn(
          // 指示点样式
          'w-2 h-2 rounded-full',
          // 状态颜色
          phase === 'idle' && 'bg-text-muted',
          phase === 'listening' && 'bg-mint animate-pulse',
          phase === 'processing' && 'bg-violet animate-pulse',
          phase === 'speaking' && 'bg-sky animate-pulse'
        )}
        aria-hidden="true"
      />

      {/* 状态文字 */}
      <span
        className={cn(
          // 文字样式
          'text-sm font-medium',
          'select-none',
          config.colorClass
        )}
      >
        {config.text}
      </span>
    </div>
  );
});

export { StatusBar };