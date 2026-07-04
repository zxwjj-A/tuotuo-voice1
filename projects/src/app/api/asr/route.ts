/**
 * 讯飞语音识别鉴权 API
 * 生成 WebSocket 鉴权 URL
 */

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export const runtime = 'nodejs';

// 讯飞 API 配置
const XF_APP_ID = process.env.XF_APP_ID || '';
const XF_API_KEY = process.env.XF_API_KEY || '';
const XF_API_SECRET = process.env.XF_API_SECRET || '';

// 讯飞语音听写 API 地址
const XF_IAT_URL = 'wss://iat-api.xfyun.cn/v2/iat';

/**
 * 生成讯飞鉴权 URL
 */
function generateAuthUrl(): string {
  const date = new Date().toUTCString();
  const signatureOrigin = `host: iat-api.xfyun.cn\ndate: ${date}\nGET /v2/iat HTTP/1.1`;
  
  // 使用 HMAC-SHA256 签名
  const signature = crypto
    .createHmac('sha256', XF_API_SECRET)
    .update(signatureOrigin)
    .digest('base64');
  
  // 构建 authorization_origin
  const authorizationOrigin = `api_key="${XF_API_KEY}", algorithm="hmac-sha256", headers="host date request-line", signature="${signature}"`;
  
  // Base64 编码 authorization
  const authorization = Buffer.from(authorizationOrigin).toString('base64');
  
  // 构建最终 URL
  const url = new URL(XF_IAT_URL);
  url.searchParams.set('authorization', authorization);
  url.searchParams.set('date', date);
  url.searchParams.set('host', 'iat-api.xfyun.cn');
  
  return url.toString();
}

/**
 * GET /api/asr/auth
 * 返回讯飞语音识别鉴权 URL
 */
export async function GET() {
  try {
    // 检查环境变量
    if (!XF_APP_ID || !XF_API_KEY || !XF_API_SECRET) {
      console.error('[ASR Auth] Missing XF credentials');
      return NextResponse.json(
        { error: '讯飞语音识别未配置，请联系管理员配置 XF_APP_ID、XF_API_KEY、XF_API_SECRET' },
        { status: 500 }
      );
    }
    
    // 生成鉴权 URL
    const authUrl = generateAuthUrl();
    
    return NextResponse.json({
      success: true,
      appId: XF_APP_ID,
      authUrl,
    });
  } catch (error) {
    console.error('[ASR Auth] Error generating auth URL:', error);
    return NextResponse.json(
      { error: '生成鉴权 URL 失败' },
      { status: 500 }
    );
  }
}
