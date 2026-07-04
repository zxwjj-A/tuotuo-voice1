/**
 * TextInput 组件 — 拖拖语音助手
 *
 * 文字输入框，支持：
 * - 输入文字
 * - 回车发送
 * - 发送按钮
 *
 * @module components/input/text-input
 */

'use client';

import { memo, useState, useCallback, useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import { Send } from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface TextInputProps {
  /** 发送回调 */
  onSend: (text: string) => void;
  /** 是否禁用（AI 正在回复时） */
  disabled?: boolean;
  /** 占位符 */
  placeholder?: string;
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * TextInput 组件
 *
 * 文字输入框，回车或点击发送按钮发送消息。
 */
const TextInput = memo(function TextInput({
  onSend,
  disabled = false,
  placeholder = '输入消息...',
  className,
}: TextInputProps) {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // ─── 发送消息 ───
  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    
    onSend(trimmed);
    setText('');
  }, [text, disabled, onSend]);

  // ─── 键盘事件 ───
  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  // ─── 是否显示发送按钮 ───
  const showSendButton = text.trim().length > 0 && !disabled;

  return (
    <div
      className={cn(
        'flex items-center gap-2',
        'px-4 py-3',
        'bg-bg-surface',
        className
      )}
    >
      {/* 输入框 */}
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          // 基础样式
          'flex-1',
          'px-4 py-2.5',
          'bg-bg-base',
          'rounded-full',
          'text-sm text-text-primary',
          'placeholder:text-text-muted',
          // 边框
          'border border-border',
          'focus:border-accent focus:outline-none',
          // 过渡
          'transition-colors',
          // 禁用状态
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      />

      {/* 发送按钮 */}
      <button
        onClick={handleSend}
        disabled={!showSendButton}
        className={cn(
          // 基础样式
          'flex items-center justify-center',
          'w-10 h-10',
          'rounded-full',
          // 颜色
          showSendButton
            ? 'bg-accent text-bg-base hover:bg-accent/90'
            : 'bg-bg-base text-text-muted',
          // 过渡
          'transition-all',
          // 禁用
          !showSendButton && 'cursor-not-allowed'
        )}
        aria-label="发送"
      >
        <Send className="w-4 h-4" />
      </button>
    </div>
  );
});

export { TextInput };
