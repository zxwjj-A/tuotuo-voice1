/**
 * HomePage Client Component — 拖拖语音助手
 *
 * 实际的页面逻辑，使用 useChat Hook 并整合所有组件。
 *
 * @module app/home-client
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useChat } from '@/hooks/use-chat';
import { Header } from '@/components/layout/header';
import { StatusBar } from '@/components/layout/status-bar';
import { ChatView } from '@/components/chat/chat-view';
import { VoicePanel } from '@/components/voice/voice-panel';
import { TextInput } from '@/components/input/text-input';
import { PWAInstallPrompt } from '@/components/pwa/pwa-install-prompt';
import { ErrorBoundary } from '@/components/error-boundary';
import { cn } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════════════════
// 主页面内容（不含 ErrorBoundary）
// ═══════════════════════════════════════════════════════════════════════════════

function PageContent() {
  const router = useRouter();

  // ─── useChat Hook ───
  const {
    messages,
    phase,
    interimTranscript,
    volume,
    error,
    startListening,
    stopListening,
    sendMessage,
    clearConversation,
    clearError,
  } = useChat();

  // ─── 导航到设置页 ───
  const handleOpenSettings = useCallback(() => {
    router.push('/settings');
  }, [router]);

  // ─── 返回主页（设置页使用）───
  const handleBack = useCallback(() => {
    router.push('/');
  }, [router]);

  // ─── 检查语音识别支持（客户端 mount 后）───
  const [isSupported, setIsSupported] = useState<boolean>(true); // 默认 true，避免 SSR 渲染提示
  const [isMounted, setIsMounted] = useState<boolean>(false);

  useEffect(() => {
    setIsMounted(true);
    const supported = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
    setIsSupported(supported);
  }, []);

  // ─── 渲染（避免 hydration mismatch）───

  return (
    <div
      className={cn(
        // 页面容器
        'flex flex-col',
        'h-screen',
        'bg-bg-base',
        'text-text-primary',
        'overflow-hidden'
      )}
    >
      {/* Header */}
      <Header showSettings onSettings={handleOpenSettings} />

      {/* StatusBar */}
      <StatusBar phase={phase} />

      {/* ChatView（消息列表） */}
      <ChatView messages={messages} />

      {/* VoicePanel（语音交互区） */}
      <VoicePanel
        phase={phase}
        volume={volume}
        interimTranscript={interimTranscript}
        error={error}
        onPress={startListening}
        onRelease={stopListening}
        onClearError={clearError}
        className={cn(
          'border-t border-border',
          'bg-bg-surface/50'
        )}
      />

      {/* TextInput（文字输入区） */}
      <TextInput
        onSend={sendMessage}
        disabled={phase !== 'idle'}
        placeholder="输入消息，按回车发送..."
      />

      {/* 不支持提示（底部） */}
      {!isSupported && (
        <div className="px-4 py-2 text-center text-xs text-text-muted bg-bg-surface">
          当前浏览器不支持语音识别，请使用 Chrome 或 Edge
        </div>
      )}

      {/* PWA 安装提示 */}
      <PWAInstallPrompt />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// HomePage（带 ErrorBoundary）
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * HomePage 组件
 *
 * 包含 ErrorBoundary。SettingsProvider 已在 layout.tsx 中提供。
 */
export function HomePage() {
  return (
    <ErrorBoundary>
      <PageContent />
    </ErrorBoundary>
  );
}