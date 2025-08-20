import React, { useState } from 'react';
import { DISCOVERED_METRICS, BriefcaseIcon, ChevronDownIcon } from '../constants';

interface BusinessMetricsDiscoveryProps {
    onSelectMetric: (query: string) => void;
}

const BusinessMetricsDiscovery: React.FC<BusinessMetricsDiscoveryProps> = ({ onSelectMetric }) => {
    const [expandedMetricId, setExpandedMetricId] = useState<string | null>(null);

    const toggleMetric = (id: string) => {
        setExpandedMetricId(prev => (prev === id ? null : id));
    };

    return (
        <div id="business-metrics-panel" className="bg-white border border-gray-300 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <BriefcaseIcon className="h-5 w-5 text-primary-blue" />
                <span>Discovered Business Metrics</span>
            </h3>
            <div className="space-y-2">
                {DISCOVERED_METRICS.map(metric => {
                    const isExpanded = expandedMetricId === metric.id;
                    return (
                        <div key={metric.id} className="bg-gray-100/50 rounded-md transition-all">
                            <button
                                onClick={() => toggleMetric(metric.id)}
                                className="w-full text-left flex justify-between items-center p-3"
                                aria-expanded={isExpanded}
                                aria-controls={`metric-details-${metric.id}`}
                            >
                                <span className="font-semibold text-gray-700">{metric.name}</span>
                                <ChevronDownIcon className={`h-5 w-5 text-gray-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>
                            {isExpanded && (
                                <div id={`metric-details-${metric.id}`} className="px-3 pb-3 text-sm text-gray-700 space-y-3 animate-fade-in-down">
                                    <p className="text-gray-500">{metric.description}</p>
                                    <div>
                                        <h4 className="font-semibold text-xs text-gray-500 uppercase tracking-wider">Formula</h4>
                                        <p className="mt-1 font-mono text-xs bg-gray-200 text-gray-900 p-1.5 rounded">{metric.formula}</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-xs text-gray-500 uppercase tracking-wider">Required Data</h4>
                                        <p className="mt-1 font-mono text-xs bg-gray-200 text-gray-900 p-1.5 rounded">{metric.requiredTables.join(', ')}</p>
                                    </div>
                                    <button
                                        onClick={() => onSelectMetric(metric.sampleQuery)}
                                        className="w-full text-center py-2 text-sm font-semibold text-primary-blue rounded-md bg-primary-light hover:bg-primary-blue/20 transition-colors"
                                    >
                                        Calculate this Metric
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default BusinessMetricsDiscovery;