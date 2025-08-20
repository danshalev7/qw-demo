import React, { useState } from 'react';
import { SIMPLIFIED_MODE_WIZARD_CONFIG } from '../constants';
import { SimplifiedModeCategory, SimplifiedModeQuestion } from '../types';

interface SimplifiedModeWizardProps {
    onQuerySubmit: (query: string) => void;
    onSwitchToAdvanced: () => void;
}

type WizardStep = 'category' | 'question' | 'options' | 'confirm';

const SimplifiedModeWizard: React.FC<SimplifiedModeWizardProps> = ({ onQuerySubmit, onSwitchToAdvanced }) => {
    const [step, setStep] = useState<WizardStep>('category');
    const [selectedCategory, setSelectedCategory] = useState<SimplifiedModeCategory | null>(null);
    const [selectedQuestion, setSelectedQuestion] = useState<SimplifiedModeQuestion | null>(null);
    const [selections, setSelections] = useState<Record<string, string>>({});

    const handleStartOver = () => {
        setStep('category');
        setSelectedCategory(null);
        setSelectedQuestion(null);
        setSelections({});
    };

    const handleCategorySelect = (category: SimplifiedModeCategory) => {
        setSelectedCategory(category);
        setStep('question');
    };

    const handleQuestionSelect = (question: SimplifiedModeQuestion) => {
        setSelectedQuestion(question);
        if (question.options && question.options.length > 0) {
            setStep('options');
        } else {
            setStep('confirm');
        }
    };

    const handleOptionSelect = (optionId: string, value: string) => {
        setSelections(prev => ({ ...prev, [optionId]: value }));
    };

    const handleSubmit = () => {
        let query = selectedQuestion?.text || '';
        // In a real app, you would construct a more robust query string.
        // For this demo, we'll just use the question text.
        onQuerySubmit(query);
    };

    const renderStep = () => {
        switch (step) {
            case 'category':
                return (
                    <div>
                        <h3 className="text-xl font-semibold text-center text-gray-800 mb-4">What would you like to learn about?</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {SIMPLIFIED_MODE_WIZARD_CONFIG.map(cat => (
                                <button key={cat.id} onClick={() => handleCategorySelect(cat)} className="group text-left p-6 border border-gray-300 rounded-lg hover:bg-primary-light hover:border-primary-blue transition-all duration-200">
                                    <cat.icon className="h-8 w-8 text-primary-blue mb-2 transition-transform group-hover:scale-110" />
                                    <h4 className="font-bold text-lg text-gray-900">{cat.name}</h4>
                                    <p className="text-sm text-gray-500 mt-1">Explore data related to {cat.name.toLowerCase()}.</p>
                                </button>
                            ))}
                        </div>
                    </div>
                );

            case 'question':
                return (
                    <div>
                        <h3 className="text-xl font-semibold text-center text-gray-800 mb-4">Choose your data focus</h3>
                        <div className="space-y-3">
                            {selectedCategory?.questions.map(q => (
                                <button key={q.id} onClick={() => handleQuestionSelect(q)} className="w-full text-left p-4 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors">
                                    <p className="font-semibold text-gray-800">{q.text}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                );
            
            case 'confirm':
                 return (
                    <div className="text-center">
                        <h3 className="text-xl font-semibold text-center text-gray-800 mb-2">Ready to go?</h3>
                        <p className="text-gray-500 mb-4">You're asking:</p>
                        <p className="text-2xl font-bold text-primary-blue bg-primary-light p-4 rounded-lg">"{selectedQuestion?.text}"</p>
                         <p className="text-xs text-gray-500 mt-4">💡 Tip: This is a great starting point! You can always refine your question later.</p>
                    </div>
                );

            default: return null;
        }
    };

    const getBreadcrumbs = () => {
        const crumbs = [{ label: 'Start', step: 'category' }];
        if (step !== 'category' && selectedCategory) {
            crumbs.push({ label: selectedCategory.name, step: 'question' });
        }
        if ((step === 'options' || step === 'confirm') && selectedQuestion) {
            crumbs.push({ label: 'Question', step: 'options' });
        }
         if (step === 'confirm') {
            crumbs.push({ label: 'Confirm', step: 'confirm' });
        }
        return crumbs;
    }

    return (
        <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
            <div className="mb-6">
                <div className="flex items-center text-sm text-gray-500">
                    {getBreadcrumbs().map((crumb, index) => (
                        <React.Fragment key={index}>
                            <button 
                                onClick={() => setStep(crumb.step as WizardStep)}
                                className="hover:text-primary-blue disabled:text-gray-800 disabled:font-semibold disabled:cursor-default"
                                disabled={step === crumb.step}
                            >
                                {crumb.label}
                            </button>
                            {index < getBreadcrumbs().length - 1 && <span className="mx-2">/</span>}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            <div className="min-h-[200px] flex items-center justify-center">
                 {renderStep()}
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-300 flex justify-between items-center">
                <div>
                     <button onClick={onSwitchToAdvanced} className="text-sm font-semibold text-gray-500 hover:text-primary-blue">
                        Switch to Advanced Mode
                    </button>
                </div>
                <div className="flex gap-3">
                    {step !== 'category' && (
                        <button onClick={handleStartOver} className="px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 rounded-md transition-colors">
                            Start Over
                        </button>
                    )}
                    {step === 'confirm' && (
                         <button onClick={handleSubmit} className="bg-primary-blue text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-primary-dark transition-colors">
                            Ask Question
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SimplifiedModeWizard;
