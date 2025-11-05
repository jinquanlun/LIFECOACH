import { GoogleGenerativeAI } from '@google/generative-ai';
import { buildChatPrompt } from '@/lib/prompts';
import { ScenarioType } from '@/types';

export async function POST(req: Request) {
  try {
    // 验证API密钥
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'Gemini API key not configured' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 解析请求
    const body = await req.json();
    const { message, scenario, sessionId } = body;

    if (!message || message.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: '消息不能为空' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (message.length > 1000) {
      return new Response(
        JSON.stringify({ error: '消息长度不能超过1000字' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 初始化Gemini AI
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
      }
    });

    // 构建完整prompt
    const fullPrompt = buildChatPrompt(scenario as ScenarioType, message);

    // 创建流式响应
    const readable = new ReadableStream({
      async start(controller) {
        try {
          const result = await model.generateContentStream(fullPrompt);

          // 发送开始标记
          controller.enqueue(
            new TextEncoder().encode(`data: ${JSON.stringify({ type: 'start', sessionId })}\n\n`)
          );

          // 流式发送内容
          for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            if (chunkText) {
              controller.enqueue(
                new TextEncoder().encode(
                  `data: ${JSON.stringify({
                    type: 'content',
                    content: chunkText,
                    sessionId
                  })}\n\n`
                )
              );
            }
          }

          // 发送结束标记
          controller.enqueue(
            new TextEncoder().encode(`data: ${JSON.stringify({ type: 'done', sessionId })}\n\n`)
          );

        } catch (error) {
          console.error('Gemini API error:', error);
          controller.enqueue(
            new TextEncoder().encode(
              `data: ${JSON.stringify({
                type: 'error',
                error: 'AI回复生成失败，请重试',
                sessionId
              })}\n\n`
            )
          );
        } finally {
          controller.close();
        }
      }
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    console.error('API route error:', error);
    return new Response(
      JSON.stringify({ error: error.message || '服务器错误，请稍后重试' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}