/**
 * 会话管理 Hook — 拖拖语音助手
 *
 * 本 Hook 提供对话历史的管理和持久化功能。
 * 使用 localStorage 存储会话数据，支持自动保存和读取。
 *
 * @module hooks/use-conversation
 *
 * @example
 * ```typescript
 * const { conversation, addMessage, updateMessage, clearMessages } = useConversation();
 *
 * // 添加消息
 * addMessage({
 *   id: 'msg-1',
 *   role: 'user',
 *   content: '你好',
 *   timestamp: Date.now(),
 *   status: 'done',
 * });
 *
 * // 更新消息
 * updateMessage('msg-1', { status: 'error' });
 *
 * // 清空对话
 * clearMessages();
 * ```
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { Conversation, Message, ConversationResult } from '@/lib/types';
import {
  getConversation,
  setConversation,
  clearConversation as clearStoredConversation,
} from '@/lib/storage';
import { MAX_MESSAGES, PERSIST_DEBOUNCE_MS } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import { logger } from '@/lib/logger';

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 1: 常量与初始值
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 默认空会话
 */
const DEFAULT_CONVERSATION: Conversation = {
  id: '',
  title: '新对话',
  messages: [],
  createdAt: 0,
  updatedAt: 0,
};

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 2: Hook 实现
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 会话管理 Hook
 *
 * 功能：
 * - 从 localStorage 加载会话
 * - 添加/更新/清空消息
 * - 自动持久化（debounce）
 * - 消息数量超过上限时自动截断
 *
 * @returns 会话数据和操作方法
 */
export function useConversation(): ConversationResult {
  // ─── 状态（避免 hydration mismatch）───

  // 初始会话（服务器端和客户端一致）
  const initialConversation: Conversation = {
    id: 'init',
    title: '新对话',
    messages: [],
    createdAt: 0,
    updatedAt: 0,
  };

  const [conversation, setConversationState] = useState<Conversation>(initialConversation);

  // 客户端 mount 后从 localStorage 读取或创建新会话
  useEffect(() => {
    const stored = getConversation();
    if (stored) {
      logger.info('Conversation', 'Loaded from storage', {
        messages: stored.messages.length,
      });
      setConversationState(stored);
    } else {
      // 无存储数据，创建新会话
      const newConv: Conversation = {
        id: generateId(),
        title: '新对话',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      logger.info('Conversation', 'Created new conversation');
      setConversationState(newConv);
    }
  }, []);

  // 持久化 debounce timer
  const persistTimerRef = useRef<NodeJS.Timeout | null>(null);

  // ─── 持久化 ───

  /**
   * 防抖持久化
   * 避免频繁写入 localStorage
   */
  const persistToStorage = useCallback((conv: Conversation) => {
    // 清除之前的 timer
    if (persistTimerRef.current) {
      clearTimeout(persistTimerRef.current);
    }

    // 设置新的 debounce timer
    persistTimerRef.current = setTimeout(() => {
      const success = setConversation(conv);
      if (success) {
        logger.debug('Conversation', 'Persisted to storage', {
          messages: conv.messages.length,
        });
      } else {
        logger.warn('Conversation', 'Persist failed');
      }
    }, PERSIST_DEBOUNCE_MS);
  }, []);

  // ─── 消息操作 ───

  /**
   * 添加消息
   *
   * @param msg - 新消息
   */
  const addMessage = useCallback(
    (msg: Message) => {
      setConversationState((prev) => {
        // 检查是否超过上限
        let messages = [...prev.messages, msg];
        if (messages.length > MAX_MESSAGES) {
          // 截断旧消息
          messages = messages.slice(-MAX_MESSAGES);
          logger.info('Conversation', 'Messages truncated', {
            from: prev.messages.length + 1,
            to: messages.length,
          });
        }

        // 更新会话
        const updated: Conversation = {
          ...prev,
          messages,
          updatedAt: Date.now(),
          // 第一条用户消息时设置标题
          title:
            prev.title === '新对话' && msg.role === 'user'
              ? msg.content.slice(0, 20)
              : prev.title,
        };

        // 持久化
        persistToStorage(updated);

        return updated;
      });
    },
    [persistToStorage]
  );

  /**
   * 更新消息
   *
   * @param id - 消息 ID
   * @param patch - 要更新的字段
   */
  const updateMessage = useCallback(
    (id: string, patch: Partial<Message>) => {
      setConversationState((prev) => {
        const messages = prev.messages.map((msg) =>
          msg.id === id ? { ...msg, ...patch } : msg
        );

        const updated: Conversation = {
          ...prev,
          messages,
          updatedAt: Date.now(),
        };

        // 持久化
        persistToStorage(updated);

        return updated;
      });
    },
    [persistToStorage]
  );

  /**
   * 清空消息列表
   */
  const clearMessages = useCallback(() => {
    setConversationState((prev) => {
      const updated: Conversation = {
        ...prev,
        messages: [],
        updatedAt: Date.now(),
      };

      // 持久化（清空存储）
      clearStoredConversation();
      logger.info('Conversation', 'Messages cleared');

      return updated;
    });

    // 清除 pending 的持久化 timer
    if (persistTimerRef.current) {
      clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
  }, []);

  // ─── cleanup ───

  useEffect(() => {
    // 组件卸载时清理 timer
    return () => {
      if (persistTimerRef.current) {
        clearTimeout(persistTimerRef.current);
      }
    };
  }, []);

  // ─── 返回 ───

  return {
    conversation,
    addMessage,
    updateMessage,
    clearMessages,
  };
}