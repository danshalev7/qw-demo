import React, { useState, useMemo } from 'react';
import { KNOWLEDGE_BASE_ENTRIES, BookOpenIcon, CheckCircleIcon } from '../constants';
import { KnowledgeEntryType } from '../types';

const KnowledgeBase: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<KnowledgeEntryType | 'All'>('All');

    const filteredEntries = useMemo(() => {
        return KNOWLEDGE_BASE_ENTRIES.filter(entry => {
            const matchesTab = activeTab === 'All' || entry.type === activeTab;
            const matchesSearch = searchTerm.trim() === '' ||
                entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                entry.description.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesTab && matchesSearch;
        });
    }, [searchTerm, activeTab]);

    const tabs: (KnowledgeEntryType | 'All')[] = ['All', KnowledgeEntryType.Metric, KnowledgeEntryType.BusinessRule, KnowledgeEntryType.DataDefinition];

    const DetailItem: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
        <div>
            <h4 className="font-semibold text-xs text-gray-500 uppercase tracking-wider">{label}</h4>
            <div className="mt-1 text-gray-900">{children}</div>
        </div>
    );

    return (
        <div className="bg-white border border-gray-300 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <BookOpenIcon className="h-5 w-5 text-primary-blue" />
                <span>Knowledge Base</span>
            </h3>
            <div className="mb-3">
                <input
                    type="text"
                    placeholder="Search documentation..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-gray-100 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-blue/50 focus:border-primary-blue"
                />
            </div>
            <div className="border-b border-gray-300 mb-3">
                <nav className="-mb-px flex space-x-4 overflow-x-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`whitespace-nowrap pb-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                                activeTab === tab
                                    ? 'border-primary-blue text-primary-blue'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-400'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                {filteredEntries.length > 0 ? filteredEntries.map(entry => (
                    <div key={entry.id} className="bg-gray-50 rounded-md p-3 border border-gray-200">
                        <div className="flex justify-between items-start">
                             <div className="flex-grow">
                                <p className="font-semibold text-gray-800">{entry.title}</p>
                                <p className="text-xs text-gray-500">{entry.type}</p>
                            </div>
                           {entry.isVerified && (
                               <div className="flex-shrink-0 flex items-center gap-1 text-xs text-success-green bg-success-mint px-2 py-0.5 rounded-full font-medium">
                                   <CheckCircleIcon className="h-3.5 w-3.5" />
                                   Verified
                               </div>
                           )}
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-300 text-sm space-y-3">
                            <DetailItem label="Description">
                                <p className="font-mono text-xs bg-gray-200 text-gray-900 p-1.5 rounded">{entry.description}</p>
                            </DetailItem>
                            {entry.context && <DetailItem label="Business Context"><p>{entry.context}</p></DetailItem>}
                            <DetailItem label="Data Sources">
                                <div className="flex flex-wrap gap-1">
                                    {entry.dataSources.map(ds => <span key={ds} className="text-xs bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded-md font-mono">{ds}</span>)}
                                </div>
                            </DetailItem>
                             {entry.changeHistory && (
                                <DetailItem label="Change History">
                                    <ul className="text-xs space-y-1">
                                        {entry.changeHistory.map((h, i) => <li key={i}><span className="font-semibold">{h.date}:</span> {h.change}</li>)}
                                    </ul>
                                </DetailItem>
                            )}
                            <div className="text-xs text-gray-400 text-right">
                                Last Updated: {entry.lastUpdated} {entry.isVerified ? `by ${entry.verifiedBy}` : `(${entry.confidence})`}
                            </div>
                        </div>
                    </div>
                )) : (
                    <p className="text-center text-gray-500 py-4 text-sm">No entries found.</p>
                )}
            </div>
        </div>
    );
};

export default KnowledgeBase;
