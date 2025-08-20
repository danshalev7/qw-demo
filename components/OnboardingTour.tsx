
import React, { useEffect, useState } from 'react';
import { TourStep } from '../types';

interface OnboardingTourProps {
  steps: TourStep[];
  currentStep: number;
  onNext: () => void;
  onSkip: () => void;
}

const OnboardingTour: React.FC<OnboardingTourProps> = ({ steps, currentStep, onNext, onSkip }) => {
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const step = steps[currentStep];

  useEffect(() => {
    const targetElement = document.querySelector(step.target);
    if (targetElement) {
      const rect = targetElement.getBoundingClientRect();
      setTargetRect(rect);
      targetElement.classList.add('tour-highlight');
    }

    return () => {
      if (targetElement) {
        targetElement.classList.remove('tour-highlight');
      }
    };
  }, [step]);

  if (!targetRect) return null;
  
  const getTooltipPosition = () => {
    let top = 0, left = 0;
    const offset = 12;

    switch(step.placement) {
        case 'bottom':
            top = targetRect.bottom + offset;
            left = targetRect.left + targetRect.width / 2;
            return { top, left, transform: 'translateX(-50%)' };
        case 'top':
            top = targetRect.top - offset;
            left = targetRect.left + targetRect.width / 2;
            return { top, left, transform: 'translate(-50%, -100%)' };
        case 'left':
            top = targetRect.top + targetRect.height / 2;
            left = targetRect.left - offset;
            return { top, left, transform: 'translate(-100%, -50%)' };
        case 'right':
            top = targetRect.top + targetRect.height / 2;
            left = targetRect.right + offset;
            return { top, left, transform: 'translateY(-50%)' };
    }
  };

  const tooltipStyle = getTooltipPosition();

  return (
    <>
      <div className="fixed inset-0 bg-black/70 z-40"></div>
      <style>{`
        .tour-highlight {
          position: relative;
          z-index: 50;
          box-shadow: 0 0 0 9999px rgba(0,0,0,0.7), 0 0 0 4px #2563EB;
          border-radius: 8px;
          transition: box-shadow 0.3s ease-in-out;
        }
      `}</style>
      <div
        className="fixed z-50 bg-gray-900 border border-gray-700 rounded-lg p-4 max-w-xs shadow-2xl transition-all duration-300 text-white"
        style={{ top: `${tooltipStyle.top}px`, left: `${tooltipStyle.left}px`, transform: tooltipStyle.transform }}
      >
        <h3 className="font-bold text-lg text-primary-light mb-2">{step.title}</h3>
        <p className="text-sm text-gray-300">{step.content}</p>
        <div className="flex justify-between items-center mt-4">
          <span className="text-xs text-gray-400">{currentStep + 1} / {steps.length}</span>
          <div>
            <button onClick={onSkip} className="text-sm text-gray-400 hover:text-white px-3 py-1">Skip</button>
            <button
              onClick={onNext}
              className="bg-primary-blue text-white font-semibold px-4 py-1.5 rounded-md text-sm hover:bg-primary-dark transition-colors"
            >
              {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default OnboardingTour;