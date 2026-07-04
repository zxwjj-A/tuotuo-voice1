'use client';

import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from 'react';
import { logger } from '@/lib/logger';
import { getSettings, setSettings } from '@/lib/storage';
import { DEFAULT_SETTINGS, PERSIST_DEBOUNCE_MS } from '@/lib/constants';
import type { AppSettings, SettingsResult } from '@/lib/types';

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 1: Context 定义
// ═══════════════════════════════════════════════════════════════════════════════

interface SettingsContextValue extends SettingsResult {
  /** 重置为默认设置 */
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 2: Provider 组件
// ═══════════════════════════════════════════════════════════════════════════════

interface SettingsProviderProps {
  children: ReactNode;
}

/**
 * 设置 Provider
 *
 * - 从 localStorage 初始化设置
 * - 自动持久化设置变更（debounce 500ms）
 */
export function SettingsProvider({ children }: SettingsProviderProps): ReactNode {
  // 初始化：使用默认值（避免 hydration mismatch）
  const [settings, setSettingsState] = useState<AppSettings>(DEFAULT_SETTINGS);

  // Debounce 持久化
  const persistRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 客户端 mount 后从 localStorage 读取
  useEffect(() => {
    try {
      const stored = getSettings();
      logger.info('Settings', 'Loaded from storage', stored);
      setSettingsState(stored);
    } catch (err) {
      logger.warn('Settings', 'Failed to load, using defaults', err);
    }
  }, []);

  useEffect(() => {
    // 清除之前的定时器
    if (persistRef.current !== null) {
      clearTimeout(persistRef.current);
    }

    // 设置新的定时器
    persistRef.current = setTimeout(() => {
      try {
        const success = setSettings(settings);
        if (success) {
          logger.debug('Settings', 'Persisted successfully');
        } else {
          logger.warn('Settings', 'Persist failed');
        }
      } catch (err) {
        logger.warn('Settings', 'Persist error', err);
      }
    }, PERSIST_DEBOUNCE_MS);

    return () => {
      if (persistRef.current !== null) {
        clearTimeout(persistRef.current);
      }
    };
  }, [settings]);

  // 更新设置（部分更新）
  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...patch };
      logger.info('Settings', 'Updated', { from: prev, to: next });
      return next;
    });
  }, []);

  // 重置为默认设置
  const resetSettings = useCallback(() => {
    setSettingsState(DEFAULT_SETTINGS);
    logger.info('Settings', 'Reset to defaults');
  }, []);

  const value: SettingsContextValue = {
    settings,
    updateSettings,
    resetSettings,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 3: Hook 导出
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 获取设置 Hook
 *
 * @returns 设置状态与方法
 * @throws 如果在 SettingsProvider 外部使用
 */
export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);

  if (context === null) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }

  return context;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECTION 4: 类型导出（方便外部使用）
// ═══════════════════════════════════════════════════════════════════════════════

export type { SettingsProviderProps };