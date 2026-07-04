/**
 * ErrorBoundary 组件 — 拖拖语音助手
 *
 * React ErrorBoundary，捕获子组件渲染错误并展示错误页面。
 *
 * @module components/error-boundary
 */

'use client';

import { Component, type ReactNode, type ErrorInfo } from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { logger } from '@/lib/logger';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface ErrorBoundaryProps {
  /** 子组件 */
  children: ReactNode;
  /** 自定义类名 */
  className?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 错误页面组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 错误展示页面
 */
function ErrorPage({
  error,
  onRetry,
}: {
  error: Error | null;
  onRetry: () => void;
}) {
  return (
    <div
      className={cn(
        'flex-1 flex flex-col items-center justify-center',
        'px-8 py-12',
        'text-center',
        'bg-bg-base'
      )}
    >
      {/* 错误图标 */}
      <div
        className={cn(
          'w-16 h-16 mb-6',
          'flex items-center justify-center',
          'rounded-full',
          'bg-destructive/20',
          'text-destructive'
        )}
      >
        <span className="text-2xl">⚠️</span>
      </div>

      {/* 错误标题 */}
      <h2 className="text-lg font-medium text-text-primary mb-2">
        出错了
      </h2>

      {/* 错误描述 */}
      <p className="text-sm text-text-secondary max-w-xs mb-6">
        {error?.message || '应用遇到了一个错误，请点击重试'}
      </p>

      {/* 重试按钮 */}
      <button
        type="button"
        onClick={onRetry}
        className={cn(
          'flex items-center gap-2',
          'px-6 py-3',
          'rounded-full',
          'bg-cyan text-text-on-cyan',
          'hover:bg-cyan-bright',
          'transition-colors duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan'
        )}
      >
        <RefreshCw className="w-4 h-4" />
        <span className="text-sm font-medium">重试</span>
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ErrorBoundary 类组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * ErrorBoundary 组件
 *
 * 捕获子组件渲染错误，展示错误页面并提供重试功能。
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    logger.error('ErrorBoundary', 'Caught rendering error', {
      error: error.message,
      componentStack: errorInfo.componentStack,
    });
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <ErrorPage error={this.state.error} onRetry={this.handleRetry} />
      );
    }

    return this.props.children;
  }
}