import React from 'react';
import { PREVIOUS_SESSION_CONTEXT, LightbulbIcon, ZapIcon, UsersIcon, LockIcon, RefreshCwIcon } from '../constants';

interface ContinueAnalysisPanelProps {
  onContinue: (query: string) => void;
  onDismiss: () => void;
}

const ContinueAnalysisPanel: React.FC<ContinueAnalysisPanelProps> = ({ onContinue, onDismiss }) => {
  const context = PREVIOUS_SESSION_CONTEXT;

  return (
    <div className="bg-intelligence-blue border-2 border-primary-blue/30 rounded-lg p-6 mb-6 animate-fade-in-up relative">
      <div className="flex flex-col md:flex-row md:items-start gap-6">
        <div className="flex-shrink-0 text-center md:text-left">
          <h2 className="text-2xl font-bold text-gray-900">Welcome back!</h2>
          <p className="text-gray-600">Continue your analysis from last time?</p>
        </div>
        <div className="flex-grow border-t-2 md:border-t-0 md:border-l-2 border-dashed border-gray-300 pt-4 md:pt-0 md:pl-6">
            <div>
              <h3 className="font-semibold text-gray-800 text-lg">Last Topic: <span className="text-primary-blue">{context.topic}</span></h3>
              <p className="text-xs text-gray-500 mt-1">
                Based on your last query: <em className="italic">"{context.lastQuery}"</em>
              </p>
            </div>

            <div className="mt-4">
                 <h4 className="font-semibold text-gray-800 flex items-center gap-2"><LightbulbIcon className="h-5 w-5 text-yellow-500" />Key Insights Found:</h4>
                 <ul className="list-disc list-inside mt-2 space-y-1 text-sm text-gray-700">
                    {context.insightsFound.map((insight, i) => <li key={i}>{insight}</li>)}
                 </ul>
            </div>

             <div className="mt-4">
                 <h4 className="font-semibold text-gray-800 flex items-center gap-2"><ZapIcon className="h-5 w-5 text-info-purple" />Suggested Next Steps:</h4>
                 <div className="mt-2 flex flex-col sm:flex-row gap-2">
                    {context.suggestedNextSteps.slice(0, 2).map((step, i) => (
                        <button key={i} onClick={() => onContinue(step)} className="flex-1 text-left p-3 text-sm font-medium bg-white border border-gray-300 rounded-lg hover:bg-primary-light hover:border-primary-blue transition-colors">
                           {step}
                        </button>
                    ))}
                 </div>
            </div>
        </div>
      </div>
      
       <div className="mt-6 pt-4 border-t border-gray-300 flex flex-wrap justify-between items-center gap-4 text-xs text-gray-500">
           <div className="flex items-center gap-2" title="This is a shared analysis thread">
                <UsersIcon className="h-4 w-4" />
                <span>{context.teamContext.name} ({context.teamContext.contributors} contributors)</span>
            </div>
             {context.hasSensitiveData && (
                <div className="flex items-center gap-1.5" title="This analysis involves sensitive data and requires special permissions">
                    <LockIcon className="h-3.5 w-3.5" />
                    <span>Sensitive Data</span>
                </div>
            )}
            {context.isStale && (
                <div className="flex items-center gap-1.5" title="Underlying data has been updated since your last session">
                    <RefreshCwIcon className="h-3.5 w-3.5" />
                    <span>Q4 Data now available</span>
                </div>
            )}
       </div>

       <div className="mt-6 flex flex-col sm:flex-row justify-end gap-3">
          <button onClick={onDismiss} className="px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 rounded-md transition-colors">
              Start New Analysis
          </button>
           <button onClick={() => onContinue(context.suggestedNextSteps[0])} className="bg-primary-blue text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-primary-dark transition-colors">
              Continue Analysis
          </button>
       </div>
    </div>
  );
};

export default ContinueAnalysisPanel;
