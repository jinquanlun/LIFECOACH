// 消息类型定义
export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  moodAnalysis?: MoodAnalysis; // 用户消息的情绪分析
};

// AI场景类型定义
export type ScenarioType = 'general' | 'career' | 'emotional' | 'goal' | 'habit';

export type Scenario = {
  id: ScenarioType;
  name: string;
  icon: string;
  description: string;
};

// 对话会话类型定义
export type Conversation = {
  id: string;
  scenario: ScenarioType;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
};

// 情绪分析相关类型
export type MoodDimension = {
  happiness: number;      // 开心度 0-100
  sadness: number;        // 悲伤度 0-100
  anxiety: number;        // 焦虑度 0-100
  anger: number;          // 愤怒度 0-100
  stress: number;         // 压力度 0-100
  confidence: number;     // 自信度 0-100
  energy: number;         // 活力度 0-100
  motivation: number;     // 动力度 0-100
};

export type MoodAnalysis = {
  id: string;
  timestamp: Date;
  sessionId: string;
  scenario: ScenarioType;
  dimensions: MoodDimension;
  dominantMood: string;   // 主导情绪
  summary: string;        // AI分析总结
  messageId: string;      // 关联的消息ID
};

export type MoodChartType = 'line' | 'radar' | 'bar';

export type MoodStats = {
  averageMood: MoodDimension;
  moodTrend: 'improving' | 'declining' | 'stable';
  totalAnalyses: number;
  lastUpdated: Date;
};

// 本地存储类型定义
export type LocalStorageData = {
  conversations: Conversation[];
  currentSessionId: string | null;
  lastScenario: ScenarioType;
  moodAnalyses: MoodAnalysis[];
  moodStats: MoodStats;
};

// API请求和响应类型
export type ChatRequest = {
  message: string;
  scenario: ScenarioType;
  sessionId: string;
};

export type ChatResponse = {
  response: string;
  sessionId: string;
};

export type MoodAnalysisRequest = {
  message: string;
  scenario: ScenarioType;
  sessionId: string;
  messageId: string;
};

export type MoodAnalysisResponse = {
  analysis: MoodAnalysis;
};

// 5个AI场景定义
export const SCENARIOS: Scenario[] = [
  {
    id: 'general',
    name: '通用教练',
    icon: '🎯',
    description: '全能型生活指导'
  },
  {
    id: 'career',
    name: '职业发展',
    icon: '💼',
    description: '职场规划与发展'
  },
  {
    id: 'emotional',
    name: '情感支持',
    icon: '💚',
    description: '情绪疏导与心理健康'
  },
  {
    id: 'goal',
    name: '目标设定',
    icon: '🎪',
    description: 'SMART目标制定'
  },
  {
    id: 'habit',
    name: '习惯养成',
    icon: '⚡',
    description: '行为改变与习惯追踪'
  }
];