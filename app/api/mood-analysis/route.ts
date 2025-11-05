import { GoogleGenerativeAI } from '@google/generative-ai';
import { MoodAnalysisRequest, MoodAnalysisResponse, ScenarioType, MoodAnalysis, MoodDimension } from '@/types';
import { generateId } from '@/lib/utils';

const MOOD_ANALYSIS_PROMPT = `你是一个专业的情绪分析AI。请分析以下用户消息的情绪状态，并提供详细的8维度情绪评分。

分析维度（每个维度评分0-100）：
1. happiness（开心度）: 积极、快乐、愉悦的程度
2. sadness（悲伤度）: 沮丧、难过、低落的程度
3. anxiety（焦虑度）: 担心、紧张、不安的程度
4. anger（愤怒度）: 生气、愤怒、烦躁的程度
5. stress（压力度）: 压力、疲惫、负担的程度
6. confidence（自信度）: 自信、确定、积极的程度
7. energy（活力度）: 精力、活力、动力的程度
8. motivation（动力度）: 目标导向、积极性、进取心的程度

请以JSON格式回复，严格按照以下格式：
{
  "dimensions": {
    "happiness": 分数,
    "sadness": 分数,
    "anxiety": 分数,
    "anger": 分数,
    "stress": 分数,
    "confidence": 分数,
    "energy": 分数,
    "motivation": 分数
  },
  "dominantMood": "主导情绪描述（1-3个词）",
  "summary": "简短的情绪分析总结（30-50字）"
}

用户消息场景：{scenario}
用户消息内容：{message}`;

export async function POST(req: Request) {
  try {
    // 验证API密钥
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }

    // 解析请求
    const body: MoodAnalysisRequest = await req.json();
    const { message, scenario, sessionId, messageId } = body;

    if (!message || message.trim().length === 0) {
      return Response.json(
        { error: '消息不能为空' },
        { status: 400 }
      );
    }

    // 构建分析prompt
    const analysisPrompt = MOOD_ANALYSIS_PROMPT
      .replace('{scenario}', scenario)
      .replace('{message}', message);

    // 初始化Gemini AI
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.3, // 低温度确保稳定的分析结果
        maxOutputTokens: 500,
      }
    });

    // 调用AI分析
    const result = await model.generateContent(analysisPrompt);
    const response = result.response.text();

    // 解析AI响应
    let parsedAnalysis;
    try {
      // 提取JSON部分（移除可能的markdown格式）
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('AI回复格式不正确');
      }
      parsedAnalysis = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error('解析AI回复失败:', response);
      return Response.json(
        { error: '情绪分析结果解析失败' },
        { status: 500 }
      );
    }

    // 验证分析结果结构
    if (!parsedAnalysis.dimensions || !parsedAnalysis.dominantMood || !parsedAnalysis.summary) {
      return Response.json(
        { error: '情绪分析结果不完整' },
        { status: 500 }
      );
    }

    // 构建完整的情绪分析对象
    const moodAnalysis: MoodAnalysis = {
      id: generateId(),
      timestamp: new Date(),
      sessionId,
      scenario,
      dimensions: parsedAnalysis.dimensions as MoodDimension,
      dominantMood: parsedAnalysis.dominantMood,
      summary: parsedAnalysis.summary,
      messageId
    };

    // 返回分析结果
    const apiResponse: MoodAnalysisResponse = {
      analysis: moodAnalysis
    };

    return Response.json(apiResponse);

  } catch (error: any) {
    console.error('情绪分析API错误:', error);
    return Response.json(
      { error: error.message || '情绪分析失败，请稍后重试' },
      { status: 500 }
    );
  }
}