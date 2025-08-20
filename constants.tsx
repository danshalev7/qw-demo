import React from 'react';
import { Database, DatabaseConnectionStatus, TourStep, SmartSuggestion, DiscoveredRelationship, KnowledgeBaseEntry, KnowledgeEntryType, SimplifiedModeCategory, Dashboard, WidgetType, ScenarioResult } from './types';

export const SCHEMA_STATS = {
    tables: 212,
    columns: 3098,
    relationships: 451,
    businessTerms: 89,
    confidenceBreakdown: [
        { name: 'High', value: 85, color: '#059669' },
        { name: 'Medium', value: 12, color: '#D97706' },
        { name: 'Low', value: 3, color: '#DC2626' },
    ],
};

export const DATABASES: Database[] = [
    { id: 'db1', name: 'Northwind', type: 'Postgres', status: DatabaseConnectionStatus.Connected },
    { id: 'db2', name: 'Salesforce CRM', type: 'Salesforce', status: DatabaseConnectionStatus.Connected },
    { id: 'db3', name: 'Marketing Analytics', type: 'Snowflake', status: DatabaseConnectionStatus.Warning },
    { id: 'db4', name: 'Legacy ERP', type: 'Oracle', status: DatabaseConnectionStatus.Disconnected },
];

export const QUERY_EXAMPLES = [
    {
        level: 'Beginner',
        query: 'Show me the top 5 customers by order count in London.',
        description: 'A simple query to get you started.'
    },
    {
        level: 'Intermediate',
        query: 'What is the quarterly revenue trend for the "Beverages" category over the last two years?',
        description: 'Demonstrates understanding of business terms like "revenue trend".'
    },
    {
        level: 'Advanced',
        query: 'Which customers from Germany who bought "Chai" also have an open support ticket in Salesforce?',
        description: 'A complex, multi-database query joining operational and CRM data.'
    }
];

export const ONBOARDING_TOUR_STEPS: TourStep[] = [
    {
        target: '#query-input-area',
        title: '1. Ask Anything',
        content: 'Type your business question in plain English. Try one of the examples below!',
        placement: 'bottom',
    },
    {
        target: '#intelligence-panel',
        title: '2. Schema Intelligence',
        content: 'QueryWeaver understands your entire data landscape, no matter how complex.',
        placement: 'left',
    },
    {
        target: '#database-status',
        title: '3. Multi-Database Ready',
        content: 'We can join data across multiple sources, like your production DB and Salesforce.',
        placement: 'left',
    },
    {
        target: '#results-panel',
        title: '4. Get Answers',
        content: 'Your results, generated SQL, and a step-by-step explanation will appear here.',
        placement: 'top',
    },
    {
        target: '#query-history',
        title: '5. Track Your Queries',
        content: 'Review your past queries and their results here.',
        placement: 'left'
    }
];

export const SMART_SUGGESTIONS: SmartSuggestion[] = [
    {
        id: 'clv',
        triggers: ['customer lifetime value', 'clv'],
        suggestionText: "Analyze customer lifetime value",
        context: {
          sampleQuery: "Calculate total revenue per customer over time.",
          estimatedResults: "~2,500 customers",
          requiredTables: "customers, orders, order_details",
          outputFormat: "customer_name, total_revenue, order_count"
        }
    },
    {
        id: 'cac',
        triggers: ['customer acquisition cost', 'cac'],
        suggestionText: "Track customer acquisition cost",
        context: {
          sampleQuery: "What is the average cost to acquire a new customer by channel?",
          estimatedResults: "~5 channels",
          requiredTables: "marketing_spend, customers",
          outputFormat: "acquisition_channel, average_cost"
        }
    },
    {
        id: 'churn',
        triggers: ['customer churn', 'churn'],
        suggestionText: "Investigate customer churn analysis",
        context: {
          sampleQuery: "What is the monthly churn rate for the last 12 months?",
          estimatedResults: "12 data points",
          requiredTables: "subscriptions, customers",
          outputFormat: "month, churn_rate"
        }
    },
    {
        id: 'segment',
        triggers: ['customer segmentation', 'segment'],
        suggestionText: "Perform customer segmentation",
        context: {
          sampleQuery: "Segment customers based on purchase frequency and monetary value.",
          estimatedResults: "4 segments",
          requiredTables: "customers, orders",
          outputFormat: "segment_name, customer_count, avg_revenue"
        }
    },
    {
        id: 'rev_trend',
        triggers: ['revenue trends', 'rev'],
        suggestionText: "Explore revenue trends",
        context: {
          sampleQuery: "Show monthly revenue trends for the current fiscal year.",
          estimatedResults: "12 data points",
          requiredTables: "orders, order_details",
          outputFormat: "month, total_revenue"
        }
    },
    {
        id: 'rev_prod',
        triggers: ['revenue by product', 'rev'],
        suggestionText: "Analyze revenue by product",
        context: {
          sampleQuery: "What are the top 10 products by revenue?",
          estimatedResults: "10 products",
          requiredTables: "products, order_details",
          outputFormat: "product_name, total_revenue"
        }
    },
    {
        id: 'sales_vol',
        triggers: ['sales volume', 'sales'],
        suggestionText: "Review sales volume",
        context: {
          sampleQuery: "What is the daily sales volume for the last 30 days?",
          estimatedResults: "30 data points",
          requiredTables: "orders",
          outputFormat: "date, order_count"
        }
    },
    {
        id: 'sales_team',
        triggers: ['sales team performance', 'sales'],
        suggestionText: "Evaluate sales team performance",
        context: {
          sampleQuery: "Rank sales representatives by total sales amount this quarter.",
          estimatedResults: "~15 representatives",
          requiredTables: "employees, orders",
          outputFormat: "sales_rep_name, total_sales"
        }
    }
];

export const DISCOVERED_METRICS = [
    {
        id: 'aov',
        name: 'Average Order Value (AOV)',
        description: 'Measures the average total of every order placed with a business over a defined period of time.',
        formula: 'Total Revenue / Number of Orders',
        requiredTables: ['orders', 'order_details'],
        sampleQuery: 'What is the average order value?'
    },
    {
        id: 'clv',
        name: 'Customer Lifetime Value (CLV)',
        description: 'A prediction of the net profit attributed to the entire future relationship with a customer.',
        formula: '(Avg Order Value x Purchase Frequency) x Customer Lifespan',
        requiredTables: ['customers', 'orders', 'order_details'],
        sampleQuery: 'Calculate the Customer Lifetime Value for top customers.'
    },
    {
        id: 'churn',
        name: 'Customer Churn Rate',
        description: 'The rate at which customers stop doing business with a company over a given period of time.',
        formula: '(Lost Customers / Total Customers at Start) x 100',
        requiredTables: ['customers', 'orders'],
        sampleQuery: 'What is the monthly customer churn rate for the last year?'
    },
    {
        id: 'conversion',
        name: 'Lead Conversion Rate',
        description: 'The percentage of leads that result in a sale. This metric requires CRM data.',
        formula: '(New Customers / Total Leads) x 100',
        requiredTables: ['salesforce_tickets', 'customers'],
        sampleQuery: 'What is our lead to customer conversion rate by quarter?'
    },
];

export const DISCOVERED_RELATIONSHIPS: DiscoveredRelationship[] = [
    {
        id: 'rel1',
        title: 'Onboarding & Support Tickets',
        summary: 'Customers who complete onboarding generate 34% fewer support tickets and show 67% higher retention rates.',
        strength: 'Strong',
        strengthColor: 'text-success-green',
        confidence: 0.84,
        statisticalSignificance: 'p < 0.001',
        sampleSize: '5,420 customers',
        businessInterpretation: 'A comprehensive onboarding process directly reduces support load and improves customer loyalty, leading to significant long-term value.',
        suggestedActions: ['Invest in improving the onboarding funnel.', 'Proactively reach out to customers who stall during onboarding.'],
        suggestedQuery: 'Compare support ticket count for customers who completed onboarding vs those who did not.'
    },
    {
        id: 'rel2',
        title: 'Order Processing Speed & Satisfaction',
        summary: 'Orders processed within 2 hours of placement show 89% higher customer satisfaction scores in post-purchase surveys.',
        strength: 'Strong',
        strengthColor: 'text-success-green',
        confidence: 0.91,
        statisticalSignificance: 'p < 0.001',
        sampleSize: '12,109 orders',
        businessInterpretation: 'Operational efficiency in order fulfillment is a key driver of customer happiness and positive reviews. Speed is a competitive advantage.',
        suggestedActions: ['Optimize warehouse pick-and-pack workflows.', 'Set internal SLOs for order processing time.'],
    },
    {
        id: 'rel3',
        title: 'Marketing Channel & CLV',
        summary: 'Customer Lifetime Value (CLV) from organic search is 67% higher than from paid social media campaigns.',
        strength: 'Moderate',
        strengthColor: 'text-yellow-500',
        confidence: 0.62,
        statisticalSignificance: 'p < 0.05',
        sampleSize: '8,900 customers',
        businessInterpretation: 'While paid channels acquire customers quickly, organic search attracts a more valuable, higher-intent audience. This suggests a need to balance acquisition strategy.',
        suggestedActions: ['Increase investment in SEO and content marketing.', 'Analyze the product preferences of customers from organic channels.'],
        suggestedQuery: 'What is the average customer lifetime value by acquisition channel?'
    },
    {
        id: 'rel4',
        title: 'Product Cross-Purchase Pattern',
        summary: 'Customers purchasing "Product A" show a 78% likelihood of purchasing "Product C" within the next 60 days.',
        strength: 'Strong',
        strengthColor: 'text-success-green',
        confidence: 0.78,
        statisticalSignificance: 'p < 0.001',
        sampleSize: '1,245 transactions',
        businessInterpretation: 'A strong purchasing affinity exists between these two products, indicating a prime opportunity for targeted cross-selling and product bundling.',
        suggestedActions: ['Create a "Product A + Product C" bundle offer.', 'Trigger an email campaign for "Product C" 1-week after a "Product A" purchase.'],
    },
    {
        id: 'rel5',
        title: 'Lead Generation Day & CAC',
        summary: 'Customer Acquisition Cost (CAC) drops 23% for leads generated from Tuesday to Thursday compared to weekend leads.',
        strength: 'Moderate',
        strengthColor: 'text-yellow-500',
        confidence: 0.55,
        statisticalSignificance: 'p < 0.05',
        sampleSize: '3,500 leads',
        businessInterpretation: 'Business-focused leads are more active and cost-effective to convert during the standard work week. Weekend marketing spend may have lower ROI.',
        suggestedActions: ['Shift digital ad spend to focus on weekdays.', 'Test different ad creatives for weekend audiences.'],
        seasonalComponent: 'Effect is most pronounced in B2B segments.'
    },
    {
        id: 'rel6',
        title: 'Feature Engagement & Long-Term Use',
        summary: 'Customers who engage with "Feature X" within their first week show 156% higher long-term product engagement.',
        strength: 'Strong',
        strengthColor: 'text-success-green',
        confidence: 0.95,
        statisticalSignificance: 'p < 0.001',
        sampleSize: '4,800 new users',
        businessInterpretation: '"Feature X" is a critical \'aha moment\' for users. Driving adoption of this feature early is paramount for long-term retention and preventing churn.',
        suggestedActions: ['Highlight "Feature X" during user onboarding.', 'Create in-app guides and tutorials for "Feature X".'],
        caution: 'Correlation is strong, but causation requires further testing (e.g., A/B testing feature prominence).'
    }
];

// --- New Knowledge Base Data ---
export const KNOWLEDGE_BASE_ENTRIES: KnowledgeBaseEntry[] = [
    {
        id: 'kb1',
        type: KnowledgeEntryType.Metric,
        title: 'Customer Lifetime Value (CLV)',
        description: 'CLV = (AOV × Purchase Frequency) × Customer Lifespan',
        context: 'A prediction of the net profit attributed to the entire future relationship with a customer. Used to identify high-value customer segments.',
        dataSources: ['orders', 'customers', 'order_details'],
        lastUpdated: 'March 15, 2024',
        isVerified: true,
        verifiedBy: 'Sarah Johnson (VP Sales)',
        confidence: 'High',
        variations: [
            { name: 'Marketing CLV', description: 'Excludes sales team costs for acquisition.' },
            { name: 'Predictive CLV', description: 'Uses machine learning model to forecast future purchases.' }
        ]
    },
    {
        id: 'kb2',
        type: KnowledgeEntryType.DataDefinition,
        title: "'Enterprise Customers' Segment",
        description: "account_type = 'ENTERPRISE' AND annual_revenue > $100,000 AND employee_count > 50",
        context: 'Defines the criteria for our highest-tier customer segment. This is used for targeted marketing and premium support.',
        dataSources: ['Salesforce CRM'],
        lastUpdated: 'March 15, 2024',
        isVerified: true,
        verifiedBy: 'Sarah Johnson (VP Sales)',
        confidence: 'High',
        changeHistory: [
            { date: 'March 15, 2024', change: 'Revenue threshold increased from $50K to $100K.' },
            { date: 'Jan 10, 2024', change: 'Added employee_count > 50 criteria.' }
        ]
    },
    {
        id: 'kb3',
        type: KnowledgeEntryType.BusinessRule,
        title: "'High Risk Customers' Rule",
        description: '(support_tickets > 5 AND satisfaction < 3) OR (payment_delays > 2 AND contract_value > $50K)',
        context: 'This rule automatically flags customers who are at a high risk of churning. Flagged customers are added to a retention campaign.',
        dataSources: ['salesforce_tickets', 'customer_surveys', 'billing_system'],
        lastUpdated: 'Feb 28, 2024',
        isVerified: false,
        confidence: 'Preliminary',
        verifiedBy: 'Pending Review'
    },
    {
        id: 'kb4',
        type: KnowledgeEntryType.Metric,
        title: "'Q4 Performance' Calculation",
        description: "SUM(revenue) for orders where order_date is between Oct 1 and Dec 31, excluding dates Dec 24-26.",
        context: "Calculation for quarterly reporting that accounts for the company's fiscal calendar and holiday closure period.",
        dataSources: ['orders', 'company_calendar'],
        lastUpdated: 'Jan 05, 2024',
        isVerified: true,
        verifiedBy: 'Finance Dept.',
        confidence: 'High',
    }
];

// --- New Simplified Mode Data ---
export const SIMPLIFIED_MODE_WIZARD_CONFIG: SimplifiedModeCategory[] = [
    {
        id: 'sales',
        name: 'Customers & Sales',
        icon: ({ className }) => <TrendingUpIcon className={className} />,
        questions: [
            { id: 'q1', text: 'Who are my best customers?' },
            { id: 'q2', text: 'How are sales trending?' },
            { id: 'q3', text: 'Where are my customers located?' },
        ]
    },
    {
        id: 'products',
        name: 'Products & Performance',
        icon: ({ className }) => <BriefcaseIcon className={className} />,
        questions: [
            { id: 'p1', text: 'Which products sell the best?' },
            { id: 'p2', text: 'Are there any products that are often bought together?' },
            { id: 'p3', text: 'How is product performance by category?' },
        ]
    }
];

// --- New Contextual Memory Data ---
export const PREVIOUS_SESSION_CONTEXT = {
  topic: "Customer Segmentation in Germany",
  lastQuery: "Which customers from Germany who bought 'Chai' also have an open support ticket in Salesforce?",
  insightsFound: [
    "High-value 'Chai' buyers in Germany are a key segment.",
    "Open support tickets correlate with recent large orders."
  ],
  suggestedNextSteps: [
    "What is the average lifetime value of these German customers?",
    "Which other products do these customers frequently buy?",
    "Map the geographic distribution of these customers within Germany."
  ],
  teamContext: {
    name: "Customer Churn Investigation Thread",
    contributors: 3,
    queries: 12,
    insights: 5
  },
  isStale: true,
  hasSensitiveData: true
};


// --- New Dynamic Dashboard Data ---
export const GENERATED_DASHBOARD: Dashboard = {
    id: 'dash_1',
    name: 'Customer Health & Revenue Monitoring',
    refreshInterval: '1h',
    widgets: [
        {
            id: 'kpi1',
            title: 'Total Revenue (QTD)',
            type: WidgetType.KPI,
            gridPosition: { x: 0, y: 0, w: 1, h: 1 },
            data: {
                title: 'Total Revenue (QTD)',
                value: '$4.2M',
                change: '+12.5%',
                changeDirection: 'up',
                description: 'vs. last quarter',
            },
            lastUpdated: '2 min ago',
        },
        {
            id: 'kpi2',
            title: 'New Customers',
            type: WidgetType.KPI,
            gridPosition: { x: 1, y: 0, w: 1, h: 1 },
            data: {
                title: 'New Customers',
                value: '1,892',
                change: '+5.1%',
                changeDirection: 'up',
                description: 'vs. last month',
            },
            lastUpdated: '2 min ago',
        },
        {
            id: 'kpi3',
            title: 'Customer Churn Rate',
            type: WidgetType.KPI,
            gridPosition: { x: 2, y: 0, w: 1, h: 1 },
            data: {
                title: 'Customer Churn Rate',
                value: '2.1%',
                change: '-0.3%',
                changeDirection: 'down',
                description: 'vs. last month',
            },
            lastUpdated: '2 min ago',
            alert: 'Churn rate approaching target limit of 2.5%.'
        },
        {
            id: 'kpi4',
            title: 'Acquisition Cost (CAC)',
            type: WidgetType.KPI,
            gridPosition: { x: 3, y: 0, w: 1, h: 1 },
            data: {
                title: 'Acquisition Cost (CAC)',
                value: '$212',
                change: '+15.2%',
                changeDirection: 'up',
                description: 'vs. last month',
            },
            lastUpdated: '2 min ago',
            alert: 'CAC increased 15% - investigate marketing efficiency.'
        },
        {
            id: 'line1',
            title: 'Revenue Trend (Last 6 Months)',
            type: WidgetType.LineChart,
            gridPosition: { x: 0, y: 1, w: 2, h: 2 },
            data: {
                data: [
                    { month: 'Jan', revenue: 350000 },
                    { month: 'Feb', revenue: 410000 },
                    { month: 'Mar', revenue: 620000 },
                    { month: 'Apr', revenue: 580000 },
                    { month: 'May', revenue: 710000 },
                    { month: 'Jun', revenue: 850000 },
                ],
                forecast: [
                    { month: 'Jul', revenue: 920000 },
                    { month: 'Aug', revenue: 980000 },
                ],
                nameKey: 'month',
                dataKeys: ['revenue'],
            },
            lastUpdated: '2 min ago',
        },
        {
            id: 'bar1',
            title: 'Revenue by Country',
            type: WidgetType.BarChart,
            gridPosition: { x: 2, y: 1, w: 2, h: 2 },
            data: {
                data: [
                    { name: 'USA', revenue: 420000 },
                    { name: 'Germany', revenue: 210000 },
                    { name: 'UK', revenue: 150000 },
                    { name: 'Brazil', revenue: 95000 },
                    { name: 'France', revenue: 82000 },
                ],
                nameKey: 'name',
                dataKeys: ['revenue'],
            },
            lastUpdated: '2 min ago',
        },
        {
            id: 'table1',
            title: 'Top 5 Customers by Order Count',
            type: WidgetType.Table,
            gridPosition: { x: 0, y: 3, w: 4, h: 2 },
            data: {
                headers: ['Company Name', 'Order Count', 'Total Revenue'],
                rows: [
                    ['Around the Horn', 16, '$85,231'],
                    ['Ernst Handel', 15, '$79,982'],
                    ["B's Beverages", 12, '$67,450'],
                    ['QUICK-Stop', 11, '$62,119'],
                    ['Save-a-lot Markets', 10, '$55,890'],
                ]
            },
            lastUpdated: '2 min ago',
        },
    ],
};

// --- New What-If Scenario Data ---
export const MOCK_SCENARIO_RESULT: ScenarioResult = {
    summary: "Increase 'Beverages' category price by 10%",
    keyImpacts: [
        { name: 'Profit Margin', changePercentage: 23, confidenceRange: [18, 26], valueChange: '+$2.1M/quarter', trend: 'up' },
        { name: 'Revenue', changePercentage: 12, confidenceRange: [9, 14], valueChange: '+$4.5M/quarter', trend: 'up' },
        { name: 'Customer Acquisition', changePercentage: -8, confidenceRange: [-12, -6], valueChange: '-1.2k customers/quarter', trend: 'down' },
        { name: 'Churn Rate', changePercentage: 15, confidenceRange: [10, 20], valueChange: '+0.5% monthly', trend: 'up' },
    ],
    timeline: [
        { period: 'Immediate Impact (0-30 days)', impact: 'Revenue +8%, slight dip in new sales.' },
        { period: '6-Month Impact', impact: 'Revenue stabilizes at +12%, churn increases, acquisition cost rises.' },
        { period: 'Annual Impact', impact: 'Profit margin improvement solidifies, but market share may decrease.' },
    ],
    assumptions: [
        'Competitors do not react with price changes within 6 months.',
        'Assumes price elasticity of -1.2 based on historical data.',
        'No major external market shifts (e.g., recession).'
    ],
    relationshipMap: [
        { from: 'Price', to: 'Unit Sales', label: 'decreases' },
        { from: 'Price', to: 'Revenue', label: 'increases' },
        { from: 'Unit Sales', to: 'Market Share', label: 'decreases' },
        { from: 'Price', to: 'Churn Rate', label: 'increases' },
        { from: 'Revenue', to: 'Profit Margin', label: 'increases' },
    ]
};


// SVG Icon Components
export const BotIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 8V4H8" /><rect width="16" height="12" x="4" y="8" rx="2" />
        <path d="M2 14h2" /><path d="M20 14h2" /><path d="M15 13v2" /><path d="M9 13v2" />
    </svg>
);

export const CheckIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

export const CheckCircleIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
);

export const AlertTriangleIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" x2="12" y1="9" y2="13" /><line x1="12" x2="12.01" y1="17" y2="17" />
    </svg>
);

export const XCircleIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10" /><line x1="15" x2="9" y1="9" y2="15" /><line x1="9" x2="15" y1="9" y2="15" />
    </svg>
);

export const DatabaseIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
);

export const SparklesIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m12 3-1.9 5.8-5.8 1.9 5.8 1.9 1.9 5.8 1.9-5.8 5.8-1.9-5.8-1.9Z"/>
    </svg>
);

export const LightbulbIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 9 7c0 1.3.5 2.6 1.5 3.5.7.8 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>
    </svg>
);

export const HelpCircleIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>
    </svg>
);

export const SpinnerIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
);

export const GoogleIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
);

export const GitHubIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.034c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
);

export const BriefcaseIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
    </svg>
);

export const ChevronDownIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
);

export const CodeIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="16 18 22 12 16 6"></polyline>
        <polyline points="8 6 2 12 8 18"></polyline>
    </svg>
);

export const TrendingUpIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
        <polyline points="17 6 23 6 23 12"></polyline>
    </svg>
);

export const TrendingDownIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
        <polyline points="17 18 23 18 23 12"></polyline>
    </svg>
);

export const LinkIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72"></path>
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72"></path>
    </svg>
);

export const AwardIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="8" r="7"></circle>
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
    </svg>
);

export const SlackIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 122.8 122.8" fill="currentColor"><path d="M25.8,75.4c0,5.6-4.6,10.2-10.2,10.2c-5.6,0-10.2-4.6-10.2-10.2c0-5.6,4.6-10.2,10.2-10.2h10.2V75.4z" fill="#36C5F0"/><path d="M36,75.4c5.6,0,10.2-4.6,10.2-10.2c0-5.6-4.6-10.2-10.2-10.2c-5.6,0-10.2,4.6-10.2,10.2V75.4H36z" fill="#2EB67D"/><path d="M47.4,25.8c-5.6,0-10.2,4.6-10.2,10.2c0,5.6,4.6,10.2,10.2,10.2c5.6,0,10.2-4.6,10.2-10.2V25.8H47.4z" fill="#ECB22E"/><path d="M47.4,36c0,5.6,4.6,10.2,10.2,10.2c5.6,0,10.2-4.6,10.2-10.2c0-5.6-4.6-10.2-10.2-10.2H47.4V36z" fill="#E01E5A"/><path d="M97,47.4c0-5.6,4.6-10.2,10.2-10.2c5.6,0,10.2,4.6,10.2,10.2c0,5.6-4.6,10.2-10.2,10.2H97V47.4z" fill="#ECB22E"/><path d="M86.8,47.4c-5.6,0-10.2,4.6-10.2,10.2c0,5.6,4.6,10.2,10.2,10.2c5.6,0,10.2-4.6,10.2-10.2V47.4H86.8z" fill="#E01E5A"/><path d="M75.4,97c5.6,0,10.2-4.6,10.2-10.2c0-5.6-4.6-10.2-10.2-10.2c-5.6,0-10.2,4.6-10.2,10.2V97H75.4z" fill="#36C5F0"/><path d="M75.4,86.8c0-5.6-4.6-10.2-10.2-10.2c-5.6,0-10.2,4.6-10.2,10.2c0,5.6,4.6,10.2,10.2,10.2H75.4V86.8z" fill="#2EB67D"/></svg>
);

export const TeamsIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M13.25 14.111c0 1.954 1.12 3.73 2.91 4.545l-4.227 4.227c-2.345-1.44-3.933-3.89-3.933-6.772a8.889 8.889 0 018.889-8.889c2.882 0 5.333 1.587 6.772 3.933l-4.227 4.227A5.253 5.253 0 0013.25 14.11z" fill="#464EB8"/>
      <path d="M14.333 14.111a4.167 4.167 0 014.167-4.167c1.325 0 2.53.622 3.32 1.631l-3.32 3.32a.833.833 0 10-1.178 1.178l3.32-3.32c-1.01 1.68-2.902 2.725-5.002 2.725-2.613 0-4.79-1.938-5.187-4.433H2.889a.833.833 0 100 1.667h6.056c.397 1.65 1.769 2.889 3.389 2.889z" fill="#505AC9"/>
      <circle cx="16.5" cy="11.94" r="2.5" fill="#FFFFFF"/>
    </svg>
);

export const ZapIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
);

export const BookOpenIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
    </svg>
);

export const UsersIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
);

export const LockIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
);

export const RefreshCwIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
);

export const LayoutGridIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect x="3" y="3" width="7" height="7"></rect>
        <rect x="14" y="3" width="7" height="7"></rect>
        <rect x="14" y="14" width="7" height="7"></rect>
        <rect x="3" y="14" width="7" height="7"></rect>
    </svg>
);

// New Icons for What-If Analysis
export const LayersIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
        <polyline points="2 17 12 22 22 17"></polyline>
        <polyline points="2 12 12 17 22 12"></polyline>
    </svg>
);

export const DollarSignIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
);

export const PackageIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
);

export const MegaphoneIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m3 11 18-5v12L3 14v-3z"></path><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path></svg>
);

// New Icons for Intelligent Header
export const ClockIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
);

export const DownloadIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
);

export const Share2Icon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
);

export const CalendarIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
);

export const SaveIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
);

export const MoreVerticalIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
);

export const ChevronRightIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="9 18 15 12 9 6"></polyline></svg>
);

// --- New Icons for Architecture Visualizer ---
export const GraphIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="18" cy="5" r="3"></circle>
      <circle cx="6" cy="12" r="3"></circle>
      <circle cx="18" cy="19" r="3"></circle>
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
    </svg>
);

export const FileTextIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
);

export const GitMergeIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><path d="M6 21V9a9 9 0 0 1 9 9"></path></svg>
);

export const BarChart3Icon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
);