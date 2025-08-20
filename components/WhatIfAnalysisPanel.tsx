import React from 'react';
import { LayersIcon } from '../constants';

interface WhatIfAnalysisPanelProps {
  onLaunch: () => void;
}

const WhatIfAnalysisPanel: React.FC<WhatIfAnalysisPanelProps> = ({ onLaunch }) => {
  return (
    <div className="bg-white border border-gray-300 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <LayersIcon className="h-5 w-5 text-primary-blue" />
        <span>What-If Scenario Builder</span>
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Model hypothetical business changes and see their projected impact across your key metrics, powered by the knowledge graph.
      </p>
      <button
        onClick={onLaunch}
        className="w-full bg-primary-blue text-white font-semibold py-2 rounded-md hover:bg-primary-dark transition-colors"
      >
        Launch Builder
      </button>
    </div>
  );
};

export default WhatIfAnalysisPanel;
