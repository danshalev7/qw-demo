import React, { useState, useEffect } from 'react';
import { ExecutiveSummary, QueryResult, SummaryTone } from '../types';
import { generateExecutiveSummary } from '../services/geminiService';
import { SpinnerIcon, LightbulbIcon, TrendingUpIcon, ZapIcon, CheckCircleIcon, AwardIcon } from '../constants';

interface ExecutiveSummaryDialogProps {
    isOpen: boolean;
    onClose: () => void;
    query: string;
    result: QueryResult;
}

const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div>
        <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-2">
            {icon}
            <span>{title}</span>
        </h3>
        <div className="pl-8 text-gray-700">{children}</div>
    </div>
);

const ExecutiveSummaryDialog: React.FC<ExecutiveSummaryDialogProps> = ({ isOpen, onClose, query, result }) => {
    const [summary, setSummary] = useState<ExecutiveSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [tone, setTone] = useState<SummaryTone>(SummaryTone.Board);

    const fetchSummary = async (selectedTone: SummaryTone) => {
        setIsLoading(true);
        setError(null);
        setSummary(null);
        try {
            const generatedSummary = await generateExecutiveSummary(query, result, selectedTone);
            setSummary(generatedSummary);
        } catch (e: any) {
            setError(e.message || 'Failed to generate summary.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchSummary(tone);
        }
    }, [isOpen, tone]);

    const handleCopy = () => {
        if (!summary) return;
        const summaryText = `
### Key Findings
${summary.keyFindings.map(f => `- ${f}`).join('\n')}

### Business Impact
${summary.businessImpact}

### Strategic Implications
${summary.strategicImplications}

### Recommended Actions
${summary.recommendedActions.map(a => `- ${a}`).join('\n')}

---
Confidence: ${summary.confidenceIndicator}
Disclaimer: ${summary.disclaimer || 'N/A'}
        `.trim();
        navigator.clipboard.writeText(summaryText);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white border border-gray-300 rounded-lg shadow-2xl w-full max-w-3xl flex flex-col h-[90vh] animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-300 flex-shrink-0 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Executive Summary</h2>
                        <p className="text-sm text-gray-500 mt-1">AI-generated strategic overview for leadership.</p>
                    </div>
                     <div className="flex items-center gap-2">
                        <label htmlFor="tone-select" className="text-sm font-medium text-gray-700">Tone:</label>
                        <select
                            id="tone-select"
                            value={tone}
                            onChange={(e) => setTone(e.target.value as SummaryTone)}
                            disabled={isLoading}
                            className="bg-gray-100 border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-blue/50"
                        >
                            {Object.values(SummaryTone).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto p-6">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center h-full">
                            <SpinnerIcon className="animate-spin h-10 w-10 text-primary-blue" />
                            <p className="mt-4 text-gray-700">Generating summary...</p>
                        </div>
                    )}
                    {error && <div className="text-center text-error-red">{error}</div>}
                    {summary && (
                        <div className="space-y-6 animate-fade-in">
                            <Section title="Key Findings" icon={<LightbulbIcon className="h-6 w-6 text-yellow-500" />}>
                                <ul className="list-disc list-outside pl-5 space-y-1">
                                    {summary.keyFindings.map((finding, i) => <li key={i}>{finding}</li>)}
                                </ul>
                            </Section>
                             <Section title="Business Impact" icon={<TrendingUpIcon className="h-6 w-6 text-success-green" />}>
                                <p>{summary.businessImpact}</p>
                            </Section>
                             <Section title="Strategic Implications" icon={<ZapIcon className="h-6 w-6 text-info-purple" />}>
                                <p>{summary.strategicImplications}</p>
                            </Section>
                             <Section title="Recommended Actions" icon={<CheckCircleIcon className="h-6 w-6 text-primary-blue" />}>
                                 <ul className="list-disc list-outside pl-5 space-y-1">
                                    {summary.recommendedActions.map((action, i) => <li key={i}>{action}</li>)}
                                </ul>
                            </Section>

                             <div className="mt-8 pt-4 border-t border-gray-200 text-sm text-gray-500 space-y-2">
                                <p><strong>Confidence:</strong> {summary.confidenceIndicator}</p>
                                {summary.disclaimer && <p><strong>Disclaimer:</strong> {summary.disclaimer}</p>}
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-3 bg-gray-50 rounded-b-lg flex justify-end items-center gap-3 border-t border-gray-300 flex-shrink-0">
                     <button onClick={handleCopy} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors">
                        Copy to Clipboard
                    </button>
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200 rounded-md transition-colors">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExecutiveSummaryDialog;
