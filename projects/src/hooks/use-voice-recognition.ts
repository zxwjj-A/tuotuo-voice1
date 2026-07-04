/**
 * 语音识别 Hook — 拖拖语音助手
 *
 * 降级策略：讯飞语音识别 → Web Speech API → 模拟模式
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoicePhase, VoiceRecognitionResult } from '@/lib/types';
import { logger } from '@/lib/logger';

// ═══════════════════════════════════════════════════════════════════════════════
// 类型
// ═══════════════════════════════════════════════════════════════════════════════

interface VoiceState {
  phase: VoicePhase;
  interimTranscript: string;
  finalTranscript: string;
  volume: number;
  error: string | null;
}

interface SpeechRecognitionConstructorFn {
  new (): SpeechRecognition;
}

interface VolumeAnalyzer {
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
  source: MediaStreamAudioSourceNode | null;
  stream: MediaStream | null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 常量
// ═══════════════════════════════════════════════════════════════════════════════

const FFT_SIZE = 256;

// ═══════════════════════════════════════════════════════════════════════════════
// 辅助函数
// ═══════════════════════════════════════════════════════════════════════════════

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructorFn | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructorFn;
    webkitSpeechRecognition?: SpeechRecognitionConstructorFn;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

async function createVolumeAnalyzer(): Promise<VolumeAnalyzer> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = FFT_SIZE;
    analyser.smoothingTimeConstant = 0.8;
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);
    return { audioContext, analyser, source, stream };
  } catch {
    return { audioContext: null, analyser: null, source: null, stream: null };
  }
}

function getVolumeFromAnalyser(analyser: AnalyserNode | null): number {
  if (!analyser) return 0;
  const dataArray = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(dataArray);
  return dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length / 255;
}

function cleanupVolumeAnalyzer(analyzer: VolumeAnalyzer): void {
  analyzer.stream?.getTracks().forEach((t) => t.stop());
  if (analyzer.audioContext && analyzer.audioContext.state !== 'closed') {
    analyzer.audioContext.close();
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Hook
// ═══════════════════════════════════════════════════════════════════════════════

export function useVoiceRecognition(): VoiceRecognitionResult {
  const [state, setState] = useState<VoiceState>({
    phase: 'idle',
    interimTranscript: '',
    finalTranscript: '',
    volume: 0,
    error: null,
  });

  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported(!!getSpeechRecognitionConstructor());
  }, []);

  // Refs
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const analyzerRef = useRef<VolumeAnalyzer>({ audioContext: null, analyser: null, source: null, stream: null });
  const volumeRafRef = useRef<number | null>(null);
  const isListeningRef = useRef(false);
  const demoTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // 讯飞相关 refs
  const xfWsRef = useRef<WebSocket | null>(null);
  const xfStreamRef = useRef<MediaStream | null>(null);
  const xfAudioCtxRef = useRef<AudioContext | null>(null);
  const xfProcessorRef = useRef<ScriptProcessorNode | null>(null);

  // ─── 音量采样 ───

  const startVolumeSampling = useCallback(() => {
    const analyser = analyzerRef.current.analyser;
    if (!analyser) return;
    const sample = () => {
      setState((prev) => ({ ...prev, volume: getVolumeFromAnalyser(analyser) }));
      volumeRafRef.current = requestAnimationFrame(sample);
    };
    volumeRafRef.current = requestAnimationFrame(sample);
  }, []);

  const stopVolumeSampling = useCallback(() => {
    if (volumeRafRef.current !== null) {
      cancelAnimationFrame(volumeRafRef.current);
      volumeRafRef.current = null;
    }
    setState((prev) => ({ ...prev, volume: 0 }));
  }, []);

  // ─── 清理所有资源 ───

  const cleanupAll = useCallback(() => {
    // 清理 demo 定时器
    demoTimersRef.current.forEach(clearTimeout);
    demoTimersRef.current = [];

    // 清理 Web Speech API
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
      recognitionRef.current.onresult = null;
      recognitionRef.current.onend = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onaudiostart = null;
      recognitionRef.current.onaudioend = null;
      recognitionRef.current = null;
    }

    // 清理讯飞
    if (xfWsRef.current) {
      try { xfWsRef.current.close(); } catch { /* ignore */ }
      xfWsRef.current = null;
    }
    if (xfProcessorRef.current) {
      xfProcessorRef.current.disconnect();
      xfProcessorRef.current = null;
    }
    if (xfAudioCtxRef.current && xfAudioCtxRef.current.state !== 'closed') {
      xfAudioCtxRef.current.close();
      xfAudioCtxRef.current = null;
    }
    if (xfStreamRef.current) {
      xfStreamRef.current.getTracks().forEach((t) => t.stop());
      xfStreamRef.current = null;
    }

    // 清理音量分析器
    cleanupVolumeAnalyzer(analyzerRef.current);
    analyzerRef.current = { audioContext: null, analyser: null, source: null, stream: null };

    stopVolumeSampling();
    isListeningRef.current = false;
  }, [stopVolumeSampling]);

  // ─── 模拟模式 ───

  const startDemoMode = useCallback(() => {
    logger.info('ASR', 'Starting demo mode');
    isListeningRef.current = true;
    setState((prev) => ({ ...prev, phase: 'listening', error: null }));

    const t1 = setTimeout(() => {
      if (!isListeningRef.current) return;
      setState((prev) => ({ ...prev, interimTranscript: '你好' }));
    }, 1500);

    const t2 = setTimeout(() => {
      if (!isListeningRef.current) return;
      const text = '你好，我是拖拖，你的汽车语音助手';
      setState((prev) => ({
        ...prev,
        interimTranscript: '',
        finalTranscript: text,
        phase: 'processing',
        volume: 0,
      }));
      isListeningRef.current = false;
      logger.info('ASR', 'Demo done', { text });
    }, 3000);

    demoTimersRef.current = [t1, t2];
  }, []);

  // ─── 讯飞语音识别 ───

  const startXunfei = useCallback(async (): Promise<boolean> => {
    try {
      // 1. 获取鉴权 URL
      const res = await fetch('/api/asr');
      if (!res.ok) {
        logger.warn('XF-ASR', 'Auth API failed', { status: res.status });
        return false;
      }
      const data = await res.json();
      if (!data.success || !data.authUrl) {
        logger.warn('XF-ASR', 'No auth URL', data);
        return false;
      }

      const { appId, authUrl } = data as { appId: string; authUrl: string };
      logger.info('XF-ASR', 'Got auth URL');

      // 2. 获取麦克风
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { sampleRate: 16000, channelCount: 1 },
      });
      xfStreamRef.current = stream;

      // 3. 创建 WebSocket
      const ws = new WebSocket(authUrl);
      xfWsRef.current = ws;
      let frameIndex = 0;
      let finalText = '';

      return new Promise<boolean>((resolve) => {
        // 连接超时（5秒）
        const connTimeout = setTimeout(() => {
          logger.warn('XF-ASR', 'WebSocket connection timeout');
          try { ws.close(); } catch { /* ignore */ }
          resolve(false);
        }, 5000);

        ws.onopen = () => {
          clearTimeout(connTimeout);
          logger.info('XF-ASR', 'WebSocket connected');
          setState((prev) => ({ ...prev, phase: 'listening', error: null }));
          isListeningRef.current = true;

          // 创建音频处理
          const audioCtx = new AudioContext({ sampleRate: 16000 });
          xfAudioCtxRef.current = audioCtx;
          const source = audioCtx.createMediaStreamSource(stream);
          const processor = audioCtx.createScriptProcessor(4096, 1, 1);
          xfProcessorRef.current = processor;

          processor.onaudioprocess = (event) => {
            if (ws.readyState !== WebSocket.OPEN) return;
            const input = event.inputBuffer.getChannelData(0);
            const pcm = new Int16Array(input.length);
            for (let i = 0; i < input.length; i++) {
              const s = Math.max(-1, Math.min(1, input[i]));
              pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
            }

            // 转 base64
            const bytes = new Uint8Array(pcm.buffer);
            let binary = '';
            for (let i = 0; i < bytes.length; i++) {
              binary += String.fromCharCode(bytes[i]);
            }
            const base64 = btoa(binary);

            const isFirst = frameIndex === 0;
            const msg = {
              ...(isFirst ? {
                common: { app_id: appId },
                business: {
                  language: 'zh_cn',
                  domain: 'iat',
                  accent: 'mandarin',
                  vad_eos: 3000,
                  dwa: 'wpgs',
                },
              } : {}),
              data: {
                status: isFirst ? 0 : 1,
                format: 'audio/L16;rate=16000',
                encoding: 'raw',
                audio: base64,
              },
            };
            ws.send(JSON.stringify(msg));
            frameIndex++;
          };

          source.connect(processor);
          processor.connect(audioCtx.destination);
          resolve(true);
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.code !== 0) {
              logger.error('XF-ASR', 'Server error', { code: msg.code, message: msg.message });
              setState((prev) => ({ ...prev, error: msg.message || '识别失败', phase: 'idle' }));
              cleanupAll();
              return;
            }

            const result = msg.data?.result;
            if (!result) return;

            // 解析结果
            const wsArr = result.ws || [];
            let text = '';
            for (const item of wsArr) {
              const cw = item.cw || [];
              for (const w of cw) {
                text += w.w || '';
              }
            }

            const isFinal = msg.data?.status === 2;
            if (isFinal) {
              finalText += text;
              setState((prev) => ({
                ...prev,
                interimTranscript: '',
                finalTranscript: finalText,
                phase: 'processing',
                volume: 0,
              }));
              logger.info('XF-ASR', 'Final', { text: finalText });
              cleanupAll();
            } else {
              // 动态修正（wpgs 模式）
              if (result.pgs === 'rpl' && result.rg) {
                // 替换模式，需要重新拼接
                // 简化处理：直接用当前 text 作为 interim
                setState((prev) => ({ ...prev, interimTranscript: finalText + text }));
              } else {
                setState((prev) => ({ ...prev, interimTranscript: finalText + text }));
              }
            }
          } catch (err) {
            logger.error('XF-ASR', 'Parse error', { err });
          }
        };

        ws.onerror = (event) => {
          clearTimeout(connTimeout);
          logger.warn('XF-ASR', 'WebSocket connection failed, will fallback');
          // 清理资源
          try { ws.close(); } catch { /* ignore */ }
          if (xfProcessorRef.current) {
            xfProcessorRef.current.disconnect();
            xfProcessorRef.current = null;
          }
          if (xfAudioCtxRef.current && xfAudioCtxRef.current.state !== 'closed') {
            xfAudioCtxRef.current.close();
            xfAudioCtxRef.current = null;
          }
          if (xfStreamRef.current) {
            xfStreamRef.current.getTracks().forEach((t) => t.stop());
            xfStreamRef.current = null;
          }
          resolve(false);
        };

        ws.onclose = () => {
          logger.info('XF-ASR', 'WebSocket closed');
          if (isListeningRef.current) {
            // 异常关闭，如果有文本就用它
            if (finalText) {
              setState((prev) => ({
                ...prev,
                interimTranscript: '',
                finalTranscript: finalText,
                phase: 'processing',
                volume: 0,
              }));
            }
            cleanupAll();
          }
        };

        // 超时处理（15秒）
        setTimeout(() => {
          if (isListeningRef.current && ws.readyState === WebSocket.OPEN) {
            // 发送结束帧
            const msg = {
              data: { status: 2, format: 'audio/L16;rate=16000', encoding: 'raw', audio: '' },
            };
            ws.send(JSON.stringify(msg));
          }
        }, 15000);
      });
    } catch (err) {
      logger.error('XF-ASR', 'Start failed', { err });
      return false;
    }
  }, [cleanupAll]);

  // ─── Web Speech API ───

  const startWebSpeech = useCallback((): boolean => {
    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) return false;

    try {
      const recognition = new Ctor();
      recognitionRef.current = recognition;
      recognition.lang = 'zh-CN';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onaudiostart = () => {
        setState((prev) => ({ ...prev, phase: 'listening', error: null }));
        startVolumeSampling();
      };
      recognition.onaudioend = () => {
        stopVolumeSampling();
      };
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) final += t;
          else interim += t;
        }
        setState((prev) => ({
          ...prev,
          interimTranscript: interim,
          finalTranscript: prev.finalTranscript + final,
        }));
      };
      recognition.onend = () => {
        isListeningRef.current = false;
        setState((prev) => {
          if (prev.finalTranscript) {
            return { ...prev, phase: 'processing', interimTranscript: '' };
          }
          return { ...prev, phase: 'idle', interimTranscript: '', finalTranscript: '' };
        });
      };
      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        logger.error('ASR', `Web Speech error: ${event.error}`);
        if (event.error === 'network' || event.error === 'service-not-allowed') {
          // 降级到 demo
          cleanupAll();
          startDemoMode();
          return;
        }
        const msgs: Record<string, string> = {
          'not-allowed': '麦克风权限被拒绝',
          'no-speech': '未检测到语音',
          'audio-capture': '无法获取麦克风',
          'aborted': '已取消',
        };
        setState((prev) => ({
          ...prev,
          error: msgs[event.error] ?? `错误: ${event.error}`,
          phase: 'idle',
          interimTranscript: '',
          finalTranscript: '',
        }));
        isListeningRef.current = false;
        stopVolumeSampling();
      };

      recognition.start();
      isListeningRef.current = true;
      logger.info('ASR', 'Web Speech started');
      return true;
    } catch (err) {
      logger.error('ASR', 'Web Speech start failed', { err });
      return false;
    }
  }, [startVolumeSampling, stopVolumeSampling, cleanupAll, startDemoMode]);

  // ─── 启动（降级策略） ───

  const start = useCallback(async () => {
    if (isListeningRef.current) {
      logger.warn('ASR', 'Already listening');
      return;
    }

    // 重置状态
    setState({
      phase: 'idle',
      interimTranscript: '',
      finalTranscript: '',
      volume: 0,
      error: null,
    });

    // 1. 尝试讯飞
    logger.info('ASR', 'Trying Xunfei ASR...');
    const xfOk = await startXunfei();
    if (xfOk) {
      logger.info('ASR', 'Using Xunfei ASR');
      return;
    }
    logger.warn('ASR', 'Xunfei failed, trying Web Speech API...');

    // 2. 尝试 Web Speech API
    const webOk = startWebSpeech();
    if (webOk) {
      logger.info('ASR', 'Web Speech API started');
      return;
    }
    logger.warn('ASR', 'Web Speech API not available, using demo mode');

    // 3. 降级到模拟模式
    startDemoMode();
  }, [startXunfei, startWebSpeech, startDemoMode]);

  // ─── 停止 ───

  const stop = useCallback(() => {
    // 讯飞：发送结束帧
    if (xfWsRef.current && xfWsRef.current.readyState === WebSocket.OPEN) {
      const msg = {
        data: { status: 2, format: 'audio/L16;rate=16000', encoding: 'raw', audio: '' },
      };
      xfWsRef.current.send(JSON.stringify(msg));
    }

    // Web Speech
    if (recognitionRef.current && isListeningRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
    }

    // Demo 模式：使用已有文本
    const wasDemo = demoTimersRef.current.length > 0;
    if (wasDemo && isListeningRef.current) {
      setState((prev) => {
        const text = prev.interimTranscript || prev.finalTranscript || '你好，我是拖拖';
        return { ...prev, interimTranscript: '', finalTranscript: text, phase: 'processing', volume: 0 };
      });
    }

    cleanupAll();
  }, [cleanupAll]);

  // ─── 重置 ───

  const reset = useCallback(() => {
    stop();
    setState({ phase: 'idle', interimTranscript: '', finalTranscript: '', volume: 0, error: null });
  }, [stop]);

  // ─── 清理 ───

  useEffect(() => {
    return () => {
      cleanupAll();
      if (volumeRafRef.current !== null) cancelAnimationFrame(volumeRafRef.current);
    };
  }, [cleanupAll]);

  return {
    phase: state.phase,
    interimTranscript: state.interimTranscript,
    finalTranscript: state.finalTranscript,
    volume: state.volume,
    error: state.error,
    isSupported,
    start,
    stop,
  };
}
