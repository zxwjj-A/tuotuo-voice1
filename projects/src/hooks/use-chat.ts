/**
 * 对话编排器 Hook — 拖拖语音助手
 *
 * 这是核心 Hook，协调 ASR → API → TTS 的完整对话流程。
 * 状态机：idle → listening → processing → speaking → idle
 *
 * @module hooks/use-chat
 *
 * @example
 * ```typescript
 * const { messages, phase, toggleVoice, sendMessage } = useChat();
 *
 * // 点击语音按钮
 * toggleVoice(); // 开始识别
 * toggleVoice(); // 停止识别并发送
 *
 * // 手动发送消息
 * sendMessage('你好');
 * ```
 */

'use client';

import { useCallback, useEffect, useRef, useReducer } from 'react';
import type {
  ChatResult,
  Message,
  VoicePhase,
} from '@/lib/types';
import { useVoiceRecognition } from './use-voice-recognition';
import { useTTS } from './use-tts';
import { useConversation } from './use-conversation';
import { useSettings } from './use-settings';
import { logger } from '@/lib/logger';
import { TIMEOUT, MAX_HISTORY_ROUNDS } from '@/lib/constants';
import { generateId } from '@/lib/utils';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 内部状态
 */
interface ChatState {
  phase: VoicePhase;
  messages: Message[];
  error: string | null;
}

/**
 * 状态动作
 */
type ChatAction =
  | { type: 'SET_PHASE'; phase: VoicePhase }
  | { type: 'ADD_MESSAGE'; message: Message }
  | { type: 'UPDATE_MESSAGE'; id: string; patch: Partial<Message> }
  | { type: 'CLEAR_MESSAGES' }
  | { type: 'SET_ERROR'; error: string }
  | { type: 'CLEAR_ERROR' };

/**
 * 状态机合法跳转表
 */
const VALID_TRANSITIONS: Record<VoicePhase, VoicePhase[]> = {
  idle: ['listening'],
  listening: ['processing', 'idle'],
  processing: ['speaking', 'idle'],
  speaking: ['idle', 'listening'],
};

// ═══════════════════════════════════════════════════════════════════════════════
// Reducer
// ═══════════════════════════════════════════════════════════════════════════════

const initialState: ChatState = {
  phase: 'idle',
  messages: [],
  error: null,
};

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SET_PHASE':
      // 如果目标状态与当前状态相同，跳过
      if (state.phase === action.phase) {
        return state;
      }
      // 验证状态跳转合法性
      if (!VALID_TRANSITIONS[state.phase].includes(action.phase)) {
        logger.warn('Chat', `Invalid transition: ${state.phase} → ${action.phase}`);
        return state;
      }
      return { ...state, phase: action.phase };

    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.message] };

    case 'UPDATE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.id === action.id ? { ...m, ...action.patch } : m
        ),
      };

    case 'CLEAR_MESSAGES':
      return { ...state, messages: [], error: null };

    case 'SET_ERROR':
      return { ...state, error: action.error };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    default:
      return state;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Hook
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * 对话编排器 Hook
 *
 * 协调语音识别、API 调用、语音播报的完整流程。
 */
export function useChat(): ChatResult {
  // ─── 内部状态 ───
  const [state, dispatch] = useReducer(chatReducer, initialState);

  // ─── 子 Hook ───
  const voiceRecognition = useVoiceRecognition();
  const tts = useTTS();
  const { conversation, addMessage, updateMessage, clearMessages } = useConversation();
  const { settings } = useSettings();

  // ─── Refs ───
  const abortControllerRef = useRef<AbortController | null>(null);
  const streamingBufferRef = useRef('');
  const latestAssistantMsgIdRef = useRef<string | null>(null);
  const finalTranscriptRef = useRef('');

  // ─── 同步 conversation → state（初始化） ───
  useEffect(() => {
    if (state.messages.length === 0 && conversation.messages.length > 0) {
      conversation.messages.forEach((msg) => {
        dispatch({ type: 'ADD_MESSAGE', message: msg });
      });
    }
  }, [conversation.messages]);

  // ─── 监听语音识别最终结果 ───
  useEffect(() => {
    // 当识别结果变化时，保存到 ref
    finalTranscriptRef.current = voiceRecognition.finalTranscript;
  }, [voiceRecognition.finalTranscript]);

  // ─── 监听语音识别状态变化 ───
  useEffect(() => {
    // 当 voiceRecognition phase 变化时，同步到 chat state
    if (voiceRecognition.phase === 'processing' && state.phase === 'listening') {
      // 语音识别完成，准备发送
      const transcript = finalTranscriptRef.current;
      if (transcript.trim()) {
        // 内部调用 sendMessage（通过 ref 避免循环依赖）
        sendMessageRef.current(transcript.trim());
      } else {
        dispatch({ type: 'SET_PHASE', phase: 'idle' });
      }
    } else if (voiceRecognition.phase === 'idle' && state.phase === 'listening') {
      // 用户取消或无结果
      dispatch({ type: 'SET_PHASE', phase: 'idle' });
    }
  }, [voiceRecognition.phase, state.phase]);

  // ─── 监听语音识别错误 ───
  useEffect(() => {
    if (voiceRecognition.error) {
      logger.error('Chat', 'Voice recognition error', { error: voiceRecognition.error });
      // 设置错误信息（无论当前状态）
      dispatch({ type: 'SET_ERROR', error: voiceRecognition.error });
      // 确保状态恢复到 idle
      if (state.phase !== 'idle') {
        dispatch({ type: 'SET_PHASE', phase: 'idle' });
      }
    }
  }, [voiceRecognition.error, state.phase]);

  // ─── 监听 TTS 状态 ───
  useEffect(() => {
    if (tts.isSpeaking && state.phase !== 'speaking') {
      dispatch({ type: 'SET_PHASE', phase: 'speaking' });
    } else if (!tts.isSpeaking && state.phase === 'speaking') {
      dispatch({ type: 'SET_PHASE', phase: 'idle' });
    }
  }, [tts.isSpeaking, state.phase]);

  // ═══════════════════════════════════════════════════════════════════════════════
  // API 请求
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * 调用 API 获取助手回复（SSE 流式）
   */
  const fetchAssistantResponse = useCallback(async (userMessage: string) => {
    // 取消前一次请求
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // 构造历史消息（最近 N 轮）
    const history = state.messages
      .slice(-MAX_HISTORY_ROUNDS * 2)
      .filter((m) => m.status === 'done')
      .map((m) => ({ role: m.role, content: m.content }));

    // 创建助手消息（占位）
    const assistantMsgId = generateId();
    latestAssistantMsgIdRef.current = assistantMsgId;
    streamingBufferRef.current = '';

    const assistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      status: 'streaming',
    };

    dispatch({ type: 'ADD_MESSAGE', message: assistantMsg });
    addMessage(assistantMsg);

    dispatch({ type: 'SET_PHASE', phase: 'processing' });

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, history }),
        signal: AbortSignal.timeout(TIMEOUT.API_REQUEST),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();

      // SSE 流式读取
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();
            if (data === '[DONE]') {
              // 流结束
              dispatch({
                type: 'UPDATE_MESSAGE',
                id: assistantMsgId,
                patch: { status: 'done' },
              });
              updateMessage(assistantMsgId, { status: 'done' });

              // 如果 autoSpeak 开启，播报回复
              if (settings.autoSpeak && streamingBufferRef.current) {
                tts.speak(streamingBufferRef.current);
              }

              logger.info('Chat', 'Stream completed', { msgId: assistantMsgId });
            } else {
              try {
                const parsed = JSON.parse(data);
                if (parsed.text) {
                  streamingBufferRef.current += parsed.text;
                  dispatch({
                    type: 'UPDATE_MESSAGE',
                    id: assistantMsgId,
                    patch: { content: streamingBufferRef.current },
                  });
                  // 同步到 conversation（debounce 在 useConversation 内部处理）
                  updateMessage(assistantMsgId, { content: streamingBufferRef.current });
                } else if (parsed.error) {
                  throw new Error(parsed.error);
                }
              } catch (parseErr) {
                logger.warn('Chat', 'Failed to parse SSE data', { data });
              }
            }
          }
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        logger.info('Chat', 'Request aborted');
        return;
      }

      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      logger.error('Chat', 'API request failed', { error: errorMsg });

      dispatch({
        type: 'UPDATE_MESSAGE',
        id: assistantMsgId,
        patch: { status: 'error', content: `请求失败: ${errorMsg}` },
      });
      updateMessage(assistantMsgId, { status: 'error' });

      dispatch({ type: 'SET_PHASE', phase: 'idle' });
    }
  }, [state.messages, settings.autoSpeak, tts, addMessage, updateMessage]);

  // ═══════════════════════════════════════════════════════════════════════════════
  // 操作方法
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * 发送文本消息
   */
  const sendMessage = useCallback((text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: text.trim(),
      timestamp: Date.now(),
      status: 'done',
    };

    dispatch({ type: 'ADD_MESSAGE', message: userMsg });
    addMessage(userMsg);

    dispatch({ type: 'SET_PHASE', phase: 'processing' });

    fetchAssistantResponse(text.trim());
  }, [addMessage, fetchAssistantResponse]);

  // 用 ref 保存 sendMessage，供 useEffect 使用
  const sendMessageRef = useRef(sendMessage);
  sendMessageRef.current = sendMessage;

  /**
   * 切换语音状态
   */
  const toggleVoice = useCallback(() => {
    switch (state.phase) {
      case 'idle':
        // 开始语音识别
        dispatch({ type: 'SET_PHASE', phase: 'listening' });
        voiceRecognition.start();
        logger.info('Chat', 'Voice recognition started');
        break;

      case 'listening':
        // 停止语音识别（等待 onend 触发发送）
        voiceRecognition.stop();
        break;

      case 'speaking':
        // 打断播报，开始新的识别
        tts.stop();
        dispatch({ type: 'SET_PHASE', phase: 'listening' });
        voiceRecognition.start();
        logger.info('Chat', 'Interrupted TTS, start new recognition');
        break;

      default:
        // processing 状态不允许切换
        logger.warn('Chat', `Cannot toggle voice in ${state.phase} state`);
    }
  }, [state.phase, voiceRecognition, tts]);

  /**
   * 开始语音识别（长按按下）
   * 仅在 idle/speaking 状态可用
   */
  const startListening = useCallback(() => {
    if (state.phase === 'idle') {
      dispatch({ type: 'SET_PHASE', phase: 'listening' });
      voiceRecognition.start();
      logger.info('Chat', 'Voice recognition started (press)');
    } else if (state.phase === 'speaking') {
      // 打断播报，开始新的识别
      tts.stop();
      dispatch({ type: 'SET_PHASE', phase: 'listening' });
      voiceRecognition.start();
      logger.info('Chat', 'Interrupted TTS, start new recognition (press)');
    } else {
      logger.warn('Chat', `Cannot start listening in ${state.phase} state`);
    }
  }, [state.phase, voiceRecognition, tts]);

  /**
   * 停止语音识别并发送（长按松开）
   * 仅在 listening 状态可用
   */
  const stopListening = useCallback(() => {
    if (state.phase === 'listening') {
      voiceRecognition.stop();
      logger.info('Chat', 'Voice recognition stopped (release)');
    } else {
      logger.warn('Chat', `Cannot stop listening in ${state.phase} state`);
    }
  }, [state.phase, voiceRecognition]);

  /**
   * 重试失败的消息
   */
  const retryMessage = useCallback((id: string) => {
    const msg = state.messages.find((m) => m.id === id);
    if (!msg || msg.role !== 'user' || msg.status !== 'error') {
      logger.warn('Chat', 'Invalid retry target', { id });
      return;
    }

    // 重置状态并重新发送
    dispatch({ type: 'SET_PHASE', phase: 'processing' });
    fetchAssistantResponse(msg.content);
  }, [state.messages, fetchAssistantResponse]);

  /**
   * 清空对话
   */
  const clearConversation = useCallback(() => {
    dispatch({ type: 'CLEAR_MESSAGES' });
    clearMessages();
    tts.stop();
    voiceRecognition.stop();
    dispatch({ type: 'SET_PHASE', phase: 'idle' });
    logger.info('Chat', 'Conversation cleared');
  }, [clearMessages, tts, voiceRecognition]);

  // ═══════════════════════════════════════════════════════════════════════════════
  // Cleanup（仅在组件卸载时执行）
  // ═══════════════════════════════════════════════════════════════════════════════

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      tts.stop();
      voiceRecognition.stop();
    };
  }, []); // 空数组：只在组件卸载时执行 cleanup

  // ═══════════════════════════════════════════════════════════════════════════════
  // 返回
  // ═══════════════════════════════════════════════════════════════════════════════

  return {
    messages: state.messages,
    phase: state.phase,
    error: state.error,
    interimTranscript: voiceRecognition.interimTranscript,
    volume: voiceRecognition.volume,
    sendMessage,
    toggleVoice,
    startListening,
    stopListening,
    retryMessage,
    clearConversation,
    clearError: () => dispatch({ type: 'CLEAR_ERROR' }),
  };
}