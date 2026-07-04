import type { Metadata } from 'next';
import { SettingsClient } from './settings-client';

export const metadata: Metadata = {
  title: '设置 - 拖拖',
  description: '调整拖拖语音助手的声音和交互设置',
};

export default function SettingsPage() {
  return <SettingsClient />;
}