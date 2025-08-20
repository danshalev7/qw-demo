import React from 'react';
import { Dashboard } from '../types';
import { LayoutGridIcon } from '../constants';

interface DashboardsPanelProps {
  dashboards: Dashboard[];
  onSelect: (dashboard: Dashboard) => void;
}

const DashboardsPanel: React.FC<DashboardsPanelProps> = ({ dashboards, onSelect }) => {
  return (
    <div id="dashboards-panel" className="bg-white border border-gray-300 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <LayoutGridIcon className="h-5 w-5 text-primary-blue" />
        <span>My Dashboards</span>
      </h3>
      <div className="space-y-2 text-sm max-h-48 overflow-y-auto pr-1">
        {dashboards.length === 0 ? (
          <p className="text-gray-500 text-center py-4 text-sm">No dashboards created yet. Keep querying to get suggestions!</p>
        ) : (
          dashboards.map(dash => (
            <button
              key={dash.id}
              onClick={() => onSelect(dash)}
              className="w-full text-left flex items-center gap-3 p-2 bg-gray-100/50 rounded-md hover:bg-gray-100 transition-colors"
            >
              <p className="truncate flex-1 text-gray-700 font-medium" title={dash.name}>
                {dash.name}
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default DashboardsPanel;
