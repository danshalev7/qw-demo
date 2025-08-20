import React, { useState, useEffect, useCallback } from 'react';
import { BotIcon, SpinnerIcon, DatabaseIcon, LightbulbIcon, CheckCircleIcon, GraphIcon } from '../constants';
import { User } from '../types';
import TechnicalSuperiority from './TechnicalSuperiority';

const highlightSql = (sql: string) => {
    const keywords = ['SELECT', 'FROM', 'JOIN', 'ON', 'WHERE', 'GROUP BY', 'ORDER BY', 'LIMIT', 'AS', 'COUNT', 'SUM', 'AND', 'DESC', 'DATE'];
    const regex = new RegExp(`\\b(${keywords.join('|')})\\b`, 'gi');
    return sql
        .replace(regex, `<span class="text-info-purple">$1</span>`)
        .replace(/('[^']+')/g, `<span class="text-success-green">$1</span>`)
        .replace(/(\b\d+\b)/g, `<span class="text-warning-orange">$1</span>`);
};

// --- New Interactive Demo Component ---
const InteractiveDemo: React.FC = () => {
    const demoQueries = [
      {
        nl: "Which customers from Germany who bought 'Chai' also have an open support ticket in Salesforce?",
        sql: "SELECT c.companyName\nFROM customers c\nJOIN orders o ON c.customerID = o.customerID\nJOIN order_details od ON o.orderID = od.orderID\nJOIN products p ON od.productID = p.productID\nJOIN salesforce_tickets st ON c.customerID = st.customerID\nWHERE c.country = 'Germany'\n  AND p.productName = 'Chai'\n  AND st.status = 'Open';"
      },
      {
        nl: "What is the quarterly revenue trend for the 'Beverages' category over the last two years?",
        sql: "SELECT\n  strftime('%Y-Q%q', o.orderDate) AS quarter,\n  SUM(od.unitPrice * od.quantity) AS total_revenue\nFROM orders o\nJOIN order_details od ON o.orderID = od.orderID\nJOIN products p ON od.productID = p.productID\nJOIN categories cat ON p.categoryID = cat.categoryID\nWHERE cat.categoryName = 'Beverages'\n  AND o.orderDate >= date('now', '-2 years')\nGROUP BY quarter\nORDER BY quarter;"
      },
       {
        nl: "Show me the top 5 customers by order count in London.",
        sql: "SELECT c.companyName, COUNT(o.orderID) AS order_count\nFROM customers c\nJOIN orders o ON c.customerID = o.customerID\nWHERE c.city = 'London'\nGROUP BY c.companyName\nORDER BY order_count DESC\nLIMIT 5;"
      }
    ];

    const [currentIndex, setCurrentIndex] = useState(0);
    const [typedSql, setTypedSql] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const currentQuery = demoQueries[currentIndex];

    const startGeneration = useCallback(() => {
        setIsGenerating(true);
        setIsComplete(false);
        setTypedSql("");

        let i = 0;
        const targetSql = currentQuery.sql;
        const typingInterval = 10;
        
        const interval = setInterval(() => {
            setTypedSql(targetSql.substring(0, i));
            i++;
            if (i > targetSql.length) {
                clearInterval(interval);
                setIsGenerating(false);
                setIsComplete(true);
            }
        }, typingInterval);

        return () => clearInterval(interval);

    }, [currentQuery]);
    
    useEffect(() => {
        startGeneration();
    }, [currentIndex]);

    const handleTryAnother = () => {
        setCurrentIndex(prev => (prev + 1) % demoQueries.length);
    };
    
    return (
        <div className="bg-white border border-gray-300 rounded-lg p-4 md:p-6 shadow-xl w-full max-w-2xl">
            <div className="mb-4">
                <label className="text-sm font-medium text-gray-500">Your Business Question:</label>
                <p className="mt-1 font-mono text-gray-900 bg-gray-100 p-3 rounded-md text-sm h-24 overflow-y-auto">{currentQuery.nl}</p>
            </div>
            <div>
                <div className="flex justify-between items-center mb-1 h-5">
                    <label className="text-sm font-medium text-gray-500">Generated SQL:</label>
                    {isComplete && (
                        <div className="flex items-center gap-1 text-success-green animate-fade-in">
                            <CheckCircleIcon className="h-4 w-4" />
                            <span className="text-xs font-medium">Success</span>
                        </div>
                    )}
                </div>
                <pre className="bg-gray-50 p-3 rounded-md text-sm text-gray-700 overflow-x-auto min-h-[220px] font-mono">
                    <code dangerouslySetInnerHTML={{ __html: highlightSql(typedSql) }} />
                    {isGenerating && <span className="animate-pulse">|</span>}
                </pre>
            </div>
            <button
                onClick={handleTryAnother}
                disabled={isGenerating}
                className="mt-4 w-full text-center py-2 text-sm font-semibold text-primary-blue rounded-md bg-primary-light hover:bg-primary-blue/20 transition-colors disabled:opacity-50 disabled:cursor-wait"
            >
                Try another question
            </button>
        </div>
    );
};

// --- New Social Proof Section ---
const SocialProof: React.FC = () => {
    const logos = ["Company A", "Venture Inc", "Innovate Corp", "Data Dynamics", "Solutions Co", "Global Tech"];
    return (
        <section className="relative z-10 w-full py-16 sm:py-24">
            <h2 className="text-center text-sm font-semibold text-gray-500 tracking-wider uppercase">
                Trusted by leading enterprise teams
            </h2>
            <div className="relative mt-8 w-full overflow-hidden">
                <div className="flex animate-scroll">
                    {[...logos, ...logos].map((logo, index) => (
                         <div key={index} className="flex-shrink-0 flex items-center justify-center w-48 text-gray-500 text-lg font-medium">
                            {logo}
                         </div>
                    ))}
                </div>
                 <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-gray-50 to-transparent"></div>
                 <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-gray-50 to-transparent"></div>
            </div>

            <div className="mt-16 max-w-3xl mx-auto text-center px-4">
                <blockquote className="text-xl text-gray-700 italic">
                    "QueryWeaver has been a game-changer. Our business analysts can now get the data they need in seconds, without ever writing a line of SQL. It's like having a data expert on call 24/7."
                </blockquote>
                <cite className="mt-4 text-gray-500 not-italic block">- Head of Business Intelligence, Fortune 500 Retailer</cite>
            </div>
        </section>
    );
};

const FeatureCard: React.FC<{title: string, description: string, icon: React.ReactNode, isHighlighted?: boolean}> = ({title, description, icon, isHighlighted}) => (
    <div className={`group bg-white p-6 rounded-lg text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${isHighlighted ? 'border-2 border-primary-blue/50' : 'border-2 border-transparent'}`}>
        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary-light mx-auto mb-4 transition-colors group-hover:bg-primary-blue/20">
            {icon}
        </div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-700 mt-2">{description}</p>
    </div>
);

interface LandingPageProps {
    onLogin: (user: User) => void;
}

// --- Main Landing Page Component ---
const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
    const [isLoading, setIsLoading] = useState(false);

    const createAvatar = (name: string) => {
        const initial = name.charAt(0).toUpperCase();
        const color = '#2563EB'; // Primary Blue
        return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="${color}" width="100" height="100"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-size="50" fill="white" font-family="sans-serif">${initial}</text></svg>`;
    };
    
    const handleDemoLogin = () => {
        setIsLoading(true);
        setTimeout(() => {
            const user: User = {
                name: "Demo User",
                email: "demo.user@company.com",
                provider: 'google',
                avatar: createAvatar("Demo User"),
            };
            onLogin(user);
            setIsLoading(false);
        }, 1500);
    };

    return (
        <div className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-gray-50 text-gray-900 p-4">
            <main className="relative z-10 w-full max-w-7xl mx-auto">
                <section className="grid lg:grid-cols-2 gap-12 items-center py-16 sm:py-24">
                    <div className="text-center lg:text-left">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-tight">
                            Transform Plain English into Powerful SQL.
                        </h1>
                        <p className="mt-6 max-w-xl mx-auto lg:mx-0 text-lg text-gray-700">
                             The intelligent AI solution that connects your business questions to data across multiple databases.
                        </p>
                        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                            <button
                                onClick={handleDemoLogin}
                                disabled={isLoading}
                                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-full text-white font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg bg-primary-blue hover:bg-primary-dark disabled:bg-gray-500 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <>
                                        <SpinnerIcon className="animate-spin h-5 w-5" />
                                        <span>Loading Demo...</span>
                                    </>
                                ) : (
                                    <span>Try the Demo</span>
                                )}
                            </button>
                             <a href="#" className="w-full sm:w-auto px-8 py-3 rounded-full text-gray-700 font-semibold transition-colors hover:bg-gray-200">
                                Sign Up for Free
                            </a>
                        </div>
                    </div>
                    
                    <div className="flex justify-center items-center">
                        <InteractiveDemo />
                    </div>
                </section>
                
                <section className="relative z-10 w-full py-16 sm:py-24">
                     <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                        <FeatureCard
                            title="Knowledge Graph Power"
                            description="Goes beyond simple column matching to understand complex business logic and relationships in your data."
                            icon={<GraphIcon className="h-6 w-6 text-primary-blue transition-transform group-hover:rotate-6" />}
                        />
                        <FeatureCard
                            title="Multi-Database Joins"
                            description="Ask a single question and get answers from disparate sources like PostgreSQL and Salesforce in one go."
                            icon={<DatabaseIcon className="h-6 w-6 text-primary-blue transition-transform group-hover:scale-110" />}
                        />
                         <FeatureCard
                            title="Proactive Guidance"
                            description="Get intelligent suggestions to clarify ambiguity and optimize your queries before you even run them."
                            icon={<LightbulbIcon className="h-6 w-6 text-primary-blue transition-transform group-hover:animate-pulse" />}
                            isHighlighted
                        />
                    </div>
                </section>

                <TechnicalSuperiority />

                <SocialProof />

            </main>
        </div>
    );
};

export default LandingPage;
