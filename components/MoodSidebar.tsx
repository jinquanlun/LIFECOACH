'use client';

import { useState, useEffect } from 'react';
import { MoodAnalysis, MoodStats, MoodChartType } from '@/types';
import { getMoodAnalyses, getMoodStats } from '@/lib/storage';
import MoodChart from './MoodChart';

interface MoodSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MoodSidebar({ isOpen, onClose }: MoodSidebarProps) {
  const [moodAnalyses, setMoodAnalyses] = useState<MoodAnalysis[]>([]);
  const [moodStats, setMoodStats] = useState<MoodStats | null>(null);
  const [selectedChartType, setSelectedChartType] = useState<MoodChartType>('line');
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('week');

  // 加载情绪数据
  const loadMoodData = () => {
    const stats = getMoodStats();
    setMoodStats(stats);

    let analyses = getMoodAnalyses();

    // 根据时间范围过滤数据
    const now = new Date();
    if (timeRange === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      analyses = analyses.filter(a => a.timestamp >= weekAgo);
    } else if (timeRange === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      analyses = analyses.filter(a => a.timestamp >= monthAgo);
    }

    setMoodAnalyses(analyses);
  };

  useEffect(() => {
    if (isOpen) {
      loadMoodData();
    }
  }, [isOpen, timeRange]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return '📈';
      case 'declining': return '📉';
      default: return '➡️';
    }
  };

  const getTrendText = (trend: string) => {
    switch (trend) {
      case 'improving': return '情绪改善中';
      case 'declining': return '需要关注';
      default: return '保持稳定';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving': return 'text-green-600';
      case 'declining': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 lg:relative lg:inset-auto">
      {/* 移动端遮罩 */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 lg:hidden"
        onClick={onClose}
      />

      {/* 侧边栏内容 */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform lg:relative lg:w-80 lg:shadow-none lg:transform-none overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">
            🧠 情绪分析
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4 space-y-6">
          {/* 情绪统计概览 */}
          {moodStats && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-800">情绪概览</h3>
                <span className={`text-sm font-medium ${getTrendColor(moodStats.moodTrend)}`}>
                  {getTrendIcon(moodStats.moodTrend)} {getTrendText(moodStats.moodTrend)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white rounded p-2">
                  <div className="text-gray-600">总分析次数</div>
                  <div className="font-semibold text-blue-600">{moodStats.totalAnalyses}</div>
                </div>
                <div className="bg-white rounded p-2">
                  <div className="text-gray-600">平均开心度</div>
                  <div className="font-semibold text-green-600">{moodStats.averageMood.happiness}</div>
                </div>
                <div className="bg-white rounded p-2">
                  <div className="text-gray-600">平均压力</div>
                  <div className="font-semibold text-red-600">{moodStats.averageMood.stress}</div>
                </div>
                <div className="bg-white rounded p-2">
                  <div className="text-gray-600">平均自信</div>
                  <div className="font-semibold text-purple-600">{moodStats.averageMood.confidence}</div>
                </div>
              </div>
            </div>
          )}

          {/* 时间范围选择 */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">时间范围</div>
            <div className="flex space-x-2">
              {[
                { value: 'week', label: '近一周' },
                { value: 'month', label: '近一月' },
                { value: 'all', label: '全部' }
              ].map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setTimeRange(value as any)}
                  className={`px-3 py-1 rounded text-sm transition-colors ${
                    timeRange === value
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 图表类型选择 */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">图表类型</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { type: 'line' as MoodChartType, label: '趋势', icon: '📈' },
                { type: 'radar' as MoodChartType, label: '雷达', icon: '🎯' },
                { type: 'bar' as MoodChartType, label: '柱状', icon: '📊' }
              ].map(({ type, label, icon }) => (
                <button
                  key={type}
                  onClick={() => setSelectedChartType(type)}
                  className={`p-2 rounded text-xs text-center transition-colors ${
                    selectedChartType === type
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <div>{icon}</div>
                  <div>{label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 情绪图表 */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">情绪变化</div>
            <div className="bg-gray-50 rounded-lg p-2">
              <MoodChart
                analyses={moodAnalyses}
                chartType={selectedChartType}
                height={200}
                onChartTypeChange={setSelectedChartType}
              />
            </div>
          </div>

          {/* 近期情绪记录 */}
          {moodAnalyses.length > 0 && (
            <div>
              <div className="text-sm font-medium text-gray-700 mb-2">
                近期记录 ({moodAnalyses.length}条)
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {moodAnalyses.slice(0, 5).map((analysis) => (
                  <div
                    key={analysis.id}
                    className="bg-gray-50 rounded p-3 text-sm"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-800">
                        {analysis.dominantMood}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(analysis.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-gray-600 text-xs mb-2">
                      {analysis.summary}
                    </div>
                    <div className="flex space-x-2 text-xs">
                      <span className="bg-green-100 text-green-700 px-2 py-1 rounded">
                        开心 {analysis.dimensions.happiness}
                      </span>
                      <span className="bg-red-100 text-red-700 px-2 py-1 rounded">
                        压力 {analysis.dimensions.stress}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 无数据提示 */}
          {moodAnalyses.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🤔</div>
              <div className="text-sm">暂无情绪数据</div>
              <div className="text-xs mt-1">开始对话后会自动分析您的情绪</div>
            </div>
          )}

          {/* 刷新按钮 */}
          <button
            onClick={loadMoodData}
            className="w-full py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
          >
            🔄 刷新数据
          </button>
        </div>
      </div>
    </div>
  );
}