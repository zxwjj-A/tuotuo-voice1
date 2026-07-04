'use client';

import { useRouter } from 'next/navigation';
import { useSettings } from '@/hooks/use-settings';
import { Header } from '@/components/layout/header';
import { logger } from '@/lib/logger';
import { DEFAULT_SETTINGS } from '@/lib/constants';
import type { AppSettings } from '@/lib/types';

// ═══════════════════════════════════════════════════════════════════════════════
// 设置项组件
// ═══════════════════════════════════════════════════════════════════════════════

interface SettingItemProps {
  label: string;
  description?: string;
  children: React.ReactNode;
}

function SettingItem({ label, description, children }: SettingItemProps) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-border/20">
      <div className="flex-1">
        <div className="text-sm font-medium text-text-primary">{label}</div>
        {description && (
          <div className="text-xs text-text-muted mt-1">{description}</div>
        )}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

// 开关组件
interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function Switch({ checked, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
        checked ? 'bg-primary' : 'bg-bg-surface'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

// 滑块组件
interface SliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
}

function Slider({ value, min, max, step, onChange, formatValue }: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="relative h-2 w-24 appearance-none rounded-full bg-bg-surface cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-primary
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:shadow-lg
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:hover:scale-110
          [&::-moz-range-thumb]:h-4
          [&::-moz-range-thumb]:w-4
          [&::-moz-range-thumb]:rounded-full
          [&::-moz-range-thumb]:bg-primary
          [&::-moz-range-thumb]:border-0
          [&::-moz-range-thumb]:cursor-pointer"
        style={{
          background: `linear-gradient(to right, var(--color-primary) ${percentage}%, var(--color-bg-surface) ${percentage}%)`,
        }}
      />
      <span className="text-xs text-text-muted w-8 text-right">
        {formatValue ? formatValue(value) : value.toFixed(1)}
      </span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// 设置页面主体
// ═══════════════════════════════════════════════════════════════════════════════

export function SettingsClient() {
  const router = useRouter();
  const { settings, updateSettings, resetSettings } = useSettings();

  const handleBack = () => {
    router.push('/');
  };

  const handleUpdate = (key: keyof AppSettings, value: boolean | number) => {
    updateSettings({ [key]: value });
    logger.info('Settings', 'Updated', { key, value });
  };

  const handleReset = () => {
    resetSettings();
    logger.info('Settings', 'Reset to defaults');
  };

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Header */}
      <Header title="设置" showBack onBack={handleBack} />

      {/* 内容区 */}
      <div className="flex-1 px-4 py-2">
        {/* 语音设置组 */}
        <div className="mb-6">
          <h2 className="text-xs text-text-muted uppercase tracking-wider mb-2 px-1">
            语音设置
          </h2>
          <div className="bg-bg-card rounded-xl px-4">
            <SettingItem
              label="自动播报"
              description="AI 回复后自动语音播报"
            >
              <Switch
                checked={settings.autoSpeak}
                onChange={(v) => handleUpdate('autoSpeak', v)}
              />
            </SettingItem>

            <SettingItem
              label="语速"
              description={`当前: ${settings.speechRate.toFixed(1)}x`}
            >
              <Slider
                value={settings.speechRate}
                min={0.5}
                max={2}
                step={0.1}
                onChange={(v) => handleUpdate('speechRate', v)}
                formatValue={(v) => `${v.toFixed(1)}x`}
              />
            </SettingItem>

            <SettingItem
              label="音调"
              description="调整语音音调高低"
            >
              <Slider
                value={settings.speechPitch}
                min={0.5}
                max={2}
                step={0.1}
                onChange={(v) => handleUpdate('speechPitch', v)}
              />
            </SettingItem>
          </div>
        </div>

        {/* 说明信息 */}
        <div className="mb-6">
          <h2 className="text-xs text-text-muted uppercase tracking-wider mb-2 px-1">
            关于
          </h2>
          <div className="bg-bg-card rounded-xl px-4 py-4">
            <div className="text-sm text-text-primary">拖拖</div>
            <div className="text-xs text-text-muted mt-1">
              你的汽车语音助手，随时为你提供帮助。
            </div>
            <div className="text-xs text-text-muted mt-3">
              版本: 1.0.0
            </div>
          </div>
        </div>

        {/* 重置按钮 */}
        <button
          onClick={handleReset}
          className="w-full py-3 text-sm text-text-muted bg-bg-card rounded-xl
            hover:bg-bg-surface transition-colors duration-200"
        >
          恢复默认设置
        </button>

        {/* 当前设置状态（调试用） */}
        <div className="mt-4 p-3 bg-bg-surface rounded-lg text-xs text-text-muted">
          <div className="font-medium mb-1">当前设置:</div>
          <div className="space-y-1">
            <div>autoSpeak: {settings.autoSpeak.toString()}</div>
            <div>speechRate: {settings.speechRate.toFixed(1)}</div>
            <div>speechPitch: {settings.speechPitch.toFixed(1)}</div>
            <div>voiceName: {settings.voiceName || '(默认)'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}