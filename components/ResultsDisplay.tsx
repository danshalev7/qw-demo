

import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import { QueryResult, DataFreshnessInfo, DataFreshnessStatus, DataStory, Insight, InsightSeverity, InsightType } from '../types';
import { CodeIcon, SparklesIcon, ChevronDownIcon, TrendingUpIcon, TrendingDownIcon, LinkIcon, AwardIcon, AlertTriangleIcon, SpinnerIcon } from '../constants';

// --- New Charting Component ---

const ChartDisplay: React.FC<{ result: QueryResult; query: string }> = ({ result, query }) => {
    const COLORS = ['#2563EB', '#059669', '#D97706', '#7C3AED', '#DC2626', '#1E40AF', '#6B7280'];

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white/80 border border-gray-300 p-2 rounded-md shadow-lg text-sm backdrop-blur-sm">
                    <p className="label text-gray-900 font-bold">{`${label}`}</p>
                    {payload.map((p: any, index: number) => (
                         <p key={index} style={{ color: p.color }} className="intro">{`${p.name} : ${typeof p.value === 'number' ? p.value.toLocaleString() : p.value}`}</p>
                    ))}
                </div>
            );
        }
        return null;
    };

    const processData = (data: { headers: string[], rows: any[][] }) => {
        if (!data || data.headers.length < 2 || data.rows.length === 0) {
            return { processedData: [], keys: { nameKey: '', dataKey: '' } };
        }
        
        const headers = data.headers;
        const nameKey = headers[0];
        const dataKey = headers[1];

        const processedData = data.rows.map(row => {
            const rawValue = row[1];
            const value = typeof rawValue === 'string' ? parseFloat(rawValue.replace(/,/g, '')) : rawValue;
            return {
                [nameKey]: row[0],
                [dataKey]: isNaN(value) ? 0 : value,
            };
        }).sort((a, b) => b[dataKey] - a[dataKey]);

        return { processedData, keys: { nameKey, dataKey } };
    };

    if (!result.suggestedChartType || result.suggestedChartType === 'table') {
        return (
            <div className="flex items-center justify-center h-full text-center text-gray-500 p-4 bg-gray-100 rounded-lg min-h-[400px]">
                <div>
                    <p className="font-semibold">Chart Not Recommended</p>
                    <p className="text-sm mt-1">The data structure is best viewed in a table.</p>
                </div>
            </div>
        );
    }

    const { processedData, keys } = processData(result.mockData);
    
    if (processedData.length === 0) {
        return <div className="text-gray-500 p-4">Not enough data to generate a chart.</div>;
    }
    
    const renderChart = () => {
        switch (result.suggestedChartType) {
            case 'bar':
                return (
                    <BarChart data={processedData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#D1D5DB" />
                        <XAxis dataKey={keys.nameKey} stroke="#6B7280" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#6B7280" tick={{ fontSize: 12 }} />
                        <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'rgba(37, 99, 235, 0.1)'}} />
                        <Bar dataKey={keys.dataKey} fill="#2563EB" />
                    </BarChart>
                );
            case 'line':
                const lineData = [...processedData].reverse();
                return (
                    <LineChart data={lineData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#D1D5DB" />
                        <XAxis dataKey={keys.nameKey} stroke="#6B7280" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#6B7280" tick={{ fontSize: 12 }} />
                        <RechartsTooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{fontSize: "14px"}}/>
                        <Line type="monotone" name={keys.dataKey} dataKey={keys.dataKey} stroke="#059669" activeDot={{ r: 8 }} />
                    </LineChart>
                );
            case 'pie':
                return (
                    <PieChart>
                        <Pie
                            data={processedData}
                            dataKey={keys.dataKey}
                            nameKey={keys.nameKey}
                            cx="50%"
                            cy="50%"
                            outerRadius={120}
                            fill="#2563EB"
                            label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                        >
                            {processedData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <RechartsTooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{fontSize: "14px"}}/>
                    </PieChart>
                );
            default:
                return null;
        }
    };
    
    return (
        <div className="h-full w-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold truncate text-gray-900" title={query}>Chart: {query}</h3>
            </div>
            <div className="flex-grow w-full h-96 min-h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                    {renderChart()}
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const Tooltip: React.FC<{ content: React.ReactNode; children: React.ReactNode }> = ({ content, children }) => (
    <div className="relative group">
        {children}
        <div className="absolute bottom-full mb-2 w-max max-w-xs bg-gray-900 text-white text-xs rounded py-1.5 px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10 border border-gray-600 shadow-lg">
            {content}
        </div>
    </div>
);

const DataFreshnessDisplay: React.FC<{ freshnessInfo: DataFreshnessInfo[] }> = ({ freshnessInfo }) => {
    const getStatusStyles = (status: DataFreshnessStatus) => {
        switch (status) {
            case DataFreshnessStatus.RealTime: return { dot: 'bg-success-green', text: 'text-success-green' };
            case DataFreshnessStatus.Fresh: return { dot: 'bg-success-green', text: 'text-success-green' };
            case DataFreshnessStatus.Recent: return { dot: 'bg-yellow-500', text: 'text-yellow-500' };
            case DataFreshnessStatus.Stale: return { dot: 'bg-warning-orange', text: 'text-warning-orange' };
            case DataFreshnessStatus.VeryStale: return { dot: 'bg-error-red', text: 'text-error-red' };
            case DataFreshnessStatus.Updating: return { dot: 'bg-primary-blue', text: 'text-primary-blue' };
            case DataFreshnessStatus.Offline: return { dot: 'bg-gray-500', text: 'text-gray-500' };
            default: return { dot: 'bg-gray-500', text: 'text-gray-500' };
        }
    };
    
    const renderTooltipContent = (info: DataFreshnessInfo) => (
        <div className="space-y-1 text-left">
            <p><span className="font-semibold text-gray-400">Frequency:</span> {info.updateFrequency}</p>
            {info.nextUpdate && <p><span className="font-semibold text-gray-400">Next Update:</span> {info.nextUpdate}</p>}
        </div>
    );
    
    const warnings = [];
    const hasStale = freshnessInfo.some(f => f.status === DataFreshnessStatus.Stale || f.status === DataFreshnessStatus.VeryStale);
    const hasRealTime = freshnessInfo.some(f => f.status === DataFreshnessStatus.RealTime);
    const veryStaleItems = freshnessInfo.filter(f => f.status === DataFreshnessStatus.VeryStale);
    const offlineItems = freshnessInfo.filter(f => f.status === DataFreshnessStatus.Offline);

    if (offlineItems.length > 0) {
        warnings.push({ type: 'error', message: `${offlineItems.map(i => i.sourceName).join(', ')} is currently offline. Results may be incomplete or unavailable.` });
    }
    if (veryStaleItems.length > 0) {
        warnings.push({ type: 'warning', message: `Warning: ${veryStaleItems.map(i => i.sourceName).join(', ')} data is over a week old. Results may not reflect current status.` });
    } else if (hasStale && hasRealTime) {
        warnings.push({ type: 'info', message: `Analysis mixes real-time data with older data. Recent changes in stale sources may not be reflected.` });
    }

    return (
        <div className="mt-4">
            <h3 className="text-lg font-semibold mb-2 text-gray-900">Data Currency</h3>
            {warnings.map((warn, i) => (
                <div key={i} className={`flex items-start gap-2.5 p-2.5 rounded-md mb-3 text-sm ${warn.type === 'error' ? 'bg-error-red/10 text-error-red' : 'bg-warning-orange/10 text-warning-orange'}`}>
                    <AlertTriangleIcon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${warn.type === 'error' ? 'text-error-red' : 'text-warning-orange'}`} />
                    <span>{warn.message}</span>
                </div>
            ))}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {freshnessInfo.map(info => {
                    const styles = getStatusStyles(info.status);
                    return (
                        <Tooltip key={info.sourceName} content={renderTooltipContent(info)}>
                            <div className="bg-gray-100 p-3 rounded-lg border border-gray-300/80 h-full">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold text-gray-900">{info.sourceName}</p>
                                    {info.status === DataFreshnessStatus.Updating ? (
                                        <SpinnerIcon className="h-4 w-4 text-primary-blue animate-spin" />
                                    ) : (
                                        <div className="relative flex h-2 w-2">
                                            {info.status === DataFreshnessStatus.RealTime && <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${styles.dot} opacity-75`}></span>}
                                            <span className={`relative inline-flex rounded-full h-2 w-2 ${styles.dot}`}></span>
                                        </div>
                                    )}
                                </div>
                                <p className={`text-xs mt-1 ${styles.text}`}>{info.lastUpdated}</p>
                                {info.status === DataFreshnessStatus.Updating && info.updateProgress !== undefined && (
                                     <div className="w-full bg-gray-300 rounded-full h-1.5 mt-2">
                                        <div className="bg-primary-blue h-1.5 rounded-full" style={{ width: `${info.updateProgress}%` }}></div>
                                    </div>
                                )}
                            </div>
                        </Tooltip>
                    );
                })}
            </div>
        </div>
    );
};

const DataStoryDisplay: React.FC<{ story: DataStory }> = ({ story }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="bg-intelligence-blue border border-primary-blue/20 rounded-lg p-4 animate-fade-in">
            <div className="flex items-start gap-3">
                <SparklesIcon className="h-6 w-6 text-primary-blue flex-shrink-0 mt-1" />
                <div className="flex-grow">
                    <h3 className="text-lg font-bold text-gray-900">{story.title}</h3>
                    <p className="text-sm text-gray-700 mt-1">{story.summary}</p>
                </div>
            </div>

            {isExpanded && (
                <div className="mt-4 pl-9 space-y-4 animate-fade-in-down">
                    <div>
                        <h4 className="font-semibold text-gray-900">Full Narrative</h4>
                        <div className="mt-1 space-y-2 text-sm text-gray-600">
                            {story.detailedNarrative.map((p, i) => <p key={i}>{p}</p>)}
                        </div>
                    </div>
                     <div>
                        <h4 className="font-semibold text-gray-900">Key Implications</h4>
                        <ul className="mt-1 list-disc list-inside space-y-1 text-sm text-gray-600">
                             {story.implications.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-900">Suggested Next Steps</h4>
                        <ul className="mt-1 list-disc list-inside space-y-1 text-sm text-gray-600">
                             {story.nextSteps.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                </div>
            )}
            
            <div className="mt-3 flex justify-between items-center pl-9">
                 <div className="text-xs text-gray-500">
                    Story Confidence: <span className="font-semibold text-gray-700">{ (story.confidence * 100).toFixed(0) }%</span>
                </div>
                <button 
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-primary-blue bg-primary-light rounded-md hover:bg-primary-blue/20 transition-colors"
                >
                    <span>{isExpanded ? 'Collapse Story' : 'Expand Story'}</span>
                    <ChevronDownIcon className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
            </div>
        </div>
    );
};

const InsightAnnotations: React.FC<{
    insights: Insight[];
    onSuggestedQuery: (query: string) => void;
}> = ({ insights, onSuggestedQuery }) => {

    const getInsightAppearance = (severity: InsightSeverity, type: InsightType) => {
        let styles = {
            bgColor: 'bg-gray-100',
            borderColor: 'border-gray-400',
            iconColor: 'text-gray-600',
            IconComponent: AwardIcon,
        };

        switch (severity) {
            case InsightSeverity.High:
                styles.bgColor = 'bg-error-red/10';
                styles.borderColor = 'border-error-red/50';
                styles.iconColor = 'text-error-red';
                break;
            case InsightSeverity.Medium:
                styles.bgColor = 'bg-warning-orange/10';
                styles.borderColor = 'border-warning-orange/50';
                styles.iconColor = 'text-warning-orange';
                break;
            case InsightSeverity.Low:
                styles.bgColor = 'bg-success-mint';
                styles.borderColor = 'border-success-green/50';
                styles.iconColor = 'text-success-green';
                break;
        }

        switch (type) {
            case InsightType.Anomaly:
            case InsightType.DataQuality:
                 styles.IconComponent = AlertTriangleIcon;
                 break;
            case InsightType.Trend:
                styles.IconComponent = TrendingUpIcon;
                break;
            case InsightType.Decline:
                styles.IconComponent = TrendingDownIcon;
                styles.iconColor = 'text-error-red';
                break;
            case InsightType.Correlation:
                styles.IconComponent = LinkIcon;
                break;
            case InsightType.Benchmark:
            case InsightType.PositivePerformance:
                 styles.IconComponent = AwardIcon;
                 break;
            default:
                styles.IconComponent = AwardIcon;
                break;
        }
        return styles;
    };

    const renderDetails = (details: Insight['details']) => (
        <div className="text-xs space-y-2 text-left">
            {details.suggestedInvestigation && details.suggestedInvestigation.length > 0 && (
                <div>
                    <h5 className="font-semibold text-gray-400">Investigate:</h5>
                    <ul className="list-disc list-inside">
                        {details.suggestedInvestigation.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
            )}
            {details.relatedDataPoints && details.relatedDataPoints.length > 0 && (
                <div>
                    <h5 className="font-semibold text-gray-400">Related Data:</h5>
                    <ul className="list-disc list-inside">
                        {details.relatedDataPoints.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
            )}
             {details.confidenceLevel && (
                 <p><span className="font-semibold text-gray-400">Confidence:</span> {(details.confidenceLevel * 100).toFixed(0)}%</p>
             )}
        </div>
    );

    return (
        <div className="space-y-3 animate-fade-in">
             <h3 className="text-lg font-semibold text-gray-900">Smart Insights</h3>
             {insights.map(insight => {
                 const { bgColor, borderColor, iconColor, IconComponent } = getInsightAppearance(insight.severity, insight.type);
                 return (
                     <div key={insight.id} className={`border rounded-lg p-3 ${bgColor} ${borderColor}`}>
                        <Tooltip content={renderDetails(insight.details)}>
                            <div className="flex items-start gap-3">
                                <IconComponent className={`h-5 w-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
                                <div className="flex-grow">
                                    <p className="font-semibold text-gray-900">{insight.title}</p>
                                    <p className="text-sm text-gray-700">{insight.description}</p>
                                </div>
                            </div>
                        </Tooltip>
                        {insight.suggestedQueries && insight.suggestedQueries.length > 0 && (
                            <div className="mt-2 pl-8 flex flex-wrap gap-2">
                                {insight.suggestedQueries.map((query, i) => (
                                    <button
                                        key={i}
                                        onClick={() => onSuggestedQuery(query)}
                                        className="text-xs font-medium bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue px-2.5 py-1 rounded-full transition-colors"
                                    >
                                        {query}
                                    </button>
                                ))}
                            </div>
                        )}
                     </div>
                 );
             })}
        </div>
    );
};

const ResultsDisplay: React.FC<{ result: QueryResult; query: string; onGenerateApiCode: () => void; onGenerateExecutiveSummary: () => void; onSuggestedQuery: (query: string) => void; mode: 'simplified' | 'advanced' }> = ({ result, query, onGenerateApiCode, onGenerateExecutiveSummary, onSuggestedQuery, mode }) => {
    const canShowChart = result.suggestedChartType && result.suggestedChartType !== 'table';
    const [view, setView] = useState<'table' | 'chart'>(canShowChart ? 'chart' : 'table');

    useEffect(() => {
        const canShow = result.suggestedChartType && result.suggestedChartType !== 'table';
        setView(canShow ? 'chart' : 'table');
    }, [result]);

    const GuidedNextSteps = () => {
        const steps = [
            "Compare this to last quarter",
            "See what these customers bought",
            "Find similar customers",
            "Create a report from this data",
        ];

        return (
            <div className="bg-gray-100 rounded-lg p-4 mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Guided Next Steps</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {steps.map((step, i) => (
                        <button
                            key={i}
                            onClick={() => onSuggestedQuery(step)}
                            className="text-left p-3 border border-gray-300 rounded-lg hover:bg-primary-light transition-colors duration-200 w-full font-medium text-primary-blue"
                        >
                            {step}
                        </button>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div id="results-panel" className="space-y-6">
            {result.dataStory && <DataStoryDisplay story={result.dataStory} />}
            
            {mode === 'simplified' && result.dataStory && <GuidedNextSteps />}

            {result.insights && result.insights.length > 0 && (
                <InsightAnnotations insights={result.insights} onSuggestedQuery={onSuggestedQuery} />
            )}
            
            <div>
                <div className="flex justify-between items-center border-b border-gray-300 mb-4">
                    <div className="flex">
                        <button onClick={() => setView('table')} className={`px-4 py-2 text-sm font-medium transition-colors ${view === 'table' ? 'text-primary-blue border-b-2 border-primary-blue' : 'text-gray-500 hover:text-gray-900'}`}>
                            Result Details
                        </button>
                        {canShowChart && (
                            <button onClick={() => setView('chart')} className={`px-4 py-2 text-sm font-medium transition-colors ${view === 'chart' ? 'text-primary-blue border-b-2 border-primary-blue' : 'text-gray-500 hover:text-gray-900'}`}>
                                Chart
                            </button>
                        )}
                    </div>
                     <div className="flex items-center gap-2">
                        <button
                            onClick={onGenerateExecutiveSummary}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-200/50 rounded-md hover:bg-gray-200 transition-colors"
                        >
                            <AwardIcon className="h-4 w-4" />
                            Executive Summary
                        </button>
                        <button 
                            onClick={onGenerateApiCode}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-200/50 rounded-md hover:bg-gray-200 transition-colors"
                        >
                            <CodeIcon className="h-4 w-4" />
                            Generate API Code
                        </button>
                    </div>
                </div>
                
                {view === 'chart' && canShowChart ? (
                    <ChartDisplay result={result} query={query} />
                ) : (
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-lg font-semibold mb-2 text-gray-900">Generated SQL</h3>
                            <pre className="bg-gray-100 p-3 rounded-md text-sm text-gray-900 overflow-x-auto font-mono"><code>{result.sql}</code></pre>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold mb-2 text-gray-900">Explanation</h3>
                            <div className="text-sm text-gray-700 bg-gray-100/50 p-3 rounded-md space-y-2">
                                {result.explanation.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                            </div>
                        </div>
                         <div className="grid grid-cols-3 gap-4 text-sm">
                            <InfoChip label="Confidence" value={`${(result.confidence * 100).toFixed(0)}%`} />
                            <InfoChip label="Data Sources" value={result.dataSource} />
                            <InfoChip label="Execution Time" value={`${result.executionTime}ms`} />
                        </div>
                        {result.dataFreshness && <DataFreshnessDisplay freshnessInfo={result.dataFreshness} />}
                        <div className="mt-4">
                            <h3 className="text-lg font-semibold mb-2 text-gray-900">Result Preview</h3>
                            <div className="overflow-x-auto max-h-60 border border-gray-300 rounded-lg">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-100 sticky top-0">
                                        <tr>
                                            {result.mockData.headers.map(header => <th key={header} className="p-2 font-medium text-gray-700">{header}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.mockData.rows.map((row, i) => (
                                            <tr key={i} className="border-b border-gray-300 last:border-b-0 even:bg-gray-50">
                                                {row.map((cell, j) => <td key={j} className="p-2 whitespace-nowrap text-gray-700">{String(cell)}</td>)}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const InfoChip: React.FC<{label: string, value: string | number}> = ({label, value}) => (
    <div className="bg-gray-100 rounded-md p-2 border border-gray-300/70">
        <div className="text-xs text-gray-500">{label}</div>
        <div className="font-semibold text-gray-900 truncate">{value}</div>
    </div>
);

export default ResultsDisplay;
