import React, { useState, useEffect } from 'react';
import { ScenarioResult, ScenarioType } from '../types';
import { MOCK_SCENARIO_RESULT } from '../constants';
import { LayersIcon, SpinnerIcon, CheckCircleIcon, TrendingUpIcon, TrendingDownIcon, BotIcon, DollarSignIcon, PackageIcon, MegaphoneIcon, AlertTriangleIcon } from '../constants';

interface WhatIfScenarioBuilderProps {
  isOpen: boolean;
  onClose: () => void;
}

type BuilderStep = 'selection' | 'parameters' | 'calculating' | 'results';

const SCENARIO_TYPES = [
    { id: ScenarioType.ChangePricing, title: 'Change Pricing', description: 'Model the impact of price adjustments.', icon: DollarSignIcon },
    { id: ScenarioType.ModifyProductMix, title: 'Modify Product Mix', description: 'Analyze changes in product offerings.', icon: PackageIcon, disabled: true },
    { id: ScenarioType.AdjustMarketingSpend, title: 'Adjust Marketing Spend', description: 'Project the ROI of marketing campaigns.', icon: MegaphoneIcon, disabled: true },
];

const calculationSteps = [
    'Analyzing scenario parameters...',
    'Traversing knowledge graph to find connected metrics...',
    'Calculating price elasticity models...',
    'Projecting downstream inventory effects...',
    'Finalizing impact assessment...',
];

const WhatIfScenarioBuilder: React.FC<WhatIfScenarioBuilderProps> = ({ isOpen, onClose }) => {
    const [step, setStep] = useState<BuilderStep>('selection');
    const [selectedScenario, setSelectedScenario] = useState<ScenarioType | null>(null);
    const [priceChange, setPriceChange] = useState(10);
    const [result, setResult] = useState<ScenarioResult | null>(null);
    const [calculationStep, setCalculationStep] = useState(0);

    useEffect(() => {
        if (isOpen) {
            // Reset state when opening
            setStep('selection');
            setSelectedScenario(null);
            setPriceChange(10);
            setResult(null);
            setCalculationStep(0);
        }
    }, [isOpen]);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (step === 'calculating') {
            setCalculationStep(0);
            interval = setInterval(() => {
                setCalculationStep(prev => {
                    if (prev < calculationSteps.length - 1) {
                        return prev + 1;
                    }
                    clearInterval(interval);
                    setTimeout(() => {
                        setResult(MOCK_SCENARIO_RESULT);
                        setStep('results');
                    }, 1000);
                    return prev;
                });
            }, 1200);
        }
        return () => clearInterval(interval);
    }, [step]);

    const handleScenarioSelect = (scenario: ScenarioType) => {
        setSelectedScenario(scenario);
        setStep('parameters');
    };

    const handleRunSimulation = () => {
        setStep('calculating');
    };

    const renderSelection = () => (
        <div className="p-6">
            <h3 className="text-xl font-semibold text-center text-gray-800 mb-4">Choose a scenario to model</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {SCENARIO_TYPES.map(s => (
                    <button
                        key={s.id}
                        onClick={() => handleScenarioSelect(s.id)}
                        disabled={s.disabled}
                        className="group text-left p-4 border border-gray-300 rounded-lg hover:bg-primary-light hover:border-primary-blue transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-100 disabled:hover:border-gray-300"
                    >
                        <s.icon className="h-7 w-7 text-primary-blue mb-2 transition-transform group-hover:scale-110" />
                        <h4 className="font-bold text-md text-gray-900">{s.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">{s.description}</p>
                    </button>
                ))}
            </div>
        </div>
    );
    
    const renderParameters = () => (
        <div className="p-6">
            <h3 className="text-xl font-semibold text-center text-gray-800 mb-1">Set Parameters: Change Pricing</h3>
            <p className="text-center text-gray-500 mb-6">Adjust the price for the 'Beverages' category.</p>
            <div className="bg-gray-100 p-6 rounded-lg">
                 <label htmlFor="price-slider" className="block text-sm font-medium text-gray-700">Price Change Percentage</label>
                 <div className="flex items-center gap-4 mt-2">
                    <input
                        id="price-slider"
                        type="range"
                        min="-50"
                        max="50"
                        value={priceChange}
                        onChange={(e) => setPriceChange(parseInt(e.target.value))}
                        className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className={`text-2xl font-bold w-24 text-center ${priceChange >= 0 ? 'text-success-green' : 'text-error-red'}`}>
                        {priceChange >= 0 ? '+' : ''}{priceChange}%
                    </span>
                </div>
            </div>
        </div>
    );

    const renderCalculating = () => (
        <div className="p-6 text-center flex flex-col items-center justify-center min-h-[300px]">
            <BotIcon className="h-12 w-12 text-primary-blue animate-pulse-fast mb-4" />
            <h2 className="text-xl font-bold text-gray-900">Running Simulation...</h2>
            <div className="mt-4 text-left space-y-3 w-full max-w-sm">
                {calculationSteps.map((stepText, index) => (
                    <div key={index} className="flex items-center gap-3 text-sm">
                        <div className="w-5 h-5 flex-shrink-0">
                            {calculationStep > index ? <CheckCircleIcon className="text-success-green animate-fade-in" />
                            : calculationStep === index ? <SpinnerIcon className="animate-spin text-primary-blue" />
                            : <div className="w-4 h-4 rounded-full border-2 border-gray-300" />}
                        </div>
                        <span className={`transition-colors ${calculationStep >= index ? 'text-gray-900' : 'text-gray-500'}`}>{stepText}</span>
                    </div>
                ))}
            </div>
        </div>
    );
    
    const renderResults = () => {
        if (!result) return null;
        return (
            <div className="p-6 space-y-6">
                 <div className="text-center">
                    <h3 className="text-2xl font-bold text-gray-900">Scenario Results</h3>
                    <p className="text-lg text-primary-blue bg-primary-light p-2 rounded-md inline-block mt-1">"{result.summary}"</p>
                </div>
                
                <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Key Impact Metrics</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {result.keyImpacts.map(metric => (
                            <div key={metric.name} className="bg-gray-100 p-3 rounded-lg border border-gray-200">
                                <p className="font-semibold text-gray-900">{metric.name}</p>
                                <div className="flex items-baseline gap-2">
                                    <span className={`text-2xl font-bold ${metric.trend === 'up' && metric.name.includes('Churn') ? 'text-error-red' : metric.trend === 'up' ? 'text-success-green' : 'text-error-red'}`}>
                                        {metric.changePercentage >= 0 ? '+' : ''}{metric.changePercentage}%
                                    </span>
                                    <span className="text-sm text-gray-500">{metric.valueChange}</span>
                                </div>
                                <p className="text-xs text-gray-500">Confidence: {metric.confidenceRange[0]}% to {metric.confidenceRange[1]}%</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Impact Timeline</h4>
                    <div className="space-y-2">
                        {result.timeline.map(t => (
                            <div key={t.period} className="text-sm">
                                <p className="font-medium text-gray-700">{t.period}</p>
                                <p className="text-gray-600 pl-4">{t.impact}</p>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Relationship Map</h4>
                    <div className="p-4 bg-gray-50 rounded-lg text-center">
                        <p className="text-xs text-gray-600">This map shows how your change propagates through the business knowledge graph.</p>
                        <div className="mt-4 flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-sm">
                            <span className="font-bold bg-yellow-200 text-yellow-800 px-2 py-1 rounded">Price</span>
                            <span className="text-gray-500">→</span>
                            <span className="font-bold bg-blue-100 text-blue-800 px-2 py-1 rounded">Unit Sales</span>
                            <span className="text-gray-500">→</span>
                            <span className="font-bold bg-green-100 text-green-800 px-2 py-1 rounded">Revenue</span>
                             <span className="text-gray-500">→</span>
                            <span className="font-bold bg-green-100 text-green-800 px-2 py-1 rounded">Profit</span>
                        </div>
                         <div className="mt-2 flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-sm">
                            <span className="font-bold bg-yellow-200 text-yellow-800 px-2 py-1 rounded">Price</span>
                            <span className="text-gray-500">→</span>
                            <span className="font-bold bg-red-100 text-red-800 px-2 py-1 rounded">Churn</span>
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2"><AlertTriangleIcon className="h-4 w-4 text-warning-orange" />Assumptions & Risks</h4>
                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                        {result.assumptions.map((a, i) => <li key={i}>{a}</li>)}
                    </ul>
                </div>
            </div>
        );
    };

    const renderContent = () => {
        switch (step) {
            case 'selection': return renderSelection();
            case 'parameters': return renderParameters();
            case 'calculating': return renderCalculating();
            case 'results': return renderResults();
            default: return null;
        }
    };

    const renderFooter = () => {
        const handleBack = () => {
            if (step === 'parameters') setStep('selection');
            if (step === 'results') setStep('parameters');
        };
        
        return (
            <div className="p-4 bg-gray-50 rounded-b-lg flex justify-between items-center">
                <div>
                    {step === 'parameters' || step === 'results' ? (
                        <button onClick={handleBack} className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200 rounded-md transition-colors">
                            Back
                        </button>
                    ) : <div />}
                </div>
                 <div className="flex gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200 rounded-md transition-colors">
                        {step === 'results' ? 'Close' : 'Cancel'}
                    </button>
                    {step === 'parameters' && (
                        <button onClick={handleRunSimulation} className="bg-primary-blue text-white font-semibold px-5 py-2 rounded-md hover:bg-primary-dark transition-colors">
                            Run Simulation
                        </button>
                    )}
                     {step === 'results' && (
                        <button onClick={() => setStep('selection')} className="bg-primary-blue text-white font-semibold px-5 py-2 rounded-md hover:bg-primary-dark transition-colors">
                            Run New Scenario
                        </button>
                    )}
                 </div>
            </div>
        );
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white border border-gray-300 rounded-lg shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh] animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-300 flex-shrink-0 flex items-center gap-3">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary-light flex items-center justify-center">
                        <LayersIcon className="h-6 w-6 text-primary-blue" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">What-If Scenario Builder</h2>
                        <p className="text-sm text-gray-500 mt-1">Model business decisions to predict their impact.</p>
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto">
                    {renderContent()}
                </div>
                
                {renderFooter()}
            </div>
        </div>
    );
};

export default WhatIfScenarioBuilder;