import React from 'react';

interface DashboardSuggestionPromptProps {
  topic: string;
  onConfirm: () => void;
  onDismiss: () => void;
}

const DashboardSuggestionPrompt: React.FC<DashboardSuggestionPromptProps> = ({ topic, onConfirm, onDismiss }) => {
  return (
    <div className="bg-primary-light border-l-4 border-primary-blue p-4 mb-4 animate-fade-in-up flex items-center justify-between">
      <div>
        <h4 className="font-bold text-gray-900">Automate Your Monitoring</h4>
        <p className="text-sm text-gray-700">You've asked about {topic} several times. Would you like to create an automated monitoring dashboard?</p>
      </div>
      <div className="flex gap-3 flex-shrink-0 ml-4">
        <button onClick={onDismiss} className="text-sm font-semibold text-gray-700 hover:bg-gray-200 px-4 py-2 rounded-md transition-colors">
          Dismiss
        </button>
        <button onClick={onConfirm} className="bg-primary-blue text-white font-semibold px-4 py-2 rounded-md hover:bg-primary-dark transition-colors">
          Create Dashboard
        </button>
      </div>
    </div>
  );
};

export default DashboardSuggestionPrompt;
