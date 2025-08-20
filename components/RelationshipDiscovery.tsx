import React, { useState } from 'react';
import { DISCOVERED_RELATIONSHIPS, ZapIcon, ChevronDownIcon } from '../constants';

interface RelationshipDiscoveryProps {
    onSelectQuery: (query: string) => void;
}

const RelationshipDetail: React.FC<{ detail: { label: string; value: string | React.ReactNode; } }> = ({ detail }) => (
    <div>
        <h4 className="font-semibold text-xs text-gray-500 uppercase tracking-wider">{detail.label}</h4>
        <div className="mt-1 text-gray-900">{detail.value}</div>
    </div>
);

const RelationshipDiscovery: React.FC<RelationshipDiscoveryProps> = ({ onSelectQuery }) => {
    const [expandedId, setExpandedId] = useState<string | null>(DISCOVERED_RELATIONSHIPS[0]?.id || null);

    const toggleItem = (id: string) => {
        setExpandedId(prev => (prev === id ? null : id));
    };

    return (
        <div id="relationship-discovery-panel" className="bg-white border border-gray-300 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <ZapIcon className="h-5 w-5 text-primary-blue" />
                <span>Relationship Discovery</span>
            </h3>
            <div className="space-y-2">
                {DISCOVERED_RELATIONSHIPS.map(item => {
                    const isExpanded = expandedId === item.id;
                    return (
                        <div key={item.id} className="bg-gray-100/50 rounded-md transition-all">
                            <button
                                onClick={() => toggleItem(item.id)}
                                className="w-full text-left flex justify-between items-start gap-3 p-3"
                                aria-expanded={isExpanded}
                                aria-controls={`details-${item.id}`}
                            >
                                <div className="flex-grow">
                                    <p className="font-semibold text-gray-700">{item.title}</p>
                                    <p className={`mt-1 text-sm ${isExpanded ? 'text-gray-600' : 'text-gray-500'}`}>{item.summary}</p>
                                </div>
                                <ChevronDownIcon className={`h-5 w-5 text-gray-500 transition-transform duration-200 flex-shrink-0 mt-0.5 ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>
                            {isExpanded && (
                                <div id={`details-${item.id}`} className="px-3 pb-3 text-sm space-y-4 animate-fade-in-down border-t border-gray-300 pt-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <RelationshipDetail detail={{ label: 'Strength', value: <span className={`font-bold ${item.strengthColor}`}>{item.strength}</span> }} />
                                        <RelationshipDetail detail={{ label: 'Confidence', value: `r=${item.confidence.toFixed(2)}` }} />
                                        <RelationshipDetail detail={{ label: 'Significance', value: item.statisticalSignificance }} />
                                        <RelationshipDetail detail={{ label: 'Sample Size', value: item.sampleSize }} />
                                    </div>
                                    <RelationshipDetail detail={{ label: 'Business Interpretation', value: item.businessInterpretation }} />
                                     <div>
                                        <h4 className="font-semibold text-xs text-gray-500 uppercase tracking-wider">Suggested Actions</h4>
                                        <ul className="mt-1 list-disc list-inside space-y-1 text-gray-900">
                                            {item.suggestedActions.map((action, i) => <li key={i}>{action}</li>)}
                                        </ul>
                                    </div>
                                    {item.suggestedQuery && (
                                        <button
                                            onClick={() => onSelectQuery(item.suggestedQuery!)}
                                            className="w-full text-center py-2 text-sm font-semibold text-primary-blue rounded-md bg-primary-light hover:bg-primary-blue/20 transition-colors"
                                        >
                                            Investigate this Relationship
                                        </button>
                                    )}
                                    {item.seasonalComponent && (
                                        <div className="p-2 bg-blue-50 border border-blue-200 rounded-md text-xs text-blue-800">
                                            <strong>Seasonal Context:</strong> {item.seasonalComponent}
                                        </div>
                                    )}
                                     {item.caution && (
                                        <div className="p-2 bg-yellow-50 border border-yellow-300 rounded-md text-xs text-yellow-800">
                                            <strong>Caution:</strong> {item.caution}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default RelationshipDiscovery;
