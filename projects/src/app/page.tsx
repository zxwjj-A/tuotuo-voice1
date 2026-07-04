/**
 * 对话主页 — 拖拖语音助手
 *
 * 整合所有组件：
 * - Header（顶部导航）
 * - StatusBar（状态栏）
 * - ChatView（消息列表）
 * - VoicePanel（语音交互区）
 * - ErrorBoundary（错误边界）
 *
 * @module app/page
 */

import type { Metadata } from 'next';
import { HomePage } from './home-client';

export const metadata: Metadata = {
  title: '拖拖 - 汽车语音助手',
  description: '拖拖是你的智能汽车语音助手，支持语音交互，陪伴你的每一次出行',
};

/**
 * 主页面（Server Component）
 *
 * 仅负责 metadata 和导入 Client Component。
 */
export default function Page() {
  return <HomePage />;
}