/**
 * VoicePanel 组件 — 拖拖语音助手
 *
 * 语音交互区容器，整合：
 * - VoiceButton（语音按钮）
 * - VoiceWaveform（波形显示）
 * - TranscriptPreview（实时识别文字）
 *
 * 状态驱动子组件显示：
 * - idle: 仅按钮
 * - listening: 按钮 + 波形 + 实时文字
 * - processing: 按钮（旋转加载）
 * - speaking: 按钮 + 波形
 *
 * @module components/voice/voice-panel
 */

'use client';

import { memo } from 'react';
import { cn } from '@/lib/utils';
import type { VoicePhase } from '@/lib/types';
import { VoiceButton } from './voice-button';
import { VoiceWaveform } from './voice-waveform';
import { TranscriptPreview } from './transcript-preview';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface VoicePanelProps {
  /** 当前语音状态 */
  phase: VoicePhase;
  /** 麦克风音量（0 ~ 1） */
  volume: number;
  /** 实时识别文字 */
  interimTranscript: string;
  /** 错误信息（如有） */
  error?: string | null;
  /** 按下回调（开始录音） */
  onPress: () => void;
  /** 松开回调（停止录音并发送） */
  onRelease: () => void;
  /** 清除错误回调 */
  onClearError?: () => void;
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * VoicePanel 组件
 *
 * 语音交互区的完整容器。
 * 长按说话，松开停止。
 */
const VoicePanel = memo(function VoicePanel({
  phase,
  volume,
  interimTranscript,
  error,
  onPress,
  onRelease,
  onClearError,
  className,
}: VoicePanelProps) {
  // 是否显示波形（listening/speaking 状态）
  const showWaveform = phase === 'listening' || phase === 'speaking';

  // 是否显示实时文字（listening 状态）
  const showTranscript = phase === 'listening' && interimTranscript.length > 0;

  return (
    <div
      className={cn(
        // 基础样式
        'flex flex-col items-center justify-center',
        'gap-4',
        'py-6',
        'bg-bg-base',
        className
      )}
    >
      {/* 实时识别文字（listening 时显示） */}
      {showTranscript && (
        <TranscriptPreview text={interimTranscript} />
      )}

      {/* 波形显示（listening/speaking 时显示） */}
      {showWaveform && (
        <VoiceWaveform phase={phase} volume={volume} />
      )}

      {/* 错误提示 */}
      {error && (
        <div
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 text-sm cursor-pointer hover:bg-red-500/20 transition-colors"
          onClick={onClearError}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onClearError?.()}
        >
          <span className="text-red-500">⚠</span>
          <span>{error}</span>
        </div>
      )}

      {/* 语音按钮 */}
      <VoiceButton phase={phase} onPress={onPress} onRelease={onRelease} />

      {/* 提示文字 */}
      {!showTranscript && !showWaveform && phase === 'idle' && (
        <p className="text-xs text-text-muted select-none">
          长按说话
        </p>
      )}
    </div>
  );
});

export { VoicePanel };