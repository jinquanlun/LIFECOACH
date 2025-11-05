'use client';

import { MoodAnalysis, MoodDimension, MoodChartType } from '@/types';
import { formatTimestamp } from '@/lib/utils';
import { useState } from 'react';

interface MoodChartProps {
  analyses: MoodAnalysis[];
  chartType?: MoodChartType;
  height?: number;
  onChartTypeChange?: (type: MoodChartType) => void;
}

export default function MoodChart({
  analyses,
  chartType = 'line',
  height = 300,
  onChartTypeChange
}: MoodChartProps) {
  const [selectedDimensions, setSelectedDimensions] = useState<(keyof MoodDimension)[]>([
    'happiness', 'stress', 'anxiety', 'confidence'
  ]);

  if (analyses.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        暂无情绪数据
      </div>
    );
  }

  const dimensionLabels: Record<keyof MoodDimension, string> = {
    happiness: '开心',
    sadness: '悲伤',
    anxiety: '焦虑',
    anger: '愤怒',
    stress: '压力',
    confidence: '自信',
    energy: '活力',
    motivation: '动力'
  };

  const dimensionColors: Record<keyof MoodDimension, string> = {
    happiness: '#10B981',
    sadness: '#6B7280',
    anxiety: '#F59E0B',
    anger: '#EF4444',
    stress: '#DC2626',
    confidence: '#3B82F6',
    energy: '#8B5CF6',
    motivation: '#06B6D4'
  };

  const toggleDimension = (dimension: keyof MoodDimension) => {
    setSelectedDimensions(prev =>
      prev.includes(dimension)
        ? prev.filter(d => d !== dimension)
        : [...prev, dimension]
    );
  };

  const renderLineChart = () => {
    const width = 500;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // 获取最近的数据点（最多显示20个）
    const displayData = analyses.slice(-20);

    const getX = (index: number) =>
      padding + (index / Math.max(displayData.length - 1, 1)) * chartWidth;

    const getY = (value: number) =>
      padding + ((100 - value) / 100) * chartHeight;

    return (
      <div className="w-full">
        <svg width={width} height={height} className="border rounded">
          {/* 网格线 */}
          {[0, 25, 50, 75, 100].map(value => (
            <g key={value}>
              <line
                x1={padding}
                y1={getY(value)}
                x2={width - padding}
                y2={getY(value)}
                stroke="#E5E7EB"
                strokeWidth="1"
              />
              <text
                x={padding - 5}
                y={getY(value)}
                textAnchor="end"
                dy="0.3em"
                fontSize="12"
                fill="#6B7280"
              >
                {value}
              </text>
            </g>
          ))}

          {/* 时间轴 */}
          {displayData.map((_, index) => {
            if (index % Math.ceil(displayData.length / 5) === 0) {
              return (
                <text
                  key={index}
                  x={getX(index)}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#6B7280"
                >
                  {new Date(displayData[index].timestamp).getMonth() + 1}/{new Date(displayData[index].timestamp).getDate()}
                </text>
              );
            }
            return null;
          })}

          {/* 数据线 */}
          {selectedDimensions.map(dimension => {
            const points = displayData.map((analysis, index) =>
              `${getX(index)},${getY(analysis.dimensions[dimension])}`
            ).join(' ');

            return (
              <g key={dimension}>
                <polyline
                  points={points}
                  fill="none"
                  stroke={dimensionColors[dimension]}
                  strokeWidth="2"
                />
                {displayData.map((analysis, index) => (
                  <circle
                    key={index}
                    cx={getX(index)}
                    cy={getY(analysis.dimensions[dimension])}
                    r="3"
                    fill={dimensionColors[dimension]}
                  >
                    <title>
                      {dimensionLabels[dimension]}: {analysis.dimensions[dimension]}
                      {'\n'}时间: {formatTimestamp(analysis.timestamp)}
                    </title>
                  </circle>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  const renderRadarChart = () => {
    if (analyses.length === 0) return null;

    const latestAnalysis = analyses[analyses.length - 1];
    const centerX = 150;
    const centerY = 150;
    const radius = 100;
    const dimensions = Object.keys(dimensionLabels) as (keyof MoodDimension)[];

    const angleStep = (2 * Math.PI) / dimensions.length;

    const getPoint = (dimensionIndex: number, value: number) => {
      const angle = dimensionIndex * angleStep - Math.PI / 2;
      const r = (value / 100) * radius;
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      return { x, y };
    };

    const dataPoints = dimensions.map((dimension, index) =>
      getPoint(index, latestAnalysis.dimensions[dimension])
    );

    const pathData = dataPoints.map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ') + ' Z';

    return (
      <div className="w-full flex justify-center">
        <svg width={300} height={300} className="border rounded">
          {/* 同心圆 */}
          {[20, 40, 60, 80, 100].map(value => (
            <circle
              key={value}
              cx={centerX}
              cy={centerY}
              r={(value / 100) * radius}
              fill="none"
              stroke="#E5E7EB"
              strokeWidth="1"
            />
          ))}

          {/* 轴线 */}
          {dimensions.map((_, index) => {
            const point = getPoint(index, 100);
            return (
              <line
                key={index}
                x1={centerX}
                y1={centerY}
                x2={point.x}
                y2={point.y}
                stroke="#E5E7EB"
                strokeWidth="1"
              />
            );
          })}

          {/* 数据区域 */}
          <path
            d={pathData}
            fill="rgba(59, 130, 246, 0.2)"
            stroke="#3B82F6"
            strokeWidth="2"
          />

          {/* 数据点 */}
          {dataPoints.map((point, index) => (
            <circle
              key={index}
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#3B82F6"
            >
              <title>
                {dimensionLabels[dimensions[index]]}: {latestAnalysis.dimensions[dimensions[index]]}
              </title>
            </circle>
          ))}

          {/* 标签 */}
          {dimensions.map((dimension, index) => {
            const labelPoint = getPoint(index, 120);
            return (
              <text
                key={dimension}
                x={labelPoint.x}
                y={labelPoint.y}
                textAnchor="middle"
                dy="0.3em"
                fontSize="12"
                fill="#374151"
              >
                {dimensionLabels[dimension]}
              </text>
            );
          })}
        </svg>
      </div>
    );
  };

  const renderBarChart = () => {
    if (analyses.length === 0) return null;

    const latestAnalysis = analyses[analyses.length - 1];
    const dimensions = Object.keys(dimensionLabels) as (keyof MoodDimension)[];
    const barWidth = 40;
    const barSpacing = 10;
    const width = dimensions.length * (barWidth + barSpacing) + barSpacing;
    const chartHeight = height - 60;

    return (
      <div className="w-full overflow-x-auto">
        <svg width={width} height={height} className="border rounded">
          {/* Y轴刻度 */}
          {[0, 25, 50, 75, 100].map(value => (
            <g key={value}>
              <line
                x1={0}
                y1={30 + ((100 - value) / 100) * chartHeight}
                x2={width}
                y2={30 + ((100 - value) / 100) * chartHeight}
                stroke="#E5E7EB"
                strokeWidth="1"
              />
              <text
                x={5}
                y={30 + ((100 - value) / 100) * chartHeight}
                dy="0.3em"
                fontSize="12"
                fill="#6B7280"
              >
                {value}
              </text>
            </g>
          ))}

          {/* 柱状图 */}
          {dimensions.map((dimension, index) => {
            const x = barSpacing + index * (barWidth + barSpacing);
            const value = latestAnalysis.dimensions[dimension];
            const barHeight = (value / 100) * chartHeight;
            const y = 30 + chartHeight - barHeight;

            return (
              <g key={dimension}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={dimensionColors[dimension]}
                  opacity="0.8"
                >
                  <title>
                    {dimensionLabels[dimension]}: {value}
                  </title>
                </rect>
                <text
                  x={x + barWidth / 2}
                  y={height - 5}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#374151"
                >
                  {dimensionLabels[dimension]}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={y - 5}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#374151"
                  fontWeight="bold"
                >
                  {value}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 图表类型切换 */}
      <div className="flex space-x-2">
        {[
          { type: 'line' as MoodChartType, label: '趋势图', icon: '📈' },
          { type: 'radar' as MoodChartType, label: '雷达图', icon: '🎯' },
          { type: 'bar' as MoodChartType, label: '柱状图', icon: '📊' }
        ].map(({ type, label, icon }) => (
          <button
            key={type}
            onClick={() => onChartTypeChange?.(type)}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
              chartType === type
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {icon} {label}
          </button>
        ))}
      </div>

      {/* 维度选择器（仅线图显示） */}
      {chartType === 'line' && (
        <div className="flex flex-wrap gap-2">
          {(Object.keys(dimensionLabels) as (keyof MoodDimension)[]).map(dimension => (
            <button
              key={dimension}
              onClick={() => toggleDimension(dimension)}
              className={`px-2 py-1 rounded text-xs transition-colors ${
                selectedDimensions.includes(dimension)
                  ? 'text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              style={{
                backgroundColor: selectedDimensions.includes(dimension)
                  ? dimensionColors[dimension]
                  : undefined
              }}
            >
              {dimensionLabels[dimension]}
            </button>
          ))}
        </div>
      )}

      {/* 图表内容 */}
      <div className="bg-white rounded-lg p-4">
        {chartType === 'line' && renderLineChart()}
        {chartType === 'radar' && renderRadarChart()}
        {chartType === 'bar' && renderBarChart()}
      </div>

      {/* 最新情绪分析 */}
      {analyses.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm font-medium text-gray-700 mb-2">最新分析</div>
          <div className="text-xs text-gray-600">
            <div>主导情绪: <span className="font-medium">{analyses[analyses.length - 1].dominantMood}</span></div>
            <div>分析总结: {analyses[analyses.length - 1].summary}</div>
            <div>时间: {formatTimestamp(analyses[analyses.length - 1].timestamp)}</div>
          </div>
        </div>
      )}
    </div>
  );
}