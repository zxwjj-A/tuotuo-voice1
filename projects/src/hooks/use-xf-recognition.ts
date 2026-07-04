/**
 * 讯飞语音识别 Hook
 * 使用讯飞 WebSocket API 进行实时语音识别
 */

import { useState, useRef, useCallback } from 'react';
import { logger } from '@/lib/logger';

interface UseXFRecognitionOptions {
  language?: string;
  onInterimResult?: (text: string) => void;
  onFinalResult?: (text: string) => void;
  onError?: (error: Error) => void;
}

interface UseXFRecognitionReturn {
  isListening: boolean;
  start: () => Promise<void>;
  stop: () => void;
  interimTranscript: string;
  finalTranscript: string;
  error: string | null;
}

export function useXFRecognition(
  options: UseXFRecognitionOptions = {}
): UseXFRecognitionReturn {
  const { onInterimResult, onFinalResult, onError } = options;
  
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  
  /**
   * 获取讯飞鉴权 URL
   */
  const getAuthUrl = async (): Promise<{ appId: string; authUrl: string }> => {
    const response = await fetch('/api/asr');
    if (!response.ok) {
      throw new Error('获取讯飞鉴权失败');
    }
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || '获取讯飞鉴权失败');
    }
    return { appId: data.appId, authUrl: data.authUrl };
  };
  
  /**
   * 开始录音并识别
   */
  const start = useCallback(async () => {
    try {
      setError(null);
      setInterimTranscript('');
      setFinalTranscript('');
      
      // 获取鉴权 URL
      const { appId, authUrl } = await getAuthUrl();
      logger.info('XF-ASR', 'Auth URL obtained');
      
      // 获取麦克风权限
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
        },
      });
      mediaStreamRef.current = stream;
      logger.info('XF-ASR', 'Microphone access granted');
      
      // 创建 WebSocket 连接
      const ws = new WebSocket(authUrl);
      wsRef.current = ws;
      
      // 连接状态
      let frameIndex = 0;
      
      ws.onopen = () => {
        logger.info('XF-ASR', 'WebSocket connected');
        
        // 创建 AudioContext
        const audioContext = new AudioContext({ sampleRate: 16000 });
        audioContextRef.current = audioContext;
        
        // 创建音频处理节点
        const source = audioContext.createMediaStreamSource(stream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;
        
        processor.onaudioprocess = (event) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          
          const inputData = event.inputBuffer.getChannelData(0);
          const pcmData = new Int16Array(inputData.length);
          
          // 转换为 PCM 16bit
          for (let i = 0; i < inputData.length; i++) {
            const s = Math.max(-1, Math.min(1, inputData[i]));
            pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }
          
          // 转换为 Base64
          const base64Audio = btoa(
            String.fromCharCode(...new Uint8Array(pcmData.buffer))
          );
          
          // 发送音频数据
          const status = frameIndex === 0 ? 0 : 1; // 0: 第一帧, 1: 中间帧
          
          const message = {
            common: frameIndex === 0 ? { app_id: appId } : undefined,
            business: frameIndex === 0 ? {
              language: 'zh_cn',
              domain: 'iat',
              accent: 'mandarin',
              vad_eos: 3000,
              dwa: 'wpgs',
            } : undefined,
            data: {
              status,
              format: 'audio/L16;rate=16000',
              encoding: 'raw',
              audio: base64Audio,
            },
          };
          
          ws.send(JSON.stringify(message));
          frameIndex++;
        };
        
        source.connect(processor);
        processor.connect(audioContext.destination);
        
        setIsListening(true);
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.code !== 0) {
            logger.error('XF-ASR', 'Error from server', { message: data.message });
            setError(data.message || '识别失败');
            onError?.(new Error(data.message));
            stop();
            return;
          }
          
          const result = data.data?.result;
          if (!result) return;
          
          // 解析识别结果
          const wsResult = result.ws || [];
          let text = '';
          
          for (const item of wsResult) {
            const cw = item.cw || [];
            for (const word of cw) {
              text += word.w || '';
            }
          }
          
          // 判断是否是最终结果
          const isFinal = data.data?.status === 2;
          
          if (isFinal) {
            setFinalTranscript((prev) => prev + text);
            onFinalResult?.(text);
            logger.info('XF-ASR', 'Final result', { text });
          } else {
            setInterimTranscript(text);
            onInterimResult?.(text);
            logger.debug('XF-ASR', 'Interim result', { text });
          }
        } catch (err) {
          logger.error('XF-ASR', 'Parse error', { error: err });
        }
      };
      
      ws.onerror = (event) => {
        logger.error('XF-ASR', 'WebSocket error', { event });
        setError('连接失败');
        onError?.(new Error('WebSocket 连接失败'));
      };
      
      ws.onclose = () => {
        logger.info('XF-ASR', 'WebSocket closed');
        setIsListening(false);
      };
      
    } catch (err) {
      logger.error('XF-ASR', 'Start error', { error: err });
      const errorMessage = err instanceof Error ? err.message : '启动失败';
      setError(errorMessage);
      onError?.(err instanceof Error ? err : new Error(errorMessage));
    }
  }, [onInterimResult, onFinalResult, onError]);
  
  /**
   * 停止录音
   */
  const stop = useCallback(() => {
    logger.info('XF-ASR', 'Stopping recognition');
    
    // 发送结束帧
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const message = {
        data: {
          status: 2,
          format: 'audio/L16;rate=16000',
          encoding: 'raw',
          audio: '',
        },
      };
      wsRef.current.send(JSON.stringify(message));
    }
    
    // 关闭 WebSocket
    setTimeout(() => {
      wsRef.current?.close();
      wsRef.current = null;
    }, 500);
    
    // 停止麦克风
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    
    // 关闭 AudioContext
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    // 断开处理器
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    
    setIsListening(false);
  }, []);
  
  return {
    isListening,
    start,
    stop,
    interimTranscript,
    finalTranscript,
    error,
  };
}
