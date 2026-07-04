'use client';

import { useState, useEffect } from 'react';

/**
 * PWA 安装提示组件
 * 检测是否为 PWA 模式，如果不是则显示安装提示
 */
export function PWAInstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // 检查是否已经是 PWA 模式
    const isStandalone = 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) {
      return;
    }

    // 检测是否为 iOS
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(ios);

    // 检测是否已经显示过提示
    const hasShown = localStorage.getItem('pwa-prompt-shown');
    if (hasShown) {
      return;
    }

    // 对于 Android/Chrome，监听 beforeinstallprompt 事件
    if (!ios) {
      const handler = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
        setShowPrompt(true);
      };
      window.addEventListener('beforeinstallprompt', handler);
      return () => window.removeEventListener('beforeinstallprompt', handler);
    }

    // 对于 iOS，延迟显示提示
    const timer = setTimeout(() => {
      setShowPrompt(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    }
    localStorage.setItem('pwa-prompt-shown', 'true');
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-prompt-shown', 'true');
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 animate-slideIn">
      <div className="glass-card rounded-2xl p-4 shadow-lg max-w-sm mx-auto">
        {isIOS ? (
          // iOS 安装提示
          <div className="text-center">
            <div className="text-sm text-text-primary mb-2">
              添加到主屏幕获得更好体验
            </div>
            <div className="text-xs text-text-muted mb-3">
              点击 Safari 底部的分享按钮，然后选择"添加到主屏幕"
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-text-secondary">
              <span className="text-lg">↑</span>
              <span>点击分享按钮</span>
            </div>
            <button
              onClick={handleDismiss}
              className="mt-3 text-xs text-text-muted hover:text-text-primary transition-colors"
            >
              我知道了
            </button>
          </div>
        ) : (
          // Android/Chrome 安装提示
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="text-sm text-text-primary font-medium">
                安装拖拖语音助手
              </div>
              <div className="text-xs text-text-muted">
                添加到主屏幕，获得原生应用体验
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleDismiss}
                className="px-3 py-1.5 text-xs text-text-muted hover:text-text-primary transition-colors"
              >
                稍后
              </button>
              <button
                onClick={handleInstall}
                className="px-4 py-1.5 text-xs font-medium text-white bg-primary rounded-full hover:bg-primary/90 transition-colors"
              >
                安装
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
