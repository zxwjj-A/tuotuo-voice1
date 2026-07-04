'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { TTSResult } from '@/lib/types';
import { logger } from '@/lib/logger';

/**
 * 语音播报 Hook — 封装 Speech Synthesis API
 *
 * 特性：
 * - 按句分段播报（句号/问号/感叹号切分）
 * - 第一句出来立即开始播放
 * - 静默降级处理（错误不阻塞对话）
 * - 支持 autoSpeak 设置
 *
 * @returns {TTSResult} 播报状态与操作方法
 */
export function useTTS(): TTSResult {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const sentenceQueueRef = useRef<string[]>([]);
  const isProcessingQueueRef = useRef(false);

  /**
   * 检测浏览器支持
   */
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  /**
   * 按句分段切分文本
   * 规则：按句号、问号、感叹号切分，保留分隔符
   */
  const splitIntoSentences = useCallback((text: string): string[] => {
    if (!text || text.trim() === '') return [];

    // 按句号、问号、感叹号切分，保留分隔符
    const sentences = text.split(/(?<=[。！？!?.])/g).filter(s => s.trim() !== '');
    
    // 如果没有分隔符，返回整个文本
    if (sentences.length === 0 && text.trim() !== '') {
      return [text.trim()];
    }

    return sentences;
  }, []);

  /**
   * 处理队列中的句子
   * 逐句播报，第一句出来立即开始
   */
  const processQueue = useCallback(() => {
    if (!isSupported || isProcessingQueueRef.current) return;

    isProcessingQueueRef.current = true;

    const speakNextSentence = () => {
      if (sentenceQueueRef.current.length === 0) {
        isProcessingQueueRef.current = false;
        setIsSpeaking(false);
        currentUtteranceRef.current = null;
        return;
      }

      const sentence = sentenceQueueRef.current.shift();
      if (!sentence) {
        isProcessingQueueRef.current = false;
        setIsSpeaking(false);
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.lang = 'zh-CN';
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
          setIsSpeaking(true);
        };

        utterance.onend = () => {
          currentUtteranceRef.current = null;
          // 继续播报下一句
          speakNextSentence();
        };

        utterance.onerror = (event) => {
          logger.warn('TTS', `Playback error: ${event.error}`);
          currentUtteranceRef.current = null;
          // 静默降级：继续播报下一句
          speakNextSentence();
        };

        currentUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        logger.warn('TTS', 'Failed to create utterance', err);
        // 静默降级：跳过当前句子，继续下一句
        speakNextSentence();
      }
    };

    // 开始播报第一句
    speakNextSentence();
  }, [isSupported]);

  /**
   * 停止播报
   * 取消当前播报，清空队列
   */
  const stop = useCallback(() => {
    if (!isSupported) return;

    // 取消所有播报
    window.speechSynthesis.cancel();

    // 清空队列
    sentenceQueueRef.current = [];
    setIsSpeaking(false);

    logger.debug('TTS', 'Playback stopped');
  }, [isSupported]);

  /**
   * 播报文本
   * 将文本切分为句子，加入队列
   */
  const speak = useCallback((text: string) => {
    if (!isSupported) {
      logger.warn('TTS', 'Speech synthesis not supported');
      return;
    }

    if (!text || text.trim() === '') {
      logger.debug('TTS', 'Empty text, skipping');
      return;
    }

    // 停止当前播报，清空队列
    stop();

    // 切分文本为句子
    const sentences = splitIntoSentences(text);
    sentenceQueueRef.current = sentences;

    logger.info('TTS', `Starting playback: ${sentences.length} sentences`);

    // 开始处理队列
    processQueue();
  }, [isSupported, splitIntoSentences, processQueue]);

  /**
   * 资源清理
   * useEffect cleanup 中必须取消播报
   */
  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
        sentenceQueueRef.current = [];
        isProcessingQueueRef.current = false;
        logger.debug('TTS', 'Cleanup: cancelled all speech');
      }
    };
  }, [isSupported]);

  /**
   * 处理标签页可见性变化
   * 标签页不可见时暂停播报（可选）
   */
  useEffect(() => {
    if (!isSupported) return;

    const handleVisibilityChange = () => {
      if (document.hidden && isSpeaking) {
        // 可选：标签页隐藏时停止播报
        // 当前设计：继续播报，不中断
        logger.debug('TTS', 'Tab hidden, speech continues');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isSupported, isSpeaking]);

  return {
    isSpeaking,
    speak,
    stop,
  };
}