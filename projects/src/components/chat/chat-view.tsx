/**
 * ChatView 组件 — 拖拖语音助手
 *
 * 对话消息列表容器，支持：
 * - 自动滚动到底部
 * - 空状态展示
 * - 消息列表渲染
 *
 * @module components/chat/chat-view
 *
 * @example
 * ```tsx
 * <ChatView messages={messages} />
 * ```
 */

'use client';

import { memo, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { Message } from '@/lib/types';
import { MessageBubble } from './message-bubble';
import { EmptyState } from './empty-state';
import { logger } from '@/lib/logger';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface ChatViewProps {
  /** 消息列表 */
  messages: Message[];
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * ChatView 组件
 *
 * 对话消息列表容器，自动滚动到底部。
 */
const ChatView = memo(function ChatView({
  messages,
  className,
}: ChatViewProps) {
  // ─── Refs ───
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastMessageIdRef = useRef<string | null>(null);

  // ─── 自动滚动到底部 ───
  useEffect(() => {
    if (messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];

    // 只在新增消息或 streaming 状态变化时滚动
    if (
      lastMessageIdRef.current !== lastMessage.id ||
      lastMessage.status === 'streaming'
    ) {
      lastMessageIdRef.current = lastMessage.id;

      // 滚动到底部
      const container = scrollContainerRef.current;
      if (container) {
        // 使用 requestAnimationFrame 确保 DOM 更新后滚动
        requestAnimationFrame(() => {
          container.scrollTo({
            top: container.scrollHeight,
            behavior: lastMessage.status === 'streaming' ? 'auto' : 'smooth',
          });
        });

        logger.debug('Chat', 'Auto-scroll triggered', { msgId: lastMessage.id });
      }
    }
  }, [messages]);

  // ─── 渲染 ───
  const isEmpty = messages.length === 0;

  return (
    <div
      ref={scrollContainerRef}
      className={cn(
        // 基础样式
        'flex-1 overflow-y-auto',
        'bg-bg-base',
        className
      )}
      role="log"
      aria-label="对话消息列表"
      aria-live="polite"
    >
      {isEmpty ? (
        // 空状态
        <EmptyState />
      ) : (
        // 消息列表
        <div className="flex flex-col gap-3 p-4 pb-8">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
        </div>
      )}
    </div>
  );
});

export { ChatView };