import React, { useState, useEffect } from 'react';
import { BotIcon, CheckCircleIcon, SpinnerIcon, DatabaseIcon } from '../constants';

type ConnectionStep = 'Idle' | 'Connecting' | 'Connected' | 'Analyzing' | 'Summary';
type LogStatus = 'pending' | 'success' | 'info';
interface LogItem {
    text: string;
    status: LogStatus;
}
type SummaryTab = 'Tables' | 'Relationships' | 'Business Terms';

const SummaryModal: React.FC<{ onStart: () => void }> = ({ onStart }) => {
    const [activeTab, setActiveTab] = useState<SummaryTab>('Tables');

    const tabs: SummaryTab[] = ['Tables', 'Relationships', 'Business Terms'];
    const tabContent = {
        'Tables': {
            title: "47 Tables Categorized",
            items: ["Core (12)", "Lookup (28)", "Archive (7)"]
        },
        'Relationships': {
            title: "156 Connections Mapped",
            items: ["Foreign keys (89)", "Business logic (45)", "Calculated (22)"]
        },
        'Business Terms': {
            title: "23 Terminology Patterns",
            items: ["Customer segmentation", "Sales stages", "Revenue categories"]
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white border border-gray-300 rounded-lg shadow-2xl w-full max-w-lg animate-fade-in-up">
                <div className="p-6 border-b border-gray-300">
                    <h2 className="text-xl font-bold text-gray-900">Schema Discovery Complete!</h2>
                    <p className="text-gray-500 mt-1">QueryWeaver has built a comprehensive knowledge graph of your database.</p>
                </div>
                <div className="p-6">
                    <div className="border-b border-gray-300 mb-4">
                        <nav className="-mb-px flex space-x-6">
                            {tabs.map(tab => (
                                <button key={tab} onClick={() => setActiveTab(tab)} className={`whitespace-nowrap pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab ? 'border-primary-blue text-primary-blue' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-400'}`}>
                                    {tab}
                                </button>
                            ))}
                        </nav>
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900">{tabContent[activeTab].title}</h3>
                        <ul className="mt-2 space-y-1 list-disc list-inside text-gray-700">
                            {tabContent[activeTab].items.map(item => <li key={item}>{item}</li>)}
                        </ul>
                    </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-b-lg text-right">
                    <button onClick={onStart} className="bg-primary-blue text-white font-semibold px-6 py-2.5 rounded-md hover:bg-primary-dark transition-colors transform hover:scale-105">
                        Start Querying
                    </button>
                </div>
            </div>
        </div>
    );
};

const ConnectionFlow: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const [step, setStep] = useState<ConnectionStep>('Idle');
    const [log, setLog] = useState<LogItem[]>([]);
    const [tableCount, setTableCount] = useState(0);

    const connectionString = "postgresql://demo_user:****@demo-server.falkordb.com:5432/CRMDemo?sslmode=require";

    const handleTestConnection = () => {
        setStep('Connecting');
        setLog([]);
    };

    const handleAnalyzeSchema = () => {
        setStep('Analyzing');
        setLog([]);
        setTableCount(0);
    };

    useEffect(() => {
        const timeouts: ReturnType<typeof setTimeout>[] = [];
        if (step === 'Connecting') {
            const steps = [
                { text: "Connecting to database...", delay: 500, status: 'pending' as LogStatus },
                { text: "Authenticating credentials...", delay: 2500, status: 'pending' as LogStatus },
                { text: "Validating SSL certificate...", delay: 3500, status: 'pending' as LogStatus },
                { text: "Connection successful!", delay: 4500, status: 'success' as LogStatus },
            ];
            
            steps.forEach((s, index) => {
                timeouts.push(setTimeout(() => {
                    setLog(prev => {
                        const newLog = [...prev];
                        if (index > 0) newLog[index - 1].status = 'success';
                        newLog.push({ text: s.text, status: s.status });
                        return newLog;
                    });
                    if (s.text === "Connection successful!") {
                        setStep('Connected');
                    }
                }, s.delay));
            });
        }
        
        if (step === 'Analyzing') {
            const analysisSteps = [
                { text: "Scanning database structure...", delay: 500 },
                { text: "Found 47 tables...", delay: 3500, action: 'table_count' },
                { text: "Analyzing relationships...", delay: 4500 },
                { text: "Mapping 156 relationships...", delay: 6500 },
                { text: "Detecting business terminology...", delay: 8000 },
                { text: "Building knowledge graph...", delay: 9500 },
                { text: "Analysis complete!", delay: 10500 },
            ];
            
             analysisSteps.forEach((s, index) => {
                timeouts.push(setTimeout(() => {
                     setLog(prev => {
                        const newLog = [...prev];
                        if (index > 0 && prev[index - 1]) newLog[index-1].status = 'success';
                        newLog.push({ text: s.text, status: 'pending' });
                        return newLog;
                    });

                    if (s.action === 'table_count') {
                        const interval = setInterval(() => {
                            setTableCount(prev => {
                                if (prev < 47) return prev + 1;
                                clearInterval(interval);
                                return 47;
                            });
                        }, 50);
                    }
                     if (s.text === "Analysis complete!") {
                        timeouts.push(setTimeout(() => setStep('Summary'), 1000));
                    }
                }, s.delay));
            });
        }

        return () => timeouts.forEach(clearTimeout);
    }, [step]);


    const renderLog = () => (
        <div className="mt-6 space-y-3 text-sm">
            {log.map((item, index) => (
                <div key={index} className="flex items-center gap-3 text-gray-700 animate-fade-in">
                    <div className="w-5 h-5 flex-shrink-0">
                        {item.status === 'pending' && <SpinnerIcon className="animate-spin text-primary-blue" />}
                        {item.status === 'success' && <CheckCircleIcon className="text-success-green" />}
                    </div>
                    <span>{item.text.replace('47', tableCount.toString())}</span>
                </div>
            ))}
        </div>
    );

    return (
        <main className="h-full flex items-center justify-center p-4 overflow-y-auto bg-gray-50">
             {step === 'Summary' && <SummaryModal onStart={onComplete} />}
            <div className="w-full max-w-2xl">
                <div className="flex flex-col items-center text-center mb-8">
                    <div className="mb-4 flex items-center justify-center h-16 w-16 rounded-full bg-primary-light">
                        <BotIcon className="h-8 w-8 text-primary-blue" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">Connect to your Database</h1>
                    <p className="text-gray-500 mt-2">Let's connect to your enterprise data warehouse to build the knowledge graph.</p>
                </div>
                
                <div className="bg-white border border-gray-300 rounded-lg p-8 shadow-xl">
                    <div>
                        <label className="text-sm font-medium text-gray-700">Database Type</label>
                        <div className="mt-2 flex items-center gap-3 bg-gray-100 border border-gray-300 rounded-md px-3 py-2">
                             <DatabaseIcon className="h-5 w-5 text-gray-500"/>
                             <span className="font-semibold text-gray-900">PostgreSQL (Recommended)</span>
                        </div>
                    </div>

                    <div className="mt-6">
                         <label className="text-sm font-medium text-gray-700">Connection String</label>
                         <input
                            type="text"
                            value={connectionString}
                            readOnly
                            className="w-full mt-2 bg-gray-100 border border-gray-300 rounded-md px-3 py-2 text-gray-500 font-mono text-sm"
                        />
                        <p className="mt-2 text-xs text-gray-500">Demo credentials provided - click 'Test Connection' to simulate enterprise database connection.</p>
                    </div>
                    
                    {(step === 'Connecting' || step === 'Analyzing') && renderLog()}

                    <div className="mt-8 pt-6 border-t border-gray-300 flex justify-end">
                        {step === 'Idle' && (
                            <button onClick={handleTestConnection} className="bg-primary-blue text-white font-semibold px-5 py-2.5 rounded-md hover:bg-primary-dark transition-colors">
                                Test Connection
                            </button>
                        )}
                         {step === 'Connecting' && (
                            <button disabled className="bg-gray-500 text-white font-semibold px-5 py-2.5 rounded-md cursor-not-allowed flex items-center">
                                <SpinnerIcon className="animate-spin -ml-1 mr-2 h-5 w-5"/>
                                Testing...
                            </button>
                        )}
                        {step === 'Connected' && (
                             <button onClick={handleAnalyzeSchema} className="bg-success-green text-white font-semibold px-5 py-2.5 rounded-md hover:bg-green-700 transition-colors animate-fade-in">
                                Continue to Schema Analysis
                            </button>
                        )}
                         {step === 'Analyzing' && (
                            <button disabled className="bg-gray-500 text-white font-semibold px-5 py-2.5 rounded-md cursor-not-allowed flex items-center">
                                <SpinnerIcon className="animate-spin -ml-1 mr-2 h-5 w-5"/>
                                Analyzing Schema...
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
};

export default ConnectionFlow;