/**
 * Header 组件 — 拖拖语音助手
 *
 * 页面顶部导航栏，包含标题和功能入口。
 *
 * @module components/layout/header
 *
 * @example
 * ```tsx
 * // 主页面
 * <Header showSettings />
 *
 * // 设置页面
 * <Header showBack onBack={() => router.push('/')} />
 * ```
 */

'use client';

import { memo } from 'react';
import { Settings, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface HeaderProps {
  /** 是否显示设置按钮 */
  showSettings?: boolean;
  /** 是否显示返回按钮 */
  showBack?: boolean;
  /** 点击设置按钮回调 */
  onSettings?: () => void;
  /** 点击返回按钮回调 */
  onBack?: () => void;
  /** 自定义标题 */
  title?: string;
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Header 组件
 *
 * 极简设计，左侧返回/右侧设置，中间标题。
 */
const Header = memo(function Header({
  showSettings = false,
  showBack = false,
  onSettings,
  onBack,
  title = '拖拖',
  className,
}: HeaderProps) {
  return (
    <header
      className={cn(
        // 基础样式
        'sticky top-0 z-50',
        'flex items-center justify-between',
        'h-14 px-4',
        'bg-bg-base/95 backdrop-blur-sm',
        'border-b border-border',
        className
      )}
    >
      {/* 左侧：返回按钮 */}
      <div className="flex items-center min-w-[40px]">
        {showBack && (
          <button
            type="button"
            onClick={onBack}
            className={cn(
              // 按钮样式
              'flex items-center justify-center',
              'w-10 h-10',
              'rounded-full',
              'text-text-secondary',
              'hover:text-cyan hover:bg-bg-elevated',
              'transition-colors duration-200',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan'
            )}
            aria-label="返回"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* 中间：标题 */}
      <h1
        className={cn(
          // 标题样式
          'text-lg font-medium',
          'text-text-primary',
          'tracking-wide',
          'select-none'
        )}
      >
        {title}
      </h1>

      {/* 右侧：设置按钮 */}
      <div className="flex items-center min-w-[40px] justify-end">
        {showSettings && (
          <button
            type="button"
            onClick={onSettings}
            className={cn(
              // 按钮样式
              'flex items-center justify-center',
              'w-10 h-10',
              'rounded-full',
              'text-text-secondary',
              'hover:text-cyan hover:bg-bg-elevated',
              'transition-colors duration-200',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan'
            )}
            aria-label="设置"
          >
            <Settings className="w-5 h-5" />
          </button>
        )}
      </div>
    </header>
  );
});

export { Header };