/**
 * VoiceWaveform 组件 — 拖拖语音助手
 *
 * 音量波形可视化，32 根波形条。
 * 状态颜色映射：
 * - listening: 薄荷绿
 * - speaking: 天蓝
 *
 * @module components/voice/voice-waveform
 */

'use client';

import { memo, useEffect, useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { VoicePhase } from '@/lib/types';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

export interface VoiceWaveformProps {
  /** 当前语音状态 */
  phase: VoicePhase;
  /** 麦克风音量（0 ~ 1） */
  volume: number;
  /** 波形条数量 */
  bars?: number;
  /** 自定义类名 */
  className?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 常量
// ═══════════════════════════════════════════════════════════════════════════════

const BAR_COUNT = 32;
const MIN_HEIGHT = 4;
const MAX_HEIGHT = 40;

// ═══════════════════════════════════════════════════════════════════════════════
// 组件
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * VoiceWaveform 组件
 *
 * 32 根波形条，音量驱动高度，状态驱动颜色。
 */
const VoiceWaveform = memo(function VoiceWaveform({
  phase,
  volume,
  bars = BAR_COUNT,
  className,
}: VoiceWaveformProps) {
  // ─── State（波形条高度）───
  const [barHeights, setBarHeights] = useState<number[]>(
    () => Array.from({ length: bars }, () => MIN_HEIGHT)
  );

  // ─── Ref（动画帧）───
  const rafRef = useRef<number | null>(null);

  // ─── 更新波形条高度 ───
  useEffect(() => {
    if (phase !== 'listening' && phase !== 'speaking') {
      // 非活跃状态，波形条归零
      setBarHeights(Array.from({ length: bars }, () => MIN_HEIGHT));
      return;
    }

    // 使用 volume 驱动波形条高度
    const updateBars = () => {
      const newHeights = Array.from({ length: bars }, (_, i) => {
        // 生成随机高度，基于 volume
        const randomFactor = Math.random() * 0.3 + 0.7;
        const targetHeight = MIN_HEIGHT + (MAX_HEIGHT - MIN_HEIGHT) * volume * randomFactor;
        
        // 添加位置差异（中间更高）
        const positionFactor = Math.sin((i / bars) * Math.PI) * 0.3 + 0.7;
        
        return Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, targetHeight * positionFactor));
      });

      setBarHeights(newHeights);
      rafRef.current = requestAnimationFrame(updateBars);
    };

    updateBars();

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [phase, volume, bars]);

  // ─── 状态颜色 ───
  const barColor = phase === 'listening' ? 'bg-mint' : phase === 'speaking' ? 'bg-sky' : 'bg-text-muted';

  // ─── 渲染 ───
  return (
    <div
      className={cn(
        'flex items-center justify-center gap-0.5',
        'h-12',
        className
      )}
      role="img"
      aria-label="音量波形"
    >
      {barHeights.map((height, i) => (
        <div
          key={i}
          className={cn(
            'w-1 rounded-full',
            barColor,
            'transition-all duration-75'
          )}
          style={{ height: `${height}px` }}
        />
      ))}
    </div>
  );
});

export { VoiceWaveform };