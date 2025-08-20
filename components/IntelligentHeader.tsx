import React, { useState, useEffect, useRef } from 'react';
import { User, DatabaseHealth, SystemPerformance, AnalysisContext, HealthStatus, PerformanceStatus } from '../types';
import { GoogleIcon, GitHubIcon, CheckCircleIcon, AlertTriangleIcon, XCircleIcon, ClockIcon, DownloadIcon, Share2Icon, CalendarIcon, SaveIcon, MoreVerticalIcon, ChevronRightIcon, ChevronDownIcon } from '../constants';

// --- Sub-components ---

const Tooltip: React.FC<{ content: React.ReactNode; children: React.ReactNode, position?: 'bottom' | 'top' }> = ({ content, children, position = 'bottom' }) => (
    <div className="relative group">
        {children}
        <div className={`absolute left-1/2 -translate-x-1/2 ${position === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'} w-max max-w-xs bg-gray-900 text-white text-xs rounded py-1.5 px-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-50`}>
            {content}
        </div>
    </div>
);

const MultiDatabaseHealthMonitor: React.FC<{ databases: DatabaseHealth[] }> = ({ databases }) => {
    const getStatusIndicator = (status: HealthStatus) => {
        switch (status) {
            case HealthStatus.Healthy: return <div className="w-3 h-3 bg-success-green rounded-full" />;
            case HealthStatus.Degraded: return <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse" />;
            case HealthStatus.Offline: return <div className="w-3 h-3 bg-error-red rounded-full" />;
        }
    };

    const renderTooltipContent = (db: DatabaseHealth) => (
        <div className="text-left space-y-1 p-1">
            <p className="font-bold text-white">{db.name}: {db.healthStatus}</p>
            <p><span className="font-semibold text-gray-400">Latency:</span> {db.latency}ms</p>
            <p><span className="font-semibold text-gray-400">Last Sync:</span> {db.lastSync}</p>
            <p><span className="font-semibold text-gray-400">Status:</span> {db.statusMessage}</p>
        </div>
    );

    return (
        <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">DB Status:</span>
            {databases.map(db => (
                <Tooltip key={db.id} content={renderTooltipContent(db)}>
                    <button className="flex items-center justify-center h-6 w-6 rounded-full bg-gray-100 hover:bg-gray-200" aria-label={`Database status for ${db.name}`}>
                         {getStatusIndicator(db.healthStatus)}
                    </button>
                </Tooltip>
            ))}
        </div>
    );
};

const QueryContextBreadcrumbs: React.FC<{ context: AnalysisContext }> = ({ context }) => {
    // Truncate logic
    const MAX_BREADCRUMBS = 3;
    const breadcrumbs = context.breadcrumbs;
    const needsTruncation = breadcrumbs.length > MAX_BREADCRUMBS;
    const visibleBreadcrumbs = needsTruncation
        ? [breadcrumbs[0], '...', breadcrumbs[breadcrumbs.length - 1]]
        : breadcrumbs;
    
    const fullPath = breadcrumbs.map(b => b.label).join(' > ');

    return (
        <Tooltip content={needsTruncation ? `Full path: ${fullPath}`: ''} position="bottom">
            <nav className="flex items-center text-sm font-medium text-gray-600" aria-label="Breadcrumb">
                {visibleBreadcrumbs.map((crumb, index) => (
                    <React.Fragment key={index}>
                        {index > 0 && <ChevronRightIcon className="h-4 w-4 text-gray-400" />}
                        {typeof crumb === 'string' ? (
                            <span className="px-2">...</span>
                        ) : (
                            <button className={`px-2 py-1 rounded-md ${crumb.isClickable ? 'hover:bg-gray-200' : ''}`}>
                                {crumb.label}
                            </button>
                        )}
                    </React.Fragment>
                ))}
            </nav>
        </Tooltip>
    );
};


const PerformanceIntelligencePanel: React.FC<{ performance: SystemPerformance }> = ({ performance }) => {
    const getStatusIndicator = () => {
        switch (performance.status) {
            case PerformanceStatus.Optimal: return { color: 'bg-success-green', text: 'Optimal' };
            case PerformanceStatus.Busy: return { color: 'bg-yellow-500', text: 'Busy' };
            case PerformanceStatus.Overloaded: return { color: 'bg-error-red', text: 'Overloaded' };
        }
    };

    const { color, text } = getStatusIndicator();

    const renderTooltipContent = () => (
        <div className="text-left space-y-1 p-1">
             <p><span className="font-semibold text-gray-400">Avg. Response:</span> {performance.avgQueryTime}s</p>
             <p><span className="font-semibold text-gray-400">Queue Length:</span> {performance.queueLength}</p>
             <p><span className="font-semibold text-gray-400">Utilization:</span> {performance.resourceUtilization}%</p>
        </div>
    );
    
    return (
        <Tooltip content={renderTooltipContent()}>
            <div className="flex items-center gap-2 text-sm">
                <div className={`w-3 h-3 rounded-full ${color}`}></div>
                <span className="font-medium text-gray-600">System: {text}</span>
            </div>
        </Tooltip>
    );
};

const QuickActionToolbar: React.FC = () => {
    const actions = [
        { name: 'Save', icon: SaveIcon, disabled: false },
        { name: 'Export', icon: DownloadIcon, disabled: false },
        { name: 'Share', icon: Share2Icon, disabled: false },
        { name: 'Schedule', icon: CalendarIcon, disabled: true },
    ];
    return (
        <div className="flex items-center gap-1 bg-gray-100 border border-gray-300 rounded-lg p-1">
            {actions.map(action => (
                <button 
                    key={action.name}
                    aria-label={action.name}
                    disabled={action.disabled}
                    className="p-1.5 rounded-md text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <action.icon className="h-5 w-5" />
                </button>
            ))}
        </div>
    );
};

const UserMenu: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const ProviderIcon = user.provider === 'google' ? GoogleIcon : GitHubIcon;

    return (
        <div className="relative" ref={dropdownRef}>
            <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="group flex items-center gap-3 hover:bg-gray-100 p-1.5 rounded-md transition-colors">
                <img src={user.avatar} alt={user.name} className="h-8 w-8 rounded-full bg-gray-200 border-2 border-transparent group-hover:border-primary-blue transition-colors" />
            </button>
            {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-300 rounded-md shadow-lg py-1 z-50 animate-fade-in-down">
                    <div className="px-3 py-2 border-b border-gray-300">
                        <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                            <ProviderIcon className="h-3.5 w-3.5" />
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                    </div>
                    <a href="#" className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 opacity-50 cursor-not-allowed">Profile</a>
                    <button onClick={onLogout} className="w-full text-left px-3 py-2 text-sm text-error-red hover:bg-error-red/10">
                        Sign Out
                    </button>
                </div>
            )}
        </div>
    );
};


// --- Main Header ---

interface IntelligentHeaderProps {
    user: User | null;
    onLogout?: () => void;
    databaseHealth?: DatabaseHealth[];
    systemPerformance?: SystemPerformance;
    analysisContext?: AnalysisContext;
}

const IntelligentHeader: React.FC<IntelligentHeaderProps> = ({ user, onLogout, databaseHealth, systemPerformance, analysisContext }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    
    const staleDb = databaseHealth?.find(db => db.dataFreshnessWarning);
    const degradedDb = databaseHealth?.find(db => db.healthStatus === HealthStatus.Degraded);
    const offlineDb = databaseHealth?.find(db => db.healthStatus === HealthStatus.Offline);

    const warnings = [
        offlineDb?.statusMessage,
        degradedDb?.statusMessage,
        staleDb?.dataFreshnessWarning,
        systemPerformance?.peakTimeWarning,
        systemPerformance?.preExecutionWarning,
    ].filter(Boolean);

    const getWarningColor = () => {
        if (offlineDb || systemPerformance?.status === PerformanceStatus.Overloaded) return 'bg-error-red/10 text-error-red border-error-red/50';
        if (degradedDb || staleDb || systemPerformance?.status === PerformanceStatus.Busy) return 'bg-warning-orange/10 text-warning-orange border-warning-orange/50';
        return 'bg-info-purple/10 text-info-purple border-info-purple/50';
    };

    return (
        <>
        <header className="bg-white border-b border-gray-300 p-3 shadow-sm flex-shrink-0">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                    <h1 className="text-xl font-bold text-primary-blue flex-shrink-0">QueryWeaver</h1>
                    {user && analysisContext && (
                        <div className="hidden md:block border-l border-gray-300 pl-4">
                            <QueryContextBreadcrumbs context={analysisContext} />
                        </div>
                    )}
                </div>

                {user && (
                    <div className="hidden lg:flex items-center gap-6">
                        {databaseHealth && <MultiDatabaseHealthMonitor databases={databaseHealth} />}
                        {systemPerformance && <PerformanceIntelligencePanel performance={systemPerformance} />}
                        <QuickActionToolbar />
                    </div>
                )}

                <div className="flex items-center gap-2 ml-4">
                    {user && onLogout && <UserMenu user={user} onLogout={onLogout} />}
                    {user && (
                         <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="lg:hidden p-1.5 rounded-md hover:bg-gray-100">
                            <MoreVerticalIcon className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </div>

            {user && isMobileMenuOpen && (
                <div className="lg:hidden mt-4 pt-4 border-t border-gray-200 animate-fade-in-down space-y-4">
                     <div className="md:hidden">
                        {analysisContext && <QueryContextBreadcrumbs context={analysisContext} />}
                    </div>
                    <div className="flex justify-between items-center">
                        {databaseHealth && <MultiDatabaseHealthMonitor databases={databaseHealth} />}
                        {systemPerformance && <PerformanceIntelligencePanel performance={systemPerformance} />}
                    </div>
                    <div className="flex justify-center">
                         <QuickActionToolbar />
                    </div>
                </div>
            )}
        </header>

        {user && warnings.length > 0 && (
            <div className={`p-2 text-sm text-center font-medium border-b border-t ${getWarningColor()} animate-fade-in-down`}>
                <AlertTriangleIcon className="h-4 w-4 inline-block mr-2" />
                {warnings[0]}
            </div>
        )}
        </>
    );
};

export default IntelligentHeader;