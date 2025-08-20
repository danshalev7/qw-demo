import React from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Dashboard, WidgetType, KPIWidgetData, ChartWidgetData, TableWidgetData } from '../types';
import { RefreshCwIcon, AlertTriangleIcon } from '../constants';

const KPIDisplay: React.FC<{ data: KPIWidgetData }> = ({ data }) => {
    const isUp = data.changeDirection === 'up';
    // For monetary values, up is good (green), for costs, up is bad (red)
    let changeColor = isUp ? 'text-success-green' : 'text-error-red';
    if (data.title.toLowerCase().includes('cost') || data.title.toLowerCase().includes('churn')) {
        changeColor = isUp ? 'text-error-red' : 'text-success-green';
    }

    return (
        <div className="p-4 h-full flex flex-col justify-between">
            <div>
                <h3 className="text-sm font-medium text-gray-500 truncate">{data.title}</h3>
                <p className="text-3xl font-bold text-gray-900 mt-1">{data.value}</p>
            </div>
            <div className="flex items-center text-sm">
                <span className={`font-semibold ${changeColor}`}>{data.change}</span>
                <span className="text-gray-500 ml-1">{data.description}</span>
            </div>
        </div>
    );
};

const ChartDisplay: React.FC<{ data: ChartWidgetData, type: WidgetType.LineChart | WidgetType.BarChart }> = ({ data, type }) => {
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white/80 border border-gray-300 p-2 rounded-md shadow-lg text-sm backdrop-blur-sm">
                    <p className="label text-gray-900 font-bold">{`${label}`}</p>
                    <p className="intro" style={{ color: payload[0].color }}>{`${payload[0].name} : ${payload[0].value.toLocaleString()}`}</p>
                </div>
            );
        }
        return null;
    };
    
    // Combine actual and forecast data for LineChart
    const combinedData = data.forecast ? [...data.data, ...data.forecast] : data.data;

    return (
        <div className="p-4 h-full">
            <ResponsiveContainer width="100%" height="100%">
                {type === WidgetType.LineChart ? (
                    <LineChart data={combinedData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#D1D5DB" />
                        <XAxis dataKey={data.nameKey} stroke="#6B7280" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#6B7280" tick={{ fontSize: 10 }} tickFormatter={(value) => typeof value === 'number' ? (value / 1000) + 'k' : value} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{fontSize: "12px"}}/>
                        <Line type="monotone" dataKey={data.dataKeys[0]} stroke="#2563EB" strokeWidth={2} activeDot={{ r: 6 }} data={data.data} />
                        {data.forecast && <Line type="monotone" dataKey={data.dataKeys[0]} stroke="#2563EB" strokeWidth={2} strokeDasharray="5 5" />}
                    </LineChart>
                ) : (
                    <BarChart data={data.data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#D1D5DB" />
                        <XAxis dataKey={data.nameKey} stroke="#6B7280" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#6B7280" tick={{ fontSize: 10 }} tickFormatter={(value) => typeof value === 'number' ? (value / 1000) + 'k' : value} />
                        <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(37, 99, 235, 0.1)'}} />
                        <Bar dataKey={data.dataKeys[0]} fill="#2563EB" />
                    </BarChart>
                )}
            </ResponsiveContainer>
        </div>
    );
};


const TableDisplay: React.FC<{ data: TableWidgetData }> = ({ data }) => (
    <div className="p-4 overflow-x-auto h-full">
        <table className="w-full text-sm text-left">
            <thead className="bg-gray-100">
                <tr>
                    {data.headers.map(header => <th key={header} className="p-2 font-medium text-gray-700">{header}</th>)}
                </tr>
            </thead>
            <tbody>
                {data.rows.map((row, i) => (
                    <tr key={i} className="border-b border-gray-200 last:border-b-0">
                        {row.map((cell, j) => <td key={j} className="p-2 whitespace-nowrap text-gray-700">{String(cell)}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const DashboardWidget: React.FC<{ widget: Dashboard['widgets'][0] }> = ({ widget }) => {
    const renderContent = () => {
        switch (widget.type) {
            case WidgetType.KPI:
                return <KPIDisplay data={widget.data as KPIWidgetData} />;
            case WidgetType.LineChart:
            case WidgetType.BarChart:
                return <ChartDisplay data={widget.data as ChartWidgetData} type={widget.type} />;
            case WidgetType.Table:
                return <TableDisplay data={widget.data as TableWidgetData} />;
            default:
                return null;
        }
    };
    
    return (
        <div className="bg-white border border-gray-300 rounded-lg shadow-sm flex flex-col" style={{ gridColumn: `span ${widget.gridPosition.w}`, gridRow: `span ${widget.gridPosition.h}` }}>
            <div className="p-3 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-semibold text-gray-900 text-base">{widget.title}</h3>
                {widget.alert && (
                    <div className="relative group">
                        <AlertTriangleIcon className="h-5 w-5 text-warning-orange" />
                         <div className="absolute bottom-full right-0 mb-2 w-max max-w-xs bg-gray-900 text-white text-xs rounded py-1.5 px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                            {widget.alert}
                        </div>
                    </div>
                )}
            </div>
            <div className="flex-grow h-full min-h-0">
                {renderContent()}
            </div>
            <div className="p-2 border-t border-gray-200 text-right text-xs text-gray-500 bg-gray-50 rounded-b-lg">
                Last updated: {widget.lastUpdated}
            </div>
        </div>
    );
};


const GeneratedDashboard: React.FC<{ dashboard: Dashboard; onExit: () => void }> = ({ dashboard, onExit }) => {
    return (
        <div className="p-4 bg-gray-100 rounded-lg animate-fade-in-up h-full flex flex-col">
            <div className="flex-shrink-0 mb-4">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">{dashboard.name}</h2>
                        <p className="text-sm text-gray-500">This dashboard was automatically generated based on your recent queries.</p>
                    </div>
                    <div className="flex items-center gap-3">
                         <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-100 transition-colors">
                            <RefreshCwIcon className="h-4 w-4" />
                            Refresh
                        </button>
                        <button onClick={onExit} className="text-sm font-semibold text-gray-700 hover:bg-gray-200 px-4 py-2 rounded-md transition-colors">
                            Exit Dashboard
                        </button>
                    </div>
                </div>
            </div>
            <div className="flex-grow overflow-y-auto pr-2">
                <div className="grid grid-cols-4 grid-rows-5 gap-4" style={{ height: '1200px' }}>
                    {dashboard.widgets.map(widget => (
                        <DashboardWidget key={widget.id} widget={widget} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GeneratedDashboard;
