/**
 * MessageBubble 组件 — 拖拖语音助手
 *
 * 消息气泡，区分用户和助手样式：
 * - 用户消息：右侧青色气泡
 * - 助手消息：左侧深灰气泡
 * - 流式光标显示（streaming 状态）
 *
 * @module components/chat/message-bubble
 */

'use client';

import { memo } from 'react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { StreamingText } from './streaming-text';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface MessageBubbleProps {
  /** 消息对象 */
  message: Message;
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * MessageBubble 组件
 *
 * 消息气泡，支持流式显示和错误状态。
 */
const MessageBubble = memo(function MessageBubble({
  message,
  className,
}: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isStreaming = message.status === 'streaming';
  const isError = message.status === 'error';

  // 格式化时间戳
  const timeStr = new Date(message.timestamp).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={cn(
        // 消息行容器
        'flex flex-col gap-1',
        // 用户消息靠右，助手消息靠左
        isUser ? 'items-end' : 'items-start',
        // 新消息 slideIn 动画
        'animate-slide-in',
        className
      )}
    >
      {/* 消息气泡 */}
      <div
        className={cn(
          // 气泡基础样式
          'max-w-[85%] px-4 py-3',
          'rounded-2xl',
          // 用户消息样式（右侧青色）
          isUser && [
            'bg-cyan/20',
            'text-text-primary',
            'rounded-tr-sm',
          ],
          // 助手消息样式（左侧深灰）
          !isUser && [
            'bg-bg-surface',
            'text-text-primary',
            'rounded-tl-sm',
          ],
          // 错误状态
          isError && 'border border-destructive/50'
        )}
      >
        {/* 消息内容 */}
        {isStreaming && !isUser ? (
          // 流式显示（带光标）
          <StreamingText text={message.content} />
        ) : (
          // 正常显示
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {message.content || (isStreaming ? '...' : '')}
          </p>
        )}
      </div>

      {/* 时间戳 */}
      <span
        className={cn(
          'text-xs text-text-muted',
          'select-none'
        )}
      >
        {timeStr}
      </span>
    </div>
  );
});

export { MessageBubble };