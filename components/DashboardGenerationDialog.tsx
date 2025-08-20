import React, { useState, useEffect } from 'react';
import { SpinnerIcon, CheckCircleIcon, BotIcon } from '../constants';
import { Dashboard } from '../types';
import { GENERATED_DASHBOARD } from '../constants';

interface DashboardGenerationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (dashboard: Dashboard) => void;
}

const steps = [
  'Analyzing query patterns...',
  'Identifying related metrics from knowledge graph...',
  'Selecting optimal visualizations...',
  'Composing dashboard layout...',
  'Finalizing...',
];

const DashboardGenerationDialog: React.FC<DashboardGenerationDialogProps> = ({ isOpen, onClose, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      const interval = setInterval(() => {
        setCurrentStep(prev => {
          if (prev < steps.length - 1) {
            return prev + 1;
          } else {
            clearInterval(interval);
            setTimeout(() => {
              onComplete(GENERATED_DASHBOARD);
            }, 1000);
            return prev;
          }
        });
      }, 1500);

      return () => clearInterval(interval);
    }
  }, [isOpen, onComplete]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white border border-gray-300 rounded-lg shadow-2xl w-full max-w-lg animate-fade-in-up">
        <div className="p-6 text-center">
            <div className="mb-4 flex items-center justify-center h-16 w-16 rounded-full bg-primary-light mx-auto">
                <BotIcon className="h-8 w-8 text-primary-blue" />
            </div>
          <h2 className="text-xl font-bold text-gray-900">Generating Your Dashboard</h2>
          <p className="text-gray-500 mt-1">Our AI is building a dashboard based on your analysis.</p>

          <div className="mt-6 text-left space-y-3">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 flex-shrink-0">
                  {currentStep > index ? (
                    <CheckCircleIcon className="text-success-green animate-fade-in" />
                  ) : currentStep === index ? (
                    <SpinnerIcon className="animate-spin text-primary-blue" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                  )}
                </div>
                <span className={`transition-colors ${currentStep >= index ? 'text-gray-900' : 'text-gray-500'}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardGenerationDialog;
