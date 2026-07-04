/**
 * VoiceButton 组件 — 拖拖语音助手
 *
 * 圆形语音按钮，状态外观映射：
 * - idle: 青色，静态
 * - listening: 薄荷绿，发光+脉冲
 * - processing: 紫罗兰，旋转加载
 * - speaking: 天蓝，发声动画
 *
 * @module components/voice/voice-button
 */

'use client';

import { memo } from 'react';
import { motion, type TargetAndTransition, type Transition } from 'framer-motion';
import { Mic, Loader2, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VoicePhase } from '@/lib/types';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface VoiceButtonProps {
  /** 当前语音状态 */
  phase: VoicePhase;
  /** 按下回调（开始录音） */
  onPress: () => void;
  /** 松开回调（停止录音并发送） */
  onRelease: () => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 状态配置
// ═══════════════════════════════════════════════════════════════════════════════

type PhaseConfig = {
  icon: typeof Mic;
  bgColor: string;
  glowColor: string;
  label: string;
  animate: TargetAndTransition;
};

const PHASE_CONFIG: Record<VoicePhase, PhaseConfig> = {
  idle: {
    icon: Mic,
    bgColor: 'bg-cyan',
    glowColor: 'shadow-cyan/50',
    label: '开始对话',
    animate: {},
  },
  listening: {
    icon: Mic,
    bgColor: 'bg-mint',
    glowColor: 'shadow-mint/50',
    label: '正在聆听',
    animate: { scale: [1, 1.05, 1] },
  },
  processing: {
    icon: Loader2,
    bgColor: 'bg-violet',
    glowColor: 'shadow-violet/50',
    label: '思考中',
    animate: { rotate: 360 },
  },
  speaking: {
    icon: Volume2,
    bgColor: 'bg-sky',
    glowColor: 'shadow-sky/50',
    label: '正在播报',
    animate: { scale: [1, 1.1, 1] },
  },
};

// 动画过渡配置
const ANIMATION_TRANSITION: Record<VoicePhase, Transition> = {
  idle: {},
  listening: { repeat: Infinity, duration: 1.5 },
  processing: { repeat: Infinity, duration: 1, ease: 'linear' },
  speaking: { repeat: Infinity, duration: 0.8 },
};

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * VoiceButton 组件
 *
 * 状态驱动的圆形语音按钮，带发光效果和动画。
 * 长按说话，松开停止。
 */
const VoiceButton = memo(function VoiceButton({
  phase,
  onPress,
  onRelease,
  disabled = false,
  className,
}: VoiceButtonProps) {
  const config = PHASE_CONFIG[phase];
  const Icon = config.icon;

  // 处理指针离开（手指滑出按钮时停止录音）
  const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (phase === 'listening' && !disabled) {
      onRelease();
    }
  };

  return (
    <motion.button
      type="button"
      onPointerDown={(e) => {
        // 防止默认行为（如触摸滚动）
        e.preventDefault();
        if (!disabled && phase === 'idle') {
          onPress();
        }
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        if (phase === 'listening' && !disabled) {
          onRelease();
        }
      }}
      onPointerLeave={handlePointerLeave}
      disabled={disabled}
      animate={config.animate}
      transition={ANIMATION_TRANSITION[phase]}
      whileTap={{ scale: 0.95 }}
      className={cn(
        // 基础样式
        'relative flex items-center justify-center',
        'w-16 h-16',
        'rounded-full',
        // 背景色
        config.bgColor,
        // 发光效果（listening/processing/speaking 时更强）
        'shadow-lg',
        phase !== 'idle' && 'shadow-xl',
        config.glowColor,
        // 呼吸光晕动画
        phase === 'listening' && 'animate-voice-button-glow',
        // 禁用状态
        disabled && 'opacity-50 cursor-not-allowed',
        // 过渡
        'transition-shadow duration-300',
        // focus-visible
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base',
        className
      )}
      aria-label={config.label}
      aria-pressed={phase !== 'idle'}
    >
      {/* 图标 */}
      <Icon
        className={cn(
          'w-7 h-7',
          'text-text-on-cyan',
          phase === 'processing' && 'animate-spin' // Loader2 自带旋转
        )}
      />

      {/* 外圈光环（listening 时显示） */}
      {phase === 'listening' && (
        <motion.div
          className={cn(
            'absolute inset-0',
            'rounded-full',
            'border-2 border-mint',
            'opacity-50'
          )}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.2, 0.5],
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
            ease: 'easeInOut',
          }}
        />
      )}
    </motion.button>
  );
});

export { VoiceButton };