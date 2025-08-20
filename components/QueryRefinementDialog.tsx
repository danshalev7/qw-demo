
import React, { useState, useEffect } from 'react';
import { ClarificationRequest, UserSelections, AmbiguityType } from '../types';
import { getRefinedQuery } from '../services/geminiService';
import { BotIcon, SpinnerIcon, CheckCircleIcon } from '../constants';

interface QueryRefinementDialogProps {
    isOpen: boolean;
    onClose: () => void;
    originalQuery: string;
    requests: ClarificationRequest[];
    onSubmit: (refinedQuery: string) => void;
}

const QueryRefinementDialog: React.FC<QueryRefinementDialogProps> = ({ isOpen, onClose, originalQuery, requests, onSubmit }) => {
    const [selections, setSelections] = useState<UserSelections>({});
    const [view, setView] = useState<'clarifying' | 'confirming' | 'loading'>('clarifying');
    const [refinedQuery, setRefinedQuery] = useState('');

    useEffect(() => {
        // Reset state when a new set of requests comes in
        if (isOpen) {
            setSelections({});
            setView('clarifying');
            setRefinedQuery('');
        }
    }, [isOpen, requests]);

    if (!isOpen) return null;

    const handleSelect = (type: AmbiguityType, option?: string) => {
        setSelections(prev => {
            const newSelections = {...prev};
            if(option === undefined) {
                delete newSelections[type];
            } else {
                newSelections[type] = option;
            }
            return newSelections;
        });
    };

    const handleConfirm = async () => {
        setView('loading');
        const finalQuery = await getRefinedQuery(originalQuery, selections);
        setRefinedQuery(finalQuery);
        setView('confirming');
    };

    const handleSubmit = () => {
        onSubmit(refinedQuery);
    };

    const allClarified = requests.length > 0 && requests.every(req => selections[req.ambiguityType]);

    return (
        <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white border border-gray-300 rounded-lg shadow-2xl w-full max-w-2xl animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-gray-300 flex items-start gap-4">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary-light flex items-center justify-center">
                        <BotIcon className="h-6 w-6 text-primary-blue" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Let's refine your question</h2>
                        <p className="text-gray-500 mt-1">I need to clarify a few things to get you the right results.</p>
                    </div>
                </div>

                <div className="p-6 max-h-[60vh] overflow-y-auto">
                    {view === 'loading' && (
                        <div className="flex flex-col items-center justify-center h-48">
                            <SpinnerIcon className="animate-spin h-8 w-8 text-primary-blue" />
                            <p className="mt-3 text-gray-700">Generating refined query...</p>
                        </div>
                    )}
                    {view === 'confirming' && (
                         <div className="text-center p-4 bg-gray-100 rounded-lg">
                            <CheckCircleIcon className="h-10 w-10 text-success-green mx-auto mb-3" />
                            <p className="text-gray-500 mb-2">Ready to search for:</p>
                            <p className="text-lg font-semibold text-gray-900">{refinedQuery}</p>
                        </div>
                    )}
                    {view === 'clarifying' && (
                        <div className="space-y-6">
                            {requests.map((req) => {
                                const currentSelection = selections[req.ambiguityType];
                                return (
                                    <div key={req.ambiguityType}>
                                        <div className="flex justify-between items-center">
                                            <h3 className="font-semibold text-gray-900">{req.question}</h3>
                                            {currentSelection && (
                                                <button onClick={() => handleSelect(req.ambiguityType)} className="text-xs text-primary-blue hover:text-primary-dark font-semibold">
                                                    Change
                                                </button>
                                            )}
                                        </div>

                                        {currentSelection ? (
                                            <div className="mt-2 p-3 text-center bg-gray-200 rounded-md text-gray-900 font-medium">
                                                {currentSelection}
                                            </div>
                                        ) : (
                                            <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
                                                {req.options.map(opt => (
                                                    <button
                                                        key={opt}
                                                        onClick={() => handleSelect(req.ambiguityType, opt)}
                                                        className="w-full text-center p-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-md hover:bg-primary-blue hover:text-white transition-colors"
                                                    >
                                                        {opt}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="p-4 bg-gray-50 rounded-b-lg flex justify-end items-center gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200 rounded-md transition-colors">
                        Cancel
                    </button>
                     {view === 'clarifying' && (
                        <button 
                            onClick={handleConfirm}
                            disabled={!allClarified}
                            className="bg-primary-blue text-white font-semibold px-5 py-2 rounded-md hover:bg-primary-dark transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                            Confirm Selections
                        </button>
                    )}
                    {view === 'confirming' && (
                        <button onClick={handleSubmit} className="bg-success-green text-white font-semibold px-6 py-2 rounded-md hover:bg-green-700 transition-colors">
                           Proceed
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default QueryRefinementDialog;