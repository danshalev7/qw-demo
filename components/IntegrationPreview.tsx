import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip as RechartsTooltip } from 'recharts';
import { BotIcon, SlackIcon, TeamsIcon } from '../constants';

type View = 'slack' | 'teams';

const q3Data = [
    { name: 'Jul', customers: 120 },
    { name: 'Aug', customers: 98 },
    { name: 'Sep', customers: 154 },
];

const comparisonData = [
  { name: 'Q2', value: 297, color: '#6B7280' },
  { name: 'Q3', value: 372, color: '#2563EB' }
]

const UserAvatar: React.FC<{ initials: string; color: string; }> = ({ initials, color }) => (
    <div className={`flex-shrink-0 h-9 w-9 rounded-md flex items-center justify-center font-bold text-white text-sm ${color}`}>
        {initials}
    </div>
);

const BotAvatar: React.FC = () => (
    <div className={`flex-shrink-0 h-9 w-9 rounded-md flex items-center justify-center bg-gray-200`}>
        <BotIcon className="h-6 w-6 text-primary-blue" />
    </div>
);

const ChatMessage: React.FC<{ avatar: React.ReactNode, name: string, time: string, children: React.ReactNode}> = ({ avatar, name, time, children }) => (
    <div className="flex items-start gap-3">
        {avatar}
        <div className="flex-grow">
            <div className="flex items-baseline gap-2">
                <span className={`font-bold text-gray-900`}>{name}</span>
                <span className={`text-xs text-gray-500`}>{time}</span>
            </div>
            <div className={`mt-1 text-gray-700`}>
                {children}
            </div>
        </div>
    </div>
);

const BotResultChart: React.FC<{data: any[], title: string}> = ({ data, title }) => (
    <div className="h-40 w-full mt-2">
        <p className="text-sm font-semibold text-center mb-2 text-gray-900">{title}</p>
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <RechartsTooltip cursor={{fill: 'rgba(37, 99, 235, 0.1)'}} />
                <Bar dataKey={data[0].customers ? "customers" : "value"}>
                     {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || '#8884d8'} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    </div>
);

const ActionButtons: React.FC = () => (
    <div className="flex flex-wrap gap-2 mt-3">
        {['View Details', 'Create Report', 'Share with Team', 'Set Alert'].map(action => (
            <button key={action} className="text-xs font-medium bg-gray-200 hover:bg-gray-300 text-gray-700 px-2.5 py-1 rounded-md transition-colors opacity-70 cursor-not-allowed">
                {action}
            </button>
        ))}
    </div>
);

const AdaptiveCard: React.FC<{ children: React.ReactNode, view: View }> = ({ children, view }) => {
    if (view === 'slack') {
        return <div className="mt-2 border-l-4 border-primary-blue pl-3">{children}</div>;
    }
    return <div className="mt-2 border border-gray-300 bg-white rounded-md shadow-sm">{children}</div>;
};

const IntegrationPreview: React.FC = () => {
    const [view, setView] = useState<View>('slack');

    const renderContent = () => {
        const commonMessages = [
            <ChatMessage avatar={<UserAvatar initials="AW" color="bg-pink-600" />} name="Anna White" time="2:14 PM">
                <p>Does anyone have the latest numbers on customer growth for Q3? Need it for the exec summary.</p>
            </ChatMessage>,
            <ChatMessage avatar={<UserAvatar initials="MC" color="bg-blue-600" />} name="Mark Chen" time="2:15 PM">
                <p>Good question. Let's ask QueryWeaver.</p>
                <p className="mt-1 font-mono text-sm bg-gray-100 p-1.5 rounded-md inline-block">/queryweaver show customer growth this quarter</p>
            </ChatMessage>,
            <ChatMessage avatar={<BotAvatar />} name="QueryWeaver" time="2:15 PM">
                <AdaptiveCard view={view}>
                   <div className="p-3">
                    <p>Sure! Here's the customer growth for this quarter from the <span className="font-semibold">CRMDemo</span> database (updated 2 hours ago).</p>
                    <BotResultChart data={q3Data} title="New Customers Q3" />
                    <ActionButtons />
                   </div>
                </AdaptiveCard>
            </ChatMessage>,
            <ChatMessage avatar={<UserAvatar initials="AW" color="bg-pink-600" />} name="Anna White" time="2:16 PM">
                <p>Wow, that was fast. The dip in August is interesting. Can you compare this to last quarter?</p>
            </ChatMessage>,
            <ChatMessage avatar={<BotAvatar />} name="QueryWeaver" time="2:16 PM">
                 <AdaptiveCard view={view}>
                   <div className="p-3">
                     <p>Of course. Here is a comparison of customer growth for Q3 vs Q2.</p>
                     <BotResultChart data={comparisonData} title="New Customers: Q2 vs Q3" />
                     <p className="text-xs text-gray-500 mt-2 italic">Note: Results contain customer data and are only visible to authorized channel members.</p>
                   </div>
                </AdaptiveCard>
            </ChatMessage>,
            <ChatMessage avatar={<UserAvatar initials="BC" color="bg-green-600" />} name="Ben Carter" time="2:18 PM">
                 <p className="font-mono text-sm bg-gray-100 p-1.5 rounded-md inline-block">/queryweaver sales stuff</p>
            </ChatMessage>,
             <ChatMessage avatar={<BotAvatar />} name="QueryWeaver" time="2:18 PM">
                 <p>I didn't quite understand 'sales stuff'. Try being more specific, like: <br/><code className="text-xs bg-gray-100 p-1 rounded-sm">/queryweaver sales revenue this month</code></p>
            </ChatMessage>
        ];
        
        return (
            <div className="bg-white p-3 space-y-4 text-sm">
                {commonMessages.map((msg, i) => <div key={i}>{msg}</div>)}
            </div>
        );
    };


    return (
        <div className="bg-white border border-gray-300 rounded-lg">
            <div className="p-4 border-b border-gray-300">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Chat Integration Preview</h3>
                <div className="flex bg-gray-200 rounded-lg p-1">
                    <button onClick={() => setView('slack')} className={`w-1/2 flex items-center justify-center gap-2 py-1.5 rounded-md text-sm font-semibold transition-colors ${view === 'slack' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}>
                        <SlackIcon className="h-5 w-5" />
                        Slack
                    </button>
                    <button onClick={() => setView('teams')} className={`w-1/2 flex items-center justify-center gap-2 py-1.5 rounded-md text-sm font-semibold transition-colors ${view === 'teams' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}>
                       <TeamsIcon className="h-5 w-5" />
                        Teams
                    </button>
                </div>
            </div>
            
            <div className="max-h-96 overflow-y-auto">
                <div className="p-2 bg-white">
                    <div className="text-center text-xs py-2 mb-2 text-gray-500">
                        <span className="font-bold"># q3-performance-review</span> channel
                    </div>
                     {renderContent()}
                </div>
            </div>
             <div className="p-3 border-t border-gray-300 bg-gray-50 rounded-b-lg">
                <div className="w-full bg-white border border-gray-300 rounded-lg p-2 text-sm text-gray-500">
                    Message #q3-performance-review
                </div>
            </div>
        </div>
    );
};

export default IntegrationPreview;