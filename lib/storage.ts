import { Conversation, LocalStorageData, ScenarioType, MoodAnalysis, MoodStats, MoodDimension } from '@/types';

const STORAGE_KEY = 'ai-life-coach-data';

// 获取初始数据结构
function getDefaultData(): LocalStorageData {
  const defaultMoodDimension: MoodDimension = {
    happiness: 50,
    sadness: 50,
    anxiety: 50,
    anger: 50,
    stress: 50,
    confidence: 50,
    energy: 50,
    motivation: 50
  };

  return {
    conversations: [],
    currentSessionId: null,
    lastScenario: 'general',
    moodAnalyses: [],
    moodStats: {
      averageMood: defaultMoodDimension,
      moodTrend: 'stable',
      totalAnalyses: 0,
      lastUpdated: new Date()
    }
  };
}

// 从localStorage读取数据
export function loadFromStorage(): LocalStorageData {
  if (typeof window === 'undefined') {
    return getDefaultData();
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return getDefaultData();
    }

    const parsed = JSON.parse(stored);

    // 确保所有必要字段存在
    const defaultData = getDefaultData();
    const mergedData = { ...defaultData, ...parsed };

    // 确保日期字段正确反序列化
    mergedData.conversations = (mergedData.conversations || []).map((conv: any) => ({
      ...conv,
      createdAt: new Date(conv.createdAt),
      updatedAt: new Date(conv.updatedAt),
      messages: conv.messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
        moodAnalysis: msg.moodAnalysis ? {
          ...msg.moodAnalysis,
          timestamp: new Date(msg.moodAnalysis.timestamp)
        } : undefined
      }))
    }));

    mergedData.moodAnalyses = (mergedData.moodAnalyses || []).map((analysis: any) => ({
      ...analysis,
      timestamp: new Date(analysis.timestamp)
    }));

    if (mergedData.moodStats) {
      mergedData.moodStats.lastUpdated = new Date(mergedData.moodStats.lastUpdated);
    }

    return mergedData;
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return getDefaultData();
  }
}

// 保存数据到localStorage
export function saveToStorage(data: LocalStorageData): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

// 获取当前活跃的对话
export function getCurrentConversation(): Conversation | null {
  const data = loadFromStorage();
  if (!data.currentSessionId) {
    return null;
  }

  return data.conversations.find(conv => conv.id === data.currentSessionId) || null;
}

// 保存对话
export function saveConversation(conversation: Conversation): void {
  const data = loadFromStorage();

  const existingIndex = data.conversations.findIndex(conv => conv.id === conversation.id);

  if (existingIndex >= 0) {
    data.conversations[existingIndex] = conversation;
  } else {
    data.conversations.push(conversation);
  }

  data.currentSessionId = conversation.id;
  data.lastScenario = conversation.scenario;

  saveToStorage(data);
}

// 创建新对话
export function createNewConversation(scenario: ScenarioType): Conversation {
  const now = new Date();
  return {
    id: generateSessionId(),
    scenario,
    messages: [],
    createdAt: now,
    updatedAt: now
  };
}

// 生成会话ID
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

// 获取所有对话（按更新时间倒序）
export function getAllConversations(): Conversation[] {
  const data = loadFromStorage();
  return data.conversations.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

// 删除对话
export function deleteConversation(conversationId: string): void {
  const data = loadFromStorage();
  data.conversations = data.conversations.filter(conv => conv.id !== conversationId);

  if (data.currentSessionId === conversationId) {
    data.currentSessionId = null;
  }

  saveToStorage(data);
}

// 设置当前活跃对话
export function setCurrentSession(sessionId: string | null): void {
  const data = loadFromStorage();
  data.currentSessionId = sessionId;
  saveToStorage(data);
}

// 获取最后使用的场景
export function getLastScenario(): ScenarioType {
  const data = loadFromStorage();
  return data.lastScenario;
}

// ======= 情绪分析相关函数 =======

// 保存情绪分析
export function saveMoodAnalysis(analysis: MoodAnalysis): void {
  const data = loadFromStorage();

  // 添加新的分析记录
  data.moodAnalyses.push(analysis);

  // 更新统计信息
  updateMoodStats(data);

  saveToStorage(data);
}

// 更新情绪统计
function updateMoodStats(data: LocalStorageData): void {
  const analyses = data.moodAnalyses;

  if (analyses.length === 0) {
    return;
  }

  // 计算平均情绪
  const dimensionKeys: (keyof MoodDimension)[] = [
    'happiness', 'sadness', 'anxiety', 'anger',
    'stress', 'confidence', 'energy', 'motivation'
  ];

  const averageMood: MoodDimension = {} as MoodDimension;

  dimensionKeys.forEach(key => {
    const sum = analyses.reduce((acc, analysis) => acc + analysis.dimensions[key], 0);
    averageMood[key] = Math.round(sum / analyses.length);
  });

  // 计算情绪趋势（比较最近10条记录的前5条和后5条）
  let moodTrend: 'improving' | 'declining' | 'stable' = 'stable';

  if (analyses.length >= 10) {
    const recent10 = analyses.slice(-10);
    const first5 = recent10.slice(0, 5);
    const last5 = recent10.slice(5);

    const first5Avg = first5.reduce((acc, a) => acc + a.dimensions.happiness - a.dimensions.sadness - a.dimensions.anxiety, 0) / 5;
    const last5Avg = last5.reduce((acc, a) => acc + a.dimensions.happiness - a.dimensions.sadness - a.dimensions.anxiety, 0) / 5;

    const diff = last5Avg - first5Avg;
    if (diff > 10) moodTrend = 'improving';
    else if (diff < -10) moodTrend = 'declining';
  }

  data.moodStats = {
    averageMood,
    moodTrend,
    totalAnalyses: analyses.length,
    lastUpdated: new Date()
  };
}

// 获取情绪分析历史
export function getMoodAnalyses(limit?: number): MoodAnalysis[] {
  const data = loadFromStorage();
  const analyses = data.moodAnalyses.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  return limit ? analyses.slice(0, limit) : analyses;
}

// 获取情绪统计
export function getMoodStats(): MoodStats {
  const data = loadFromStorage();
  return data.moodStats;
}

// 获取特定时间范围的情绪分析
export function getMoodAnalysesByDateRange(startDate: Date, endDate: Date): MoodAnalysis[] {
  const data = loadFromStorage();
  return data.moodAnalyses.filter(analysis =>
    analysis.timestamp >= startDate && analysis.timestamp <= endDate
  ).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
}

// 按场景获取情绪分析
export function getMoodAnalysesByScenario(scenario: ScenarioType): MoodAnalysis[] {
  const data = loadFromStorage();
  return data.moodAnalyses
    .filter(analysis => analysis.scenario === scenario)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

// 删除情绪分析记录
export function deleteMoodAnalysis(analysisId: string): void {
  const data = loadFromStorage();
  data.moodAnalyses = data.moodAnalyses.filter(analysis => analysis.id !== analysisId);
  updateMoodStats(data);
  saveToStorage(data);
}