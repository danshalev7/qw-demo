import React, { useState } from 'react';
import { FileTextIcon, GitMergeIcon, BarChart3Icon, LinkIcon, DatabaseIcon, BookOpenIcon, CheckCircleIcon, XCircleIcon } from '../constants';

// --- Visual Components for Demonstrations ---
const SchemaTextView = () => (
    <div className="bg-gray-800 p-3 rounded-lg border border-gray-600 h-40 font-mono text-xs text-gray-400 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-t from-gray-800 to-transparent"></div>
        <p>&lt;table name="customers"&gt;</p>
        <p>&nbsp;&nbsp;&lt;column name="id"/&gt;</p>
        <p>&nbsp;&nbsp;&lt;column name="name"/&gt;</p>
        <p>&lt;/table&gt;</p>
        <p>&lt;table name="orders"&gt;</p>
        <p>&nbsp;&nbsp;&lt;column name="id"/&gt;</p>
        <p>&nbsp;&nbsp;&lt;column name="customer_id"/&gt;</p>
        <p>&nbsp;&nbsp;... 3,098 more columns</p>
    </div>
);
const SchemaGraphView = () => (
    <svg width="100%" height="160" viewBox="0 0 200 100" className="h-40">
        <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#3B82F6" />
            </marker>
        </defs>
        <g fill="none" stroke="#6B7280" strokeWidth="1">
            <line x1="50" y1="50" x2="150" y2="25" markerEnd="url(#arrow)" />
            <line x1="50" y1="50" x2="150" y2="75" markerEnd="url(#arrow)" />
        </g>
        <g>
            <circle cx="50" cy="50" r="15" fill="#1F2937" stroke="#3B82F6" strokeWidth="2" />
            <text x="50" y="52" textAnchor="middle" fill="white" fontSize="8">Orders</text>
        </g>
        <g>
            <circle cx="150" cy="25" r="15" fill="#1F2937" stroke="#4B5563" strokeWidth="2" />
            <text x="150" y="27" textAnchor="middle" fill="white" fontSize="7">Customers</text>
        </g>
         <g>
            <circle cx="150" cy="75" r="15" fill="#1F2937" stroke="#4B5563" strokeWidth="2" />
            <text x="150" y="77" textAnchor="middle" fill="white" fontSize="8">Products</text>
        </g>
    </svg>
);
const PlanningProbabilisticView = () => (
    <div className="h-40 flex items-center justify-center">
        <p className="text-gray-400 text-center italic">"Based on token proximity, 'revenue' probably relates to the 'orders' table..."</p>
    </div>
);
const PlanningDeterministicView = () => (
    <svg width="100%" height="160" viewBox="0 0 200 100" className="h-40">
        <defs><marker id="arrow2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#34D399" /></marker></defs>
        <g fill="none" stroke="#4B5563" strokeWidth="1">
            <line x1="20" y1="50" x2="80" y2="25" /><line x1="20" y1="50" x2="80" y2="75" />
            <line x1="80" y1="25" x2="140" y2="50" /><line x1="80" y1="75" x2="140" y2="50" />
            <line x1="140" y1="50" x2="180" y2="50" />
        </g>
        <g fill="none" stroke="#34D399" strokeWidth="2.5" strokeDasharray="4 2">
            <path d="M 20 50 C 50 50, 50 25, 80 25" /><path d="M 80 25 C 110 25, 110 50, 140 50" markerEnd="url(#arrow2)" />
            <animate attributeName="stroke-dashoffset" from="20" to="0" dur="1.5s" repeatCount="indefinite" />
        </g>
        <g><circle cx="20" cy="50" r="8" fill="#1F2937" /></g><g><circle cx="80" cy="25" r="8" fill="#1F2937" /></g>
        <g><circle cx="80" cy="75" r="8" fill="#1F2937" /></g><g><circle cx="140" cy="50" r="8" fill="#1F2937" /></g>
        <g><circle cx="180" cy="50" r="8" fill="#1F2937" /></g>
    </svg>
);
const ScalabilityLimitedView = () => (
    <svg width="100%" height="160" viewBox="0 0 200 100" className="h-40">
        <path d="M 20 80 Q 80 80, 120 40 T 180 35" stroke="#F87171" strokeWidth="3" fill="none" />
        <text x="100" y="20" textAnchor="middle" fill="#F87171" fontSize="10">Performance Degrades</text>
        <g stroke="#4B5563" strokeWidth="1"><line x1="20" y1="80" x2="180" y2="80" /><line x1="20" y1="80" x2="20" y2="20" /></g>
        <text x="100" y="95" textAnchor="middle" fill="gray" fontSize="8">Query Complexity</text>
    </svg>
);
const ScalabilityLinearView = () => (
     <svg width="100%" height="160" viewBox="0 0 200 100" className="h-40">
        <path d="M 20 80 L 180 25" stroke="#34D399" strokeWidth="3" fill="none" />
        <text x="100" y="20" textAnchor="middle" fill="#34D399" fontSize="10">Linear Scaling</text>
        <g stroke="#4B5563" strokeWidth="1"><line x1="20" y1="80" x2="180" y2="80" /><line x1="20" y1="80" x2="20" y2="20" /></g>
        <text x="100" y="95" textAnchor="middle" fill="gray" fontSize="8">Query Complexity</text>
    </svg>
);


const COMPARISON_TOPICS = [
    {
        id: 'schema',
        title: 'Schema Representation',
        icon: FileTextIcon,
        llm: {
            title: 'Schema as Text',
            description: 'The database schema is flattened into text and stuffed into the prompt. The LLM must re-learn relationships on every query.',
            visual: SchemaTextView,
            takeaways: ["Context window limits", "Loses relational integrity", "Computationally expensive"]
        },
        graph: {
            title: 'Schema as a Graph',
            description: "The schema is ingested once into a knowledge graph, preserving all relationships as a queryable, persistent structure.",
            visual: SchemaGraphView,
            takeaways: ["Infinite scale", "Deterministic relationships", "Structurally aware"]
        }
    },
    {
        id: 'planning',
        title: 'Query Planning',
        icon: GitMergeIcon,
        llm: {
            title: 'Probabilistic Guessing',
            description: 'The LLM uses statistical patterns in the text to guess which tables and columns are related to the user\'s question.',
            visual: PlanningProbabilisticView,
            takeaways: ["Error-prone", "Non-deterministic", "Unexplainable failures"]
        },
        graph: {
            title: 'Deterministic Pathfinding',
            description: "QueryWeaver uses graph traversal algorithms (like shortest path) to find the single, correct path between concepts.",
            visual: PlanningDeterministicView,
            takeaways: ["99%+ accuracy", "Reliable & repeatable", "Explainable joins"]
        }
    },
     {
        id: 'scalability',
        title: 'Scalability Limits',
        icon: BarChart3Icon,
        llm: {
            title: 'Context-Bound',
            description: 'Performance and accuracy degrade rapidly as schema complexity increases, quickly exceeding context window limits.',
            visual: ScalabilityLimitedView,
            takeaways: ["Fails on large schemas", "High token costs", "Slow for complex queries"]
        },
        graph: {
            title: 'Infinite Graph Traversal',
            description: "Performance scales linearly with query complexity, not schema size. Can handle thousands of tables and relationships.",
            visual: ScalabilityLinearView,
            takeaways: ["Enterprise-grade scale", "Low computational overhead", "Consistently fast"]
        }
    },
    // Add other topics here if needed
];


const Takeaway: React.FC<{ text: string, isGraph: boolean }> = ({ text, isGraph }) => (
    <li className="flex items-center gap-2 text-sm">
        {isGraph 
            ? <CheckCircleIcon className="h-4 w-4 text-success-green flex-shrink-0" /> 
            : <XCircleIcon className="h-4 w-4 text-error-red flex-shrink-0" />
        }
        <span>{text}</span>
    </li>
);

const TechnicalSuperiority: React.FC = () => {
    const [activeTopicId, setActiveTopicId] = useState('schema');
    const activeTopic = COMPARISON_TOPICS.find(t => t.id === activeTopicId)!;

    return (
        <section className="w-full py-16 sm:py-24 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
                        An Architectural Evolution, Not an Iteration
                    </h2>
                    <p className="mt-4 max-w-3xl mx-auto text-lg text-gray-700">
                        While others optimize prompts, we rebuilt the foundation. Explore how our graph-powered architecture provides a deterministic, scalable, and accurate alternative to the fundamental limitations of LLM-only text-to-SQL.
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Topic Selector */}
                    <div className="lg:w-1/4 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
                        {COMPARISON_TOPICS.map(topic => (
                            <button
                                key={topic.id}
                                onClick={() => setActiveTopicId(topic.id)}
                                className={`flex-shrink-0 w-full p-4 rounded-lg text-left transition-all duration-200 ${
                                    activeTopicId === topic.id 
                                    ? 'bg-primary-blue text-white shadow-lg' 
                                    : 'bg-white text-gray-700 hover:bg-primary-light hover:text-primary-dark'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <topic.icon className={`h-6 w-6 ${activeTopicId === topic.id ? 'text-white' : 'text-primary-blue'}`} />
                                    <span className="font-semibold">{topic.title}</span>
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* Comparison Display */}
                    <div className="lg:w-3/4" key={activeTopic.id}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                            {/* LLM-Only Column */}
                            <div className="bg-gray-800 text-white p-6 rounded-xl border-2 border-gray-600">
                                <h3 className="text-xl font-bold mb-3">{activeTopic.llm.title}</h3>
                                <activeTopic.llm.visual />
                                <p className="text-sm text-gray-300 mt-3 h-20">{activeTopic.llm.description}</p>
                                <ul className="mt-4 space-y-2">
                                    {activeTopic.llm.takeaways.map(t => <Takeaway key={t} text={t} isGraph={false} />)}
                                </ul>
                            </div>

                            {/* Graph-Powered Column */}
                            <div className="bg-white p-6 rounded-xl border-2 border-primary-blue">
                                 <h3 className="text-xl font-bold text-primary-dark mb-3">{activeTopic.graph.title}</h3>
                                <activeTopic.graph.visual />
                                <p className="text-sm text-gray-700 mt-3 h-20">{activeTopic.graph.description}</p>
                                <ul className="mt-4 space-y-2 text-gray-900">
                                    {activeTopic.graph.takeaways.map(t => <Takeaway key={t} text={t} isGraph={true} />)}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="text-center mt-16 p-6 bg-white rounded-2xl shadow-xl">
                    <p className="text-sm text-gray-600 mb-2">Our graph intelligence is powered by the world's fastest graph database</p>
                    <a href="https://falkordb.com" target="_blank" rel="noopener noreferrer" className="text-2xl font-bold text-primary-blue hover:underline">
                        FalkorDB
                    </a>
                    <p className="text-gray-600 mt-2 max-w-2xl mx-auto">Leveraging sparse matrix operations and GraphBLAS for unparalleled performance in complex data traversal—the ideal engine for enterprise-scale knowledge graphs.</p>
                </div>
            </div>
        </section>
    );
};

export default TechnicalSuperiority;
