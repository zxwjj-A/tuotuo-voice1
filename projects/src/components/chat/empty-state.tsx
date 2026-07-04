/**
 * EmptyState 组件 — 拖拖语音助手
 *
 * 空状态展示，引导用户首次使用。
 *
 * @module components/chat/empty-state
 */

'use client';

import { memo } from 'react';
import { cn } from '@/lib/utils';
import { Mic } from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * EmptyState 组件
 *
 * 首次使用引导，提示用户长按语音按钮开始对话。
 */
const EmptyState = memo(function EmptyState() {
  return (
    <div
      className={cn(
        // 基础样式
        'flex-1 flex flex-col items-center justify-center',
        'px-8 py-12',
        'text-center'
      )}
    >
      {/* 语音图标 */}
      <div
        className={cn(
          'w-16 h-16 mb-6',
          'flex items-center justify-center',
          'rounded-full',
          'bg-bg-surface',
          'text-cyan'
        )}
      >
        <Mic className="w-8 h-8" />
      </div>

      {/* 引导文字 */}
      <h2 className="text-lg font-medium text-text-primary mb-2">
        长按下方按钮开始对话
      </h2>
      <p className="text-sm text-text-secondary max-w-xs">
        拖拖是你的汽车语音助手，点击语音按钮说出你的需求
      </p>
    </div>
  );
});

export { EmptyState };