/**
 * Coze 智能体代理接口 — 拖拖语音助手
 *
 * POST /api/chat
 * 接收用户消息，调用扣子智能体 API，返回 SSE 流式响应。
 *
 * @module app/api/chat/route
 */

import { NextRequest, NextResponse } from 'next/server';
import type { ChatRequest, ChatSSEChunk } from '@/lib/types';
import { logger } from '@/lib/logger';
import { TIMEOUT } from '@/lib/constants';

// ═══════════════════════════════════════════════════════════════════════════════
// 环境变量
// ═══════════════════════════════════════════════════════════════════════════════

const COZE_API_TOKEN = process.env.COZE_API_TOKEN;
const COZE_API_DOMAIN = process.env.COZE_API_DOMAIN || 'https://api.coze.cn';
const COZE_BOT_ID = process.env.COZE_BOT_ID;

// ═══════════════════════════════════════════════════════════════════════════════
// POST Handler
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * POST /api/chat
 *
 * 接收用户消息，调用扣子智能体 API，返回 SSE 流式响应。
 */
export async function POST(request: NextRequest) {
  try {
    // ─── 环境变量检查 ───
    if (!COZE_API_TOKEN) {
      logger.error('API', 'COZE_API_TOKEN not configured');
      return NextResponse.json(
        { error: '服务未配置，请联系管理员' },
        { status: 500 }
      );
    }

    if (!COZE_BOT_ID) {
      logger.error('API', 'COZE_BOT_ID not configured');
      return NextResponse.json(
        { error: '服务未配置，请联系管理员' },
        { status: 500 }
      );
    }

    // ─── 解析请求体 ───
    const body = await request.json() as ChatRequest;

    // ─── 参数校验 ───
    if (!body.message || typeof body.message !== 'string') {
      logger.warn('API', 'Invalid request: missing or invalid message');
      return NextResponse.json(
        { error: '参数错误：message 必填且为字符串' },
        { status: 400 }
      );
    }

    logger.info('API', 'Chat request received', {
      messageLength: body.message.length,
      historyCount: body.history?.length ?? 0,
    });

    // ─── 构造请求体 ───
    // 使用扣子智能体对话 API v3
    const requestBody = {
      bot_id: COZE_BOT_ID,
      user_id: 'tuotuo_user', // 固定用户 ID，如需隔离可动态生成
      additional_messages: [
        {
          role: 'user',
          content: body.message,
          content_type: 'text',
        },
      ],
      stream: true,
    };

    // ─── 调用扣子智能体 API ───
    const apiUrl = `${COZE_API_DOMAIN}/v3/chat`;
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${COZE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(TIMEOUT.COZE_UPSTREAM),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('API', 'Coze API error', {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });
      return NextResponse.json(
        { error: '智能体服务暂时不可用' },
        { status: 503 }
      );
    }

    // ─── 处理 SSE 流式响应 ───
    // 扣子 API v3 的 SSE 格式：
    // event: conversation.message.delta
    // data: {"content":"你","role":"assistant","type":"answer"}
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const reader = response.body?.getReader();
          if (!reader) {
            throw new Error('No response body');
          }

          const decoder = new TextDecoder();
          let buffer = '';
          let currentEvent = '';

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmedLine = line.trim();
              
              // 解析 event 行
              if (trimmedLine.startsWith('event:')) {
                currentEvent = trimmedLine.slice(6).trim();
                continue;
              }
              
              // 解析 data 行
              if (trimmedLine.startsWith('data:')) {
                const data = trimmedLine.slice(5).trim();
                
                if (data === '[DONE]' || currentEvent === 'done') {
                  controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                  continue;
                }

                try {
                  const parsed = JSON.parse(data);
                  
                  // 只处理 conversation.message.delta 事件中的 answer 类型消息
                  if (currentEvent === 'conversation.message.delta' && parsed.type === 'answer') {
                    const text = parsed.content || '';
                    if (text) {
                      const sseData: ChatSSEChunk = { text };
                      controller.enqueue(encoder.encode(`data: ${JSON.stringify(sseData)}\n\n`));
                    }
                  }
                } catch {
                  // 非 JSON 数据，忽略
                }
              }
              
              // 空行表示事件结束，重置 event
              if (trimmedLine === '') {
                currentEvent = '';
              }
            }
          }

          // 确保发送结束标记
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          logger.info('API', 'Stream completed');
        } catch (streamError) {
          const errorMsg = streamError instanceof Error
            ? streamError.message
            : 'Stream error';

          logger.error('API', 'Stream error', { error: errorMsg });

          const errorChunk: ChatSSEChunk = { error: errorMsg };
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(errorChunk)}\n\n`));
        } finally {
          controller.close();
        }
      },
    });

    // ─── 返回 SSE Response ───
    return new NextResponse(stream, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    logger.error('API', 'Unexpected error', { error: errorMsg });

    return NextResponse.json(
      { error: '请求处理失败' },
      { status: 500 }
    );
  }
}
