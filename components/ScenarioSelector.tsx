'use client';

import { Scenario, ScenarioType, SCENARIOS } from '@/types';
import { cn } from '@/lib/utils';

interface ScenarioSelectorProps {
  currentScenario: ScenarioType;
  onScenarioChange: (scenario: ScenarioType) => void;
}

export default function ScenarioSelector({
  currentScenario,
  onScenarioChange
}: ScenarioSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 p-4 bg-white/80 backdrop-blur-sm rounded-lg border border-gray-200 shadow-sm">
      <div className="w-full mb-2">
        <h3 className="text-sm font-medium text-gray-700">选择AI教练场景</h3>
      </div>
      {SCENARIOS.map((scenario: Scenario) => (
        <button
          key={scenario.id}
          onClick={() => onScenarioChange(scenario.id)}
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200",
            "border hover:shadow-md",
            currentScenario === scenario.id
              ? "bg-blue-500 text-white border-blue-500 shadow-md"
              : "bg-white text-gray-700 border-gray-200 hover:border-blue-300 hover:bg-blue-50"
          )}
        >
          <span className="text-lg">{scenario.icon}</span>
          <span>{scenario.name}</span>
        </button>
      ))}
    </div>
  );
}