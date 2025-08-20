import React, { useState, useCallback, useEffect, useRef } from 'react';
import LandingPage from './components/LandingPage';
import DemoPage from './components/DemoPage';
import OnboardingTour from './components/OnboardingTour';
import IntelligentHeader from './components/IntelligentHeader';
import { AppState, User, DatabaseHealth, SystemPerformance, AnalysisContext, HealthStatus, PerformanceStatus, DatabaseConnectionStatus } from './types';
import { ONBOARDING_TOUR_STEPS } from './constants';
import ConnectionFlow from './components/ConnectionFlow';


const App: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const [appState, setAppState] = useState<AppState>(AppState.Authentication);
    const [isTourActive, setIsTourActive] = useState(false);
    const [tourStep, setTourStep] = useState(0);

    // --- State for Intelligent Header ---
    const [databaseHealth, setDatabaseHealth] = useState<DatabaseHealth[]>([
        { id: 'db1', name: 'PostgreSQL CRM', type: 'Postgres', status: DatabaseConnectionStatus.Connected, healthStatus: HealthStatus.Healthy, latency: 45, lastSync: '2 minutes ago', statusMessage: 'Healthy' },
        { id: 'db2', name: 'Salesforce', type: 'Salesforce', status: DatabaseConnectionStatus.Connected, healthStatus: HealthStatus.Healthy, latency: 120, lastSync: '30 seconds ago', statusMessage: 'Healthy' },
        { id: 'db3', name: 'Marketing DW', type: 'Snowflake', status: DatabaseConnectionStatus.Warning, healthStatus: HealthStatus.Degraded, latency: 850, lastSync: '15 minutes ago', statusMessage: 'CRM connection experiencing delays - queries may take longer' },
        { id: 'db4', name: 'Legacy ERP', type: 'Oracle', status: DatabaseConnectionStatus.Disconnected, healthStatus: HealthStatus.Offline, latency: 0, lastSync: '48 minutes ago', statusMessage: 'ERP database offline - some queries unavailable until reconnection', dataFreshnessWarning: "Customer data last updated 4 hours ago" },
    ]);
    const [systemPerformance, setSystemPerformance] = useState<SystemPerformance>({
        status: PerformanceStatus.Optimal, avgQueryTime: 0.8, queueLength: 2, resourceUtilization: 35
    });
    const [analysisContext, setAnalysisContext] = useState<AnalysisContext>({
        id: 'thread1', name: 'Customer Analysis',
        breadcrumbs: [
            { label: 'Customer Analysis', isClickable: true },
            { label: 'Enterprise Segment', isClickable: true },
            { label: 'Q4 2024', isClickable: true },
        ],
        activeDatabases: ['db1', 'db2'],
    });

    // Mock dynamic updates for the header
    useEffect(() => {
        if (appState !== AppState.Demo) return;

        const interval = setInterval(() => {
            // Cycle system performance
            setSystemPerformance(prev => {
                if (prev.status === PerformanceStatus.Optimal) return {...prev, status: PerformanceStatus.Busy, avgQueryTime: 2.5, queueLength: 8, resourceUtilization: 75, preExecutionWarning: "Large dataset query - estimated 45-60 seconds" };
                if (prev.status === PerformanceStatus.Busy) return {...prev, status: PerformanceStatus.Overloaded, avgQueryTime: 10, queueLength: 25, resourceUtilization: 95, preExecutionWarning: undefined, peakTimeWarning: "System overloaded - try simpler queries." };
                return { status: PerformanceStatus.Optimal, avgQueryTime: 0.8, queueLength: 2, resourceUtilization: 35, preExecutionWarning: undefined, peakTimeWarning: undefined };
            });
             // Cycle one DB health status for demo
            setDatabaseHealth(prev => {
                const crmDb = prev.find(db => db.id === 'db1')!;
                const newStatus = crmDb.healthStatus === HealthStatus.Healthy ? HealthStatus.Degraded : HealthStatus.Healthy;
                return prev.map(db => db.id === 'db1' ? {
                    ...db,
                    healthStatus: newStatus,
                    statusMessage: newStatus === HealthStatus.Degraded ? 'Experiencing high latency' : 'Healthy',
                    latency: newStatus === HealthStatus.Degraded ? 600 : 45
                } : db);
            });
        }, 10000); // Update every 10 seconds

        return () => clearInterval(interval);
    }, [appState]);

    useEffect(() => {
        try {
            const savedUser = localStorage.getItem('queryweaver_user');
            if (savedUser) {
                setUser(JSON.parse(savedUser));
                setAppState(AppState.ConnectionSetup);
            }
        } catch (error) {
            console.error("Failed to parse user from localStorage", error);
            localStorage.removeItem('queryweaver_user');
        }
    }, []);

    const handleLogin = useCallback((loggedInUser: User) => {
        setUser(loggedInUser);
        localStorage.setItem('queryweaver_user', JSON.stringify(loggedInUser));
        setAppState(AppState.ConnectionSetup);
    }, []);

    const handleLogout = useCallback(() => {
        setUser(null);
        localStorage.removeItem('queryweaver_user');
        setAppState(AppState.Authentication);
    }, []);

    const completeConnectionFlow = useCallback(() => {
        setAppState(AppState.Demo);
        const hasSeenTour = localStorage.getItem('queryweaver_tour_completed');
        if (!hasSeenTour) {
            setIsTourActive(true);
            setTourStep(0);
        }
    }, []);

    const handleTourNext = useCallback(() => {
        if (tourStep < ONBOARDING_TOUR_STEPS.length - 1) {
            setTourStep(prev => prev + 1);
        } else {
            setIsTourActive(false);
            localStorage.setItem('queryweaver_tour_completed', 'true');
        }
    }, [tourStep]);
    
    const handleTourSkip = useCallback(() => {
        setIsTourActive(false);
        localStorage.setItem('queryweaver_tour_completed', 'true');
    }, []);
    
    const renderPageContent = () => {
        switch (appState) {
            case AppState.Authentication:
                return <LandingPage onLogin={handleLogin} />;
            case AppState.ConnectionSetup:
                return <ConnectionFlow onComplete={completeConnectionFlow} />;
            case AppState.Demo:
                return (
                    <>
                        <DemoPage />
                        {isTourActive && (
                            <OnboardingTour
                                steps={ONBOARDING_TOUR_STEPS}
                                currentStep={tourStep}
                                onNext={handleTourNext}
                                onSkip={handleTourSkip}
                            />
                        )}
                    </>
                );
            default:
                return <LandingPage onLogin={handleLogin} />;
        }
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50 font-sans text-gray-900">
            <IntelligentHeader 
                user={user} 
                onLogout={user ? handleLogout : undefined} 
                databaseHealth={user ? databaseHealth : undefined}
                systemPerformance={user ? systemPerformance : undefined}
                analysisContext={user ? analysisContext : undefined}
            />
            <div className="flex-grow overflow-hidden">
                {renderPageContent()}
            </div>
        </div>
    );
};

export default App;