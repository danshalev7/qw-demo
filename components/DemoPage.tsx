

import React, { useState, useCallback, Fragment, useEffect, useRef } from 'react';
import { QueryResult, QueryHistoryItem, QueryStatus, Database, DatabaseConnectionStatus, QueryGuidance, GuidanceType, SmartSuggestion, ClarificationRequest, DataFreshnessInfo, DataFreshnessStatus, DataStory, Insight, InsightSeverity, InsightType, Dashboard } from '../types';
import { generateQuery, getQueryGuidance, getAmbiguityClarifications } from '../services/geminiService';
import { SCHEMA_STATS, DATABASES, QUERY_EXAMPLES, SMART_SUGGESTIONS, BotIcon, CheckCircleIcon, AlertTriangleIcon, XCircleIcon, DatabaseIcon, LightbulbIcon, HelpCircleIcon, SpinnerIcon, CodeIcon, SparklesIcon, ChevronDownIcon, TrendingUpIcon, TrendingDownIcon, LinkIcon, AwardIcon, LayoutGridIcon } from '../constants';
import QueryRefinementDialog from './QueryRefinementDialog';
import KnowledgeBase from './KnowledgeBase';
import ApiCodeGeneratorDialog from './ApiCodeGeneratorDialog';
import ExecutiveSummaryDialog from './ExecutiveSummaryDialog';
import IntegrationPreview from './IntegrationPreview';
import RelationshipDiscovery from './RelationshipDiscovery';
import SimplifiedModeWizard from './SimplifiedModeWizard';
import ResultsDisplay from './ResultsDisplay';
import ContinueAnalysisPanel from './ContinueAnalysisPanel';
import DashboardSuggestionPrompt from './DashboardSuggestionPrompt';
import DashboardGenerationDialog from './DashboardGenerationDialog';
import GeneratedDashboard from './GeneratedDashboard';
import DashboardsPanel from './DashboardsPanel';
import WhatIfAnalysisPanel from './WhatIfAnalysisPanel';
import WhatIfScenarioBuilder from './WhatIfScenarioBuilder';


const AutoCompleteDisplay: React.FC<{
    suggestions: SmartSuggestion[];
    activeSuggestionIndex: number;
    onSelect: (suggestion: SmartSuggestion) => void;
    setActiveSuggestionIndex: (index: number) => void;
}> = ({ suggestions, activeSuggestionIndex, onSelect, setActiveSuggestionIndex }) => {
    if (suggestions.length === 0) {
        return (
            <div className="absolute top-full left-0 mt-2 w-full z-10 animate-fade-in-down">
                <div className="bg-white border border-gray-300 rounded-lg shadow-2xl p-4 text-sm text-gray-500">
                    <span className="font-semibold text-gray-700">No suggestions found.</span> Try asking about "customers", "orders", or "revenue".
                </div>
            </div>
         )
    }

    const activeSuggestion = suggestions[activeSuggestionIndex];
    if (!activeSuggestion) return null;

    return (
        <div className="absolute top-full left-0 mt-2 w-full md:w-[200%] lg:w-[220%] max-w-4xl flex gap-4 z-10 animate-fade-in-down">
            {/* Suggestions List */}
            <div className="bg-white border border-gray-300 rounded-lg shadow-2xl w-full md:w-1/2 flex-shrink-0">
                <ul className="py-1">
                    {suggestions.map((s, index) => (
                        <li
                            key={s.id}
                            onMouseEnter={() => setActiveSuggestionIndex(index)}
                            onClick={() => onSelect(s)}
                            className={`px-3 py-2 cursor-pointer text-sm transition-colors ${
                                index === activeSuggestionIndex
                                    ? 'bg-primary-blue text-white'
                                    : 'text-gray-700 hover:bg-gray-100'
                            }`}
                        >
                            {s.suggestionText}
                        </li>
                    ))}
                </ul>
            </div>
            
            {/* Context Card */}
            <div className="hidden md:block bg-white border border-gray-300 rounded-lg shadow-2xl w-1/2 p-4 text-sm flex-shrink-0">
                <h4 className="font-semibold text-primary-blue mb-3 text-base">Suggestion Details</h4>
                <div className="space-y-3">
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Sample Query</p>
                        <p className="text-gray-900 mt-0.5">{activeSuggestion.context.sampleQuery}</p>
                    </div>
                     <div className="border-t border-gray-300 my-2"></div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <p className="text-xs text-gray-500 font-medium">Est. Results</p>
                            <p className="text-gray-900 mt-0.5">{activeSuggestion.context.estimatedResults}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 font-medium">Output</p>
                            <p className="text-gray-900 font-mono text-xs mt-0.5 truncate" title={activeSuggestion.context.outputFormat}>{activeSuggestion.context.outputFormat}</p>
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Required Tables</p>
                        <p className="text-gray-900 font-mono text-xs bg-gray-100 p-1.5 rounded mt-1">
                            {activeSuggestion.context.requiredTables}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};


const Card: React.FC<{ children: React.ReactNode, className?: string, id?: string }> = ({ children, className, id }) => (
    <div id={id} className={`bg-white border border-gray-300 rounded-lg p-4 ${className}`}>
        {children}
    </div>
);

const Loader: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <BotIcon className="h-12 w-12 text-primary-blue animate-pulse-fast mb-4" />
        <p className="text-lg font-semibold text-gray-700">QueryWeaver is thinking...</p>
        <p className="text-sm text-gray-500 mt-1">Analyzing schema, traversing knowledge graph, and generating SQL.</p>
    </div>
);

const QueryExampleCard: React.FC<{ example: typeof QUERY_EXAMPLES[0], onSelect: (query: string) => void }> = ({ example, onSelect }) => (
    <button
        onClick={() => onSelect(example.query)}
        className="text-left p-4 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors duration-200 w-full"
    >
        <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-primary-blue">{example.level}</span>
        </div>
        <p className="mt-1 font-semibold text-gray-900">{example.query}</p>
        <p className="mt-2 text-xs text-gray-500">{example.description}</p>
    </button>
);

const GuidancePanel: React.FC<{ 
    guidance: QueryGuidance[], 
    onApplySuggestion: (text: string) => void,
    onApplyClarification: (originalTerm: string, newTerm: string) => void
}> = ({ guidance, onApplySuggestion, onApplyClarification }) => {
    if (guidance.length === 0) return null;

    const getIcon = (type: GuidanceType) => {
        switch (type) {
            case GuidanceType.LargeDatasetWarning:
            case GuidanceType.ImpossibleQuery:
                return <AlertTriangleIcon className="h-5 w-5 text-warning-orange flex-shrink-0" />;
            case GuidanceType.AmbiguousTerm:
                return <HelpCircleIcon className="h-5 w-5 text-primary-blue flex-shrink-0" />;
            case GuidanceType.MissingJoin:
            case GuidanceType.SyntaxCorrection:
            case GuidanceType.OptimizationSuggestion:
                return <LightbulbIcon className="h-5 w-5 text-info-purple flex-shrink-0" />;
            default:
                return <div className="w-5 h-5"></div>;
        }
    };
    
    const getOriginalTerm = (message: string): string => {
        const match = message.match(/'([^']+)'/);
        return match ? match[1] : '';
    };

    return (
        <div className="space-y-3 mb-4">
            {guidance.map((item, index) => (
                <div key={index} className="flex items-start gap-3 bg-primary-light/40 border border-primary-blue/30 p-3 rounded-lg text-sm">
                    <div className="flex-shrink-0 mt-0.5">{getIcon(item.type)}</div>
                    <div className="flex-grow">
                        <p className="text-gray-700">{item.message}</p>
                        {item.correction && (
                             <button onClick={() => onApplySuggestion(item.correction!)} className="mt-2 text-left text-primary-blue font-semibold hover:text-primary-dark text-xs py-1 px-2 rounded bg-primary-blue/10 hover:bg-primary-blue/20 transition-colors">
                                Apply suggestion: "{item.correction}"
                            </button>
                        )}
                        {item.options && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                {item.options.map(option => (
                                    <button 
                                        key={option} 
                                        onClick={() => onApplyClarification(getOriginalTerm(item.message), option)}
                                        className="text-xs font-medium bg-gray-200 hover:bg-gray-300 text-gray-700 px-2 py-1 rounded-md transition-colors"
                                    >
                                        Use "{option}"
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

const SchemaIntelligence: React.FC = () => (
    <Card className="h-full" id="intelligence-panel">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Schema Intelligence</h3>
        <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
                <InfoChip label="Tables" value={SCHEMA_STATS.tables} />
                <InfoChip label="Columns" value={SCHEMA_STATS.columns} />
                <InfoChip label="Relationships" value={SCHEMA_STATS.relationships} />
                <InfoChip label="Business Terms" value={SCHEMA_STATS.businessTerms} />
            </div>
            <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Confidence Distribution</h4>
                <div className="flex w-full h-3 rounded-full overflow-hidden bg-gray-200">
                    {SCHEMA_STATS.confidenceBreakdown.map(item => (
                        <div key={item.name} style={{ width: `${item.value}%`, backgroundColor: item.color }} title={`${item.name}: ${item.value}%`}></div>
                    ))}
                </div>
            </div>
        </div>
    </Card>
);

const InfoChip: React.FC<{label: string, value: string | number}> = ({label, value}) => (
    <div className="bg-gray-100 rounded-md p-2 border border-gray-300/70">
        <div className="text-xs text-gray-500">{label}</div>
        <div className="font-semibold text-gray-900 truncate">{value}</div>
    </div>
);

const DatabaseStatus: React.FC<{ databases: Database[] }> = ({ databases }) => {
    const getStatusIcon = (status: DatabaseConnectionStatus) => {
        switch (status) {
            case DatabaseConnectionStatus.Connected: return <CheckCircleIcon className="h-4 w-4 text-success-green" />;
            case DatabaseConnectionStatus.Warning: return <AlertTriangleIcon className="h-4 w-4 text-warning-orange" />;
            case DatabaseConnectionStatus.Disconnected: return <XCircleIcon className="h-4 w-4 text-error-red" />;
        }
    };
    return (
        <Card id="database-status">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Database Connections</h3>
            <div className="space-y-2">
                {databases.map(db => (
                    <div key={db.id} className="flex items-center justify-between text-sm p-2 bg-gray-100/50 rounded-md">
                        <div className="flex items-center gap-2">
                            <DatabaseIcon className="h-5 w-5 text-gray-500" />
                            <div>
                                <p className="font-medium text-gray-900">{db.name}</p>
                                <p className="text-xs text-gray-500">{db.type}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-medium">
                            {getStatusIcon(db.status)}
                            <span>{db.status}</span>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const QueryHistory: React.FC<{ history: QueryHistoryItem[], onSelect: (item: QueryHistoryItem) => void }> = ({ history, onSelect }) => {
    const getStatusIcon = (status: QueryStatus) => {
        switch (status) {
            case QueryStatus.Success: return <CheckCircleIcon className="h-4 w-4 text-success-green" />;
            case QueryStatus.Error: return <XCircleIcon className="h-4 w-4 text-error-red" />;
            case QueryStatus.Running: return <div className="h-3 w-3 rounded-full bg-primary-blue animate-pulse" />;
        }
    };
    return (
        <Card className="h-full" id="query-history">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">History</h3>
            <div className="space-y-2 text-sm max-h-48 overflow-y-auto pr-1">
                {history.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No queries yet.</p>
                ) : (
                    [...history].reverse().map(item => (
                        <button key={item.id} onClick={() => onSelect(item)} className="w-full text-left flex items-center gap-3 p-2 bg-gray-100/50 rounded-md hover:bg-gray-100 transition-colors">
                            <div>{getStatusIcon(item.status)}</div>
                            <p className="truncate flex-1 text-gray-700" title={item.query}>{item.query}</p>
                        </button>
                    ))
                )}
            </div>
        </Card>
    );
}

const ModeToggle: React.FC<{ mode: 'simplified' | 'advanced', setMode: (mode: 'simplified' | 'advanced') => void }> = ({ mode, setMode }) => (
    <div className="flex bg-gray-200 rounded-lg p-1">
        <button onClick={() => setMode('simplified')} className={`w-1/2 flex items-center justify-center gap-2 py-1.5 rounded-md text-sm font-semibold transition-colors ${mode === 'simplified' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}>
            <LightbulbIcon className="h-4 w-4" />
            Simplified
        </button>
        <button onClick={() => setMode('advanced')} className={`w-1/2 flex items-center justify-center gap-2 py-1.5 rounded-md text-sm font-semibold transition-colors ${mode === 'advanced' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}>
            <CodeIcon className="h-4 w-4" />
            Advanced
        </button>
    </div>
);


// --- Main Demo Page Component ---

const DemoPage: React.FC = () => {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<QueryResult | null>(null);
    const [activeQuery, setActiveQuery] = useState<string | null>(null);
    const [history, setHistory] = useState<QueryHistoryItem[]>([]);
    const [guidance, setGuidance] = useState<QueryGuidance[]>([]);
    const [isGuidanceLoading, setIsGuidanceLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<SmartSuggestion[]>([]);
    const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [clarificationRequests, setClarificationRequests] = useState<ClarificationRequest[]>([]);
    const [isRefinementOpen, setIsRefinementOpen] = useState(false);
    const [originalQueryForRefinement, setOriginalQueryForRefinement] = useState('');
    const [isApiCodeGenOpen, setIsApiCodeGenOpen] = useState(false);
    const [isExecutiveSummaryOpen, setIsExecutiveSummaryOpen] = useState(false);
    const [dataForSummary, setDataForSummary] = useState<{ query: string; result: QueryResult; } | null>(null);
    const [mode, setMode] = useState<'simplified' | 'advanced'>('simplified');
    const [showContinuePanel, setShowContinuePanel] = useState(true);
    const autoCompleteRef = useRef<HTMLDivElement>(null);

    // --- New Dashboard States ---
    const [queryCounts, setQueryCounts] = useState<{ [key: string]: number }>({ customer: 0, revenue: 0 });
    const [showDashboardPrompt, setShowDashboardPrompt] = useState<string | null>(null);
    const [isGeneratingDashboard, setIsGeneratingDashboard] = useState(false);
    const [dashboards, setDashboards] = useState<Dashboard[]>([]);
    const [activeDashboard, setActiveDashboard] = useState<Dashboard | null>(null);

    // --- New What-If Scenario State ---
    const [isWhatIfBuilderOpen, setIsWhatIfBuilderOpen] = useState(false);

     useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (autoCompleteRef.current && !autoCompleteRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const handler = setTimeout(async () => {
            if (query.trim().length > 10 && !isLoading && !showSuggestions && !isRefinementOpen && mode === 'advanced') {
                setIsGuidanceLoading(true);
                try {
                    const newGuidance = await getQueryGuidance(query);
                    setGuidance(newGuidance);
                } finally {
                    setIsGuidanceLoading(false);
                }
            } else {
                setGuidance([]);
            }
        }, 500); // 500ms debounce

        return () => clearTimeout(handler);
    }, [query, isLoading, showSuggestions, isRefinementOpen, mode]);

    const handleQuerySubmit = useCallback(async (currentQuery: string) => {
        if (!currentQuery.trim() || isLoading) return;
        
        setActiveDashboard(null); // Always hide dashboard when a new query is run
        setShowSuggestions(false);
        setShowDashboardPrompt(null);

        // --- Dashboard Suggestion Logic ---
        const lowerQuery = currentQuery.toLowerCase();
        let topic: string | null = null;
        if (lowerQuery.includes('customer') || lowerQuery.includes('churn')) topic = 'customer';
        if (lowerQuery.includes('revenue') || lowerQuery.includes('sales')) topic = 'revenue';

        if (topic) {
            const newCount = (queryCounts[topic] || 0) + 1;
            setQueryCounts(prev => ({...prev, [topic as string]: newCount}));
            // Suggest dashboard on the 3rd query about the same topic
            if (newCount === 3) {
                 setShowDashboardPrompt(`${topic} metrics`);
            }
        }
        // --- End Dashboard Logic ---


        if (mode === 'advanced') {
            const clarifications = await getAmbiguityClarifications(currentQuery);
            if (clarifications.length > 0) {
                setOriginalQueryForRefinement(currentQuery);
                setClarificationRequests(clarifications);
                setIsRefinementOpen(true);
                return;
            }
        }

        setIsLoading(true);
        setError(null);
        setResult(null);
        setGuidance([]);
        setActiveQuery(currentQuery);

        const newHistoryItem: QueryHistoryItem = {
            id: Date.now().toString(),
            query: currentQuery,
            status: QueryStatus.Running,
            timestamp: new Date(),
        };
        setHistory(prev => [...prev, newHistoryItem]);

        try {
            if (mode === 'advanced') {
                const newGuidance = await getQueryGuidance(currentQuery);
                setGuidance(newGuidance);
            }

            const res = await generateQuery(currentQuery);
            setResult(res);
            setHistory(prev => prev.map(h => h.id === newHistoryItem.id ? { ...h, status: QueryStatus.Success, result: res } : h));
        } catch (e: any) {
            setError(e.message || 'An unknown error occurred.');
            setHistory(prev => prev.map(h => h.id === newHistoryItem.id ? { ...h, status: QueryStatus.Error } : h));
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, mode, queryCounts]);
    
    const handleRefinementSubmit = (refinedQuery: string) => {
        setIsRefinementOpen(false);
        setClarificationRequests([]);
        setQuery(refinedQuery);
        handleQuerySubmit(refinedQuery);
    };

    const handleSelectHistory = (item: QueryHistoryItem) => {
        setQuery(item.query);
        setActiveQuery(item.query);
        setActiveDashboard(null);
        if(item.status === QueryStatus.Success && item.result) {
            setResult(item.result);
            setError(null);
            setIsLoading(false);
            setMode('advanced'); // History selection implies advanced usage
        } else {
            setResult(null);
            setError(item.status === QueryStatus.Error ? "This query resulted in an error." : null);
        }
    };

    const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setQuery(value);

        if (value.trim().length > 2 && !isLoading && mode === 'advanced') {
            const lowerCaseValue = value.toLowerCase();
            const filtered = SMART_SUGGESTIONS.filter(s => 
                s.suggestionText.toLowerCase().includes(lowerCaseValue) ||
                s.triggers.some(trigger => lowerCaseValue.includes(trigger))
            ).slice(0, 5);
            
            setSuggestions(filtered);
            setActiveSuggestionIndex(0);
            setShowSuggestions(true);
        } else {
            setShowSuggestions(false);
        }
    };

    const handleSelectSuggestion = (suggestion: SmartSuggestion) => {
        const queryText = suggestion.suggestionText;
        setQuery(queryText);
        setShowSuggestions(false);
        handleQuerySubmit(queryText);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!showSuggestions || suggestions.length === 0 || mode !== 'advanced') return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveSuggestionIndex(prev => (prev + 1) % suggestions.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveSuggestionIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
        } else if (e.key === 'Enter' || e.key === 'Tab') {
             if (suggestions.length > 0) {
                e.preventDefault();
                handleSelectSuggestion(suggestions[activeSuggestionIndex]);
            }
        } else if (e.key === 'Escape') {
            setShowSuggestions(false);
        }
    };

    const handleSuggestedQuery = (suggestedQuery: string) => {
        setQuery(suggestedQuery);
        setMode('advanced');
        // Delay to allow UI to update to advanced mode before submitting
        setTimeout(() => handleQuerySubmit(suggestedQuery), 50);
    };

    const handleRelationshipQuerySelect = useCallback((relationshipQuery: string) => {
        setQuery(relationshipQuery);
        setMode('advanced');
        setTimeout(() => {
            handleQuerySubmit(relationshipQuery);
        }, 100);
    }, [handleQuerySubmit]);

    const handleGenerateExecutiveSummary = useCallback((query: string, result: QueryResult) => {
        setDataForSummary({ query, result });
        setIsExecutiveSummaryOpen(true);
    }, []);

    const handleContinueAnalysis = useCallback((continueQuery: string) => {
        setShowContinuePanel(false);
        setQuery(continueQuery);
        setMode('advanced');
        setTimeout(() => handleQuerySubmit(continueQuery), 50);
    }, [handleQuerySubmit]);

    const handleDashboardPromptConfirm = () => {
        setShowDashboardPrompt(null);
        setIsGeneratingDashboard(true);
    };

    const handleDashboardGenerationComplete = (dashboard: Dashboard) => {
        setIsGeneratingDashboard(false);
        setDashboards(prev => [...prev, dashboard]);
        setActiveDashboard(dashboard);
        // Reset query counts for the topic
        const topic = dashboard.name.toLowerCase().includes('customer') ? 'customer' : 'revenue';
        setQueryCounts(prev => ({...prev, [topic]: 0 }));
    };

    const renderMainContent = () => {
        if (activeDashboard) {
            return <GeneratedDashboard dashboard={activeDashboard} onExit={() => setActiveDashboard(null)} />;
        }
        if (isLoading) return <Loader />;
        if (error) {
            return (
                <div className="flex items-center justify-center h-full text-error-red">
                    <AlertTriangleIcon className="h-6 w-6 mr-2" />
                    <p>{error}</p>
                </div>
            );
        }
        if (result && activeQuery) {
            return <ResultsDisplay result={result} query={activeQuery} onGenerateApiCode={() => setIsApiCodeGenOpen(true)} onGenerateExecutiveSummary={() => handleGenerateExecutiveSummary(activeQuery, result)} onSuggestedQuery={handleSuggestedQuery} mode={mode} />;
        }
        return (
            <div className="space-y-4 p-4">
                 {showContinuePanel && !showDashboardPrompt ? (
                     <ContinueAnalysisPanel
                        onContinue={handleContinueAnalysis}
                        onDismiss={() => setShowContinuePanel(false)}
                     />
                 ) : (
                    <>
                    <h2 className="text-2xl font-bold text-gray-700 text-center">Welcome to QueryWeaver</h2>
                    {mode === 'advanced' ? (
                        <>
                            <p className="text-gray-500 text-center">Try one of our examples to see the power of knowledge graph-based text-to-SQL.</p>
                            <div className="grid md:grid-cols-1 gap-3 pt-4">
                                {QUERY_EXAMPLES.map(ex => (
                                    <QueryExampleCard key={ex.level} example={ex} onSelect={(q) => { setQuery(q); handleQuerySubmit(q); }} />
                                ))}
                            </div>
                        </>
                    ) : (
                        <p className="text-gray-500 text-center">Use the guided wizard above to start exploring your data, step-by-step.</p>
                    )}
                    </>
                 )}
            </div>
        );
    };

    return (
        <main className="h-full grid grid-cols-1 lg:grid-cols-10 gap-6 p-6 bg-gray-50 overflow-hidden">
            <ApiCodeGeneratorDialog
                isOpen={isApiCodeGenOpen}
                onClose={() => setIsApiCodeGenOpen(false)}
                query={activeQuery || ''}
            />
             {dataForSummary && (
                <ExecutiveSummaryDialog
                    isOpen={isExecutiveSummaryOpen}
                    onClose={() => setIsExecutiveSummaryOpen(false)}
                    query={dataForSummary.query}
                    result={dataForSummary.result}
                />
            )}
            <QueryRefinementDialog
                isOpen={isRefinementOpen}
                onClose={() => setIsRefinementOpen(false)}
                originalQuery={originalQueryForRefinement}
                requests={clarificationRequests}
                onSubmit={handleRefinementSubmit}
            />
            <DashboardGenerationDialog
                isOpen={isGeneratingDashboard}
                onClose={() => setIsGeneratingDashboard(false)}
                onComplete={handleDashboardGenerationComplete}
            />
            <WhatIfScenarioBuilder
                isOpen={isWhatIfBuilderOpen}
                onClose={() => setIsWhatIfBuilderOpen(false)}
            />
            {/* Left Panel (Content) */}
            <div className="lg:col-span-7 flex flex-col gap-6 overflow-hidden">
                <div id="query-input-area" className="relative z-20">
                    <div className="max-w-md mx-auto mb-4">
                        <ModeToggle mode={mode} setMode={setMode} />
                    </div>
                    {mode === 'advanced' ? (
                         <div ref={autoCompleteRef}>
                             <form onSubmit={(e) => { e.preventDefault(); handleQuerySubmit(query); }} className="flex gap-2">
                                <input
                                    type="text"
                                    value={query}
                                    onChange={handleQueryChange}
                                    onKeyDown={handleKeyDown}
                                    onFocus={(e) => handleQueryChange(e as any)}
                                    placeholder="Ask a question about your data..."
                                    className="w-full bg-white border-2 h-14 px-4 border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-primary-blue/50 focus:border-primary-blue transition"
                                    disabled={isLoading}
                                    autoComplete="off"
                                />
                                <button
                                    type="submit"
                                    className="bg-primary-blue text-white font-semibold px-6 h-14 rounded-lg hover:bg-primary-dark transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Running...' : 'Ask'}
                                </button>
                            </form>
                             {showSuggestions && (
                                <AutoCompleteDisplay
                                    suggestions={suggestions}
                                    activeSuggestionIndex={activeSuggestionIndex}
                                    onSelect={handleSelectSuggestion}
                                    setActiveSuggestionIndex={setActiveSuggestionIndex}
                                />
                            )}
                        </div>
                    ) : (
                        <SimplifiedModeWizard onQuerySubmit={handleQuerySubmit} onSwitchToAdvanced={() => setMode('advanced')} />
                    )}
                </div>

                <div className="flex-grow overflow-y-auto pr-2 bg-white border border-gray-300 rounded-lg p-4">
                     {showDashboardPrompt && !activeDashboard && (
                        <DashboardSuggestionPrompt 
                            topic={showDashboardPrompt}
                            onConfirm={handleDashboardPromptConfirm}
                            onDismiss={() => setShowDashboardPrompt(null)}
                        />
                    )}
                    
                    {mode === 'advanced' && (
                        <GuidancePanel 
                            guidance={guidance}
                            onApplySuggestion={(text) => {
                                setQuery(text);
                                setGuidance([]);
                            }}
                            onApplyClarification={(original, replacement) => {
                                setQuery(q => q.toLowerCase().replace(original.toLowerCase(), replacement));
                                setGuidance([]);
                            }}
                        />
                    )}

                    {isGuidanceLoading && <p className="text-sm text-center text-gray-500 mb-4">Analyzing query...</p>}

                    {renderMainContent()}
                </div>
            </div>

            {/* Right Panel (Intelligence) */}
            <div className="lg:col-span-3 flex flex-col gap-6 overflow-y-auto pr-2">
                <SchemaIntelligence />
                <DashboardsPanel dashboards={dashboards} onSelect={setActiveDashboard} />
                <WhatIfAnalysisPanel onLaunch={() => setIsWhatIfBuilderOpen(true)} />
                <RelationshipDiscovery onSelectQuery={handleRelationshipQuerySelect} />
                <KnowledgeBase />
                <IntegrationPreview />
                <DatabaseStatus databases={DATABASES} />
                <QueryHistory history={history} onSelect={handleSelectHistory}/>
            </div>
        </main>
    );
};

export default DemoPage;