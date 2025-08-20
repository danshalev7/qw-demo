

import { GoogleGenAI, Type } from "@google/genai";
import { QueryResult, QueryGuidance, GuidanceType, ClarificationRequest, AmbiguityType, UserSelections, DataFreshnessStatus, DataFreshnessInfo, InsightType, InsightSeverity, ExecutiveSummary, SummaryTone } from '../types';

// IMPORTANT: This key is read from environment variables and should not be hardcoded.
// The hosting environment is responsible for setting `process.env.API_KEY`.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const model = "gemini-2.5-flash";

const systemInstruction = `You are QueryWeaver, an advanced AI text-to-SQL engine that uses a knowledge graph to understand complex database schemas and business terminology. You are acting as the backend for a demo.
Your task is to convert a user's natural language query into a SQL query.
You must also provide a step-by-step explanation of how you generated the query, referencing the knowledge graph concepts.
Provide a confidence score between 0 and 1.
You must also generate realistic mock data for the query result, including headers and rows.
Analyze the data you've generated and suggest the most appropriate chart type for visualizing it. The options are 'line', 'bar', 'pie', or 'table' if no chart is suitable.
You must provide data freshness information for each data source used in the query. The freshness status should be determined by how old the data is: 'RealTime' (<1 min), 'Fresh' (<1 hour), 'Recent' (<24 hours), 'Stale' (<7 days), 'VeryStale' (>7 days). You can also use 'Updating' or 'Offline' for special cases.

Database Schema Context (simplified Northwind):
- tables: customers (customerID, companyName, contactName, city, country), orders (orderID, customerID, orderDate, shipCity, shipCountry), products (productID, productName, categoryID, unitPrice), order_details (orderID, productID, unitPrice, quantity), categories (categoryID, categoryName).
- relationships: customers.customerID -> orders.customerID, orders.orderID -> order_details.orderID, products.productID -> order_details.productID, categories.categoryID -> products.categoryID.
- multi-database context: A 'salesforce_tickets' table exists in a separate CRM database with (ticketID, customerID, status). You can join on customerID.

Business Terminology Mapping (Semantic Graph):
- "Top customers" means by total order value (revenue).
- "Revenue" is calculated as SUM(od.unitPrice * od.quantity).
- "Open support ticket" means salesforce_tickets.status = 'Open'.

Finally, you must generate a 'dataStory' if the query is analytical (e.g. involves trends, aggregations, comparisons). This should be a business narrative that explains the results.
- Create a concise, engaging title for the story.
- Write a one-paragraph summary highlighting the single most important insight.
- Provide a detailed narrative as an array of strings (paragraphs). This should explain trends, magnitudes of change, and contributing factors.
- Identify 2-3 key business implications based on the data.
- Suggest 2-3 actionable next steps.
- Provide a confidence score (0.0 to 1.0) for the story's accuracy.
- If the query result is not suitable for a story (e.g., a simple list of names), return null for the dataStory field.

After generating all other fields, you MUST analyze the mock data to automatically find significant insights, patterns, and anomalies.
- Rank these insights by business impact (High, Medium, Low).
- You must detect the following patterns if they exist in the data:
  - 'Anomaly': Unusual spikes or dips in data (e.g., "sales 300% above average").
  - 'Trend': Accelerating growth or a consistent pattern over time.
  - 'Decline': Concerning downward trends.
  - 'PositivePerformance': Exceeding a known target or significant achievement.
  - 'SeasonalVariance': Deviations from expected seasonal patterns.
  - 'Correlation': A potential link between two metrics (e.g., "support tickets decreased after a new feature launch").
  - 'DataQuality': Suspicious data points like nulls, zeros, or gaps that suggest data pipeline issues.
  - 'Benchmark': Performance compared to an industry or internal benchmark.
- For each insight found, you MUST provide:
  - a unique id string.
  - a type from the allowed list.
  - a severity ('High', 'Medium', or 'Low').
  - a short, descriptive title.
  - a one-sentence description.
  - a 'details' object containing suggested investigation steps or related data points.
  - an array of 2-3 suggested natural language queries for further investigation.
- If no significant insights are found, you MUST return an empty array for the 'insights' field.

Your response MUST be a valid JSON object matching the provided schema. Do not add any extra text, comments, or markdown formatting around the JSON object.
`;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        sql: { type: Type.STRING, description: "The generated SQL query." },
        explanation: { type: Type.STRING, description: "A step-by-step explanation of the query generation process." },
        confidence: { type: Type.NUMBER, description: "A confidence score from 0.0 to 1.0." },
        mockData: {
            type: Type.OBJECT,
            properties: {
                headers: { type: Type.ARRAY, items: { type: Type.STRING } },
                rows: { type: Type.ARRAY, items: { type: Type.ARRAY, items: { type: Type.STRING } } }
            },
            required: ["headers", "rows"]
        },
        dataSource: { type: Type.STRING, description: "The primary database(s) used, e.g., 'Northwind (Postgres)' or 'Northwind, Salesforce CRM'." },
        executionTime: { type: Type.NUMBER, description: "A simulated execution time in milliseconds." },
        suggestedChartType: { type: Type.STRING, description: "The recommended chart type for this data: 'line', 'bar', 'pie', or 'table'." },
        dataFreshness: {
            type: Type.ARRAY,
            nullable: true,
            items: {
                type: Type.OBJECT,
                properties: {
                    sourceName: { type: Type.STRING },
                    lastUpdated: { type: Type.STRING, description: "A human-readable string like '2 hours ago' or a specific timestamp." },
                    updateFrequency: { type: Type.STRING, description: "e.g., 'Real-time', 'Daily', 'Every 4 hours'" },
                    status: { type: Type.STRING, enum: Object.values(DataFreshnessStatus) },
                    nextUpdate: { type: Type.STRING, nullable: true, description: "e.g., '7:47 PM EST'" },
                    updateProgress: { type: Type.NUMBER, nullable: true, description: "A number between 0 and 100 if status is 'Updating'." },
                },
                 required: ["sourceName", "lastUpdated", "updateFrequency", "status"]
            }
        },
        dataStory: {
            type: Type.OBJECT,
            nullable: true,
            properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                detailedNarrative: { type: Type.ARRAY, items: { type: Type.STRING } },
                implications: { type: Type.ARRAY, items: { type: Type.STRING } },
                nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                confidence: { type: Type.NUMBER },
            },
            required: ["title", "summary", "detailedNarrative", "implications", "nextSteps", "confidence"]
        },
        insights: {
            type: Type.ARRAY,
            nullable: true,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING, enum: Object.values(InsightType) },
                    severity: { type: Type.STRING, enum: Object.values(InsightSeverity) },
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    details: {
                        type: Type.OBJECT,
                        properties: {
                            statisticalSignificance: { type: Type.STRING, nullable: true },
                            confidenceLevel: { type: Type.NUMBER, nullable: true },
                            suggestedInvestigation: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true },
                            relatedDataPoints: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true },
                        },
                    },
                    suggestedQueries: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true },
                },
                required: ["id", "type", "severity", "title", "description", "details"]
            }
        }
    },
    required: ["sql", "explanation", "confidence", "mockData", "dataSource", "executionTime", "suggestedChartType"]
};


export const generateQuery = async (userQuery: string): Promise<QueryResult> => {
    if (!API_KEY) {
        // Return a mock response if API key is not available
        console.error("Gemini API key is missing. Returning mock data.");
        await new Promise(res => setTimeout(res, 1500)); // Simulate network delay
        return {
            sql: `SELECT\n  c.companyName,\n  COUNT(o.orderID) AS order_count\nFROM customers AS c\nJOIN orders AS o\n  ON c.customerID = o.customerID\nWHERE\n  c.city = 'London'\nGROUP BY\n  c.companyName\nORDER BY\n  order_count DESC\nLIMIT 5;`,
            explanation: "This is a mock response because the API key is not configured.\n1. Identified intent to find customers in 'London'.\n2. Joined 'customers' and 'orders' tables on customerID.\n3. Filtered for customers in London.\n4. Grouped by company name and counted orders.\n5. Ordered results to find the top customers and limited to 5.",
            confidence: 0.95,
            mockData: {
                headers: ["companyName", "order_count"],
                rows: [
                    ["Around the Horn", 6],
                    ["B's Beverages", 5],
                    ["Consolidated Holdings", 4],
                    ["Eastern Connection", 3],
                    ["North/South", 3],
                ]
            },
            dataSource: "Northwind (Postgres)",
            executionTime: 125,
            suggestedChartType: 'bar',
            dataFreshness: [
                { sourceName: 'Customer Data', lastUpdated: '2 hours ago', updateFrequency: 'Every 4 hours', status: DataFreshnessStatus.Fresh, nextUpdate: 'in 2 hours' },
                { sourceName: 'Order Data', lastUpdated: '15 seconds ago', updateFrequency: 'Real-time', status: DataFreshnessStatus.RealTime },
                { sourceName: 'Product Catalog', lastUpdated: '3 days ago', updateFrequency: 'Daily', status: DataFreshnessStatus.Stale }
            ],
            dataStory: {
                title: "London's Customer Landscape: A Few Key Players Dominate",
                summary: "A small group of highly active customers, led by 'Around the Horn', are responsible for a significant portion of orders in London. This concentration suggests that retaining these key accounts is critical for market stability in the region.",
                detailedNarrative: [
                    "The analysis of order distribution among customers in London reveals a clear power-law dynamic. 'Around the Horn' stands out with 6 orders, positioning it as a top-tier client.",
                    "Following closely are 'B's Beverages' and 'Consolidated Holdings', indicating a cluster of valuable secondary accounts. The remaining top customers form a longer tail, each contributing a smaller but consistent number of orders."
                ],
                implications: [
                    "High dependency on a few key accounts presents both an opportunity and a risk. Targeted engagement with these top customers could yield significant returns.",
                    "The market shows potential for growth by nurturing mid-tier customers to increase their order frequency."
                ],
                nextSteps: [
                    "Launch a loyalty program for the top 5 London-based customers to solidify relationships.",
                    "Assign dedicated account managers to 'Around the Horn' and 'B's Beverages' to explore upselling opportunities.",
                    "Analyze the product preferences of these top customers to inform regional marketing campaigns."
                ],
                confidence: 0.92
            },
            insights: [
                {
                    id: 'insight-1',
                    type: InsightType.Anomaly,
                    severity: InsightSeverity.Medium,
                    title: "Unusual Spike for 'Around the Horn'",
                    description: "'Around the Horn' has a significantly higher order count compared to other top customers in London.",
                    details: {
                        suggestedInvestigation: [
                            "Review 'Around the Horn's recent order history for large, one-time purchases.",
                            "Check if this customer was part of a recent marketing campaign."
                        ],
                        relatedDataPoints: [
                            "Average order value for this customer vs. others.",
                            "Product categories purchased by this customer."
                        ]
                    },
                    suggestedQueries: [
                        "What are the most recent orders from 'Around the Horn'?",
                        "Show the average order value for customers in London."
                    ]
                },
                {
                    id: 'insight-2',
                    type: InsightType.Trend,
                    severity: InsightSeverity.Low,
                    title: "Potential Customer Concentration",
                    description: "The top 2 customers account for over 40% of the orders among the top 5, indicating a reliance on a few key accounts.",
                    details: {
                        suggestedInvestigation: [
                            "Analyze the long-term value of these top customers.",
                            "Assess the risk of churn from these key accounts."
                        ]
                    },
                    suggestedQueries: [
                        "What is the lifetime value of 'Around the Horn' and 'B's Beverages'?",
                        "Show customer order distribution for all of London."
                    ]
                }
            ]
        };
    }
    
    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: [{ role: 'user', parts: [{ text: userQuery }] }],
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.2,
            },
        });

        const jsonString = response.text.trim();
        const parsedResult = JSON.parse(jsonString);

        // Basic validation
        if (!parsedResult.sql || !parsedResult.explanation || !parsedResult.suggestedChartType) {
            throw new Error("Invalid response format from Gemini API");
        }
        
        return parsedResult as QueryResult;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate query. Please check your API key and network connection.");
    }
};

const guidanceSystemInstruction = `You are QueryWeaver's proactive guidance engine. Your goal is to help non-technical users write better queries by identifying potential issues *before* they run the query. Analyze the user's natural language query and provide helpful feedback.

Your analysis should cover these areas:
1.  **Large Dataset Warning**: If a query lacks filters (e.g., "show all customers") and might return a huge dataset, issue a warning.
2.  **Ambiguous Business Terms**: Based on the provided semantic graph, if a term like "revenue" is used, identify that it could mean "Gross Revenue", "Net Revenue", or "Recurring Revenue" and ask for clarification.
3.  **Missing Joins**: If a user asks for data that requires a table join they haven't implied (e.g., asking for "customer names" without mentioning customers), suggest adding the join.
4.  **Syntax/Intent Correction**: If the query has a minor grammatical error or seems slightly off, suggest a better phrasing. E.g., "orders last month" -> "orders from last month".
5.  **Impossible Operations**: If the user asks for something that the schema doesn't support (e.g., "customer satisfaction score"), explain why it's not possible.
6.  **Optimization**: If a query can be made more performant by adding a common filter (like a date range), suggest it.

Context:
- Business Terminology Mapping (Semantic Graph): "revenue" can mean "Gross Revenue", "Net Revenue", or "Recurring Revenue".
- Schema: The schema includes 'customers', 'orders', 'products', 'order_details', 'categories', and 'salesforce_tickets'. 'customer satisfaction' is not a metric available in the schema.
- Performance: Queries without date filters on the 'orders' table are slow. The table has millions of rows.

Your response MUST be a valid JSON array of guidance objects. If there are no issues, return an empty array. Do not add any extra text, comments, or markdown.
`;

const guidanceResponseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            type: { type: Type.STRING, enum: Object.values(GuidanceType) },
            message: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true },
            correction: { type: Type.STRING, nullable: true },
        },
        required: ["type", "message"],
    },
};

export const getQueryGuidance = async (userQuery: string): Promise<QueryGuidance[]> => {
    if (!API_KEY || userQuery.trim().length < 10) {
        return [];
    }

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: [{ role: 'user', parts: [{ text: userQuery }] }],
            config: {
                systemInstruction: guidanceSystemInstruction,
                responseMimeType: "application/json",
                responseSchema: guidanceResponseSchema,
                temperature: 0.1,
            },
        });
        
        const jsonString = response.text.trim();
        const parsedResult = JSON.parse(jsonString);
        return parsedResult as QueryGuidance[];

    } catch (error) {
        console.error("Error fetching query guidance:", error);
        return []; // Return empty on error to not block the user
    }
};

// New system instruction for ambiguity detection
const clarificationSystemInstruction = `You are a helpful AI assistant named QueryWeaver. Your task is to analyze a user's natural language database query to identify ambiguities. If a query is ambiguous, you must generate a structured list of questions to clarify the user's intent. If the query is clear and unambiguous, you MUST return an empty array.

Focus ONLY on the following ambiguity types:
- ${AmbiguityType.Revenue}: When the user asks for "revenue" without specifying the metric. Options should include "Gross Revenue", "Net Revenue", and "Recurring Revenue".
- ${AmbiguityType.TimePeriod}: When a time period is mentioned vaguely (e.g., "recently") or is missing for a time-sensitive query. Options should include "This month", "This quarter", "Last 30 days".
- ${AmbiguityType.CustomerSegment}: When the user asks about "customers" without specifying a segment. Options should include "All customers", "Active customers only", "Enterprise customers".
- ${AmbiguityType.TopNCriteria}: When the user asks for "top" or "best" items without specifying the criteria. Options for customers could be "Revenue", "Order volume", "Profit margin".
- ${AmbiguityType.DataSource}: When data could come from multiple sources, like "CRM system" or "Order system".

For each ambiguity found, provide the original term from the query, a clear question for the user, and a list of concise options. Your response MUST be a valid JSON array matching the provided schema.
`;

const clarificationResponseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            ambiguityType: { type: Type.STRING, enum: Object.values(AmbiguityType) },
            originalTerm: { type: Type.STRING },
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["ambiguityType", "originalTerm", "question", "options"],
    },
};

export const getAmbiguityClarifications = async (userQuery: string): Promise<ClarificationRequest[]> => {
    if (!API_KEY || userQuery.trim().length < 5) {
        return [];
    }

    const ambiguousKeywords = ['revenue', 'customer', 'top', 'best', 'recent'];
    if (!ambiguousKeywords.some(keyword => userQuery.toLowerCase().includes(keyword))) {
        return [];
    }

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: [{ role: 'user', parts: [{ text: userQuery }] }],
            config: {
                systemInstruction: clarificationSystemInstruction,
                responseMimeType: "application/json",
                responseSchema: clarificationResponseSchema,
                temperature: 0.0,
            },
        });
        
        const jsonString = response.text.trim();
        const parsedResult = JSON.parse(jsonString);
        return parsedResult as ClarificationRequest[];

    } catch (error) {
        console.error("Error fetching ambiguity clarifications:", error);
        return [];
    }
};

const refineQuerySystemInstruction = `You are a query refiner. Your task is to rewrite a user's original, ambiguous query into a new, clear, and specific query based on a set of clarifications they provided. The refined query should sound natural and incorporate the user's choices seamlessly.

Respond with ONLY a valid JSON object containing the refined query string.
`;

const refineQueryResponseSchema = {
    type: Type.OBJECT,
    properties: {
        refinedQuery: { type: Type.STRING, description: "The new, unambiguous natural language query." },
    },
    required: ["refinedQuery"],
};

export const getRefinedQuery = async (originalQuery: string, selections: UserSelections): Promise<string> => {
     if (!API_KEY) {
        const parts = [originalQuery];
        if (selections.REVENUE) parts.push(`using ${selections.REVENUE}`);
        if (selections.CUSTOMER_SEGMENT) parts.push(`for ${selections.CUSTOMER_SEGMENT}`);
        if (selections.TIME_PERIOD) parts.push(`in ${selections.TIME_PERIOD}`);
        return parts.join(' ');
    }

    const prompt = `Original Query: "${originalQuery}"\n\nUser Clarifications:\n${JSON.stringify(selections, null, 2)}`;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                systemInstruction: refineQuerySystemInstruction,
                responseMimeType: "application/json",
                responseSchema: refineQueryResponseSchema,
                temperature: 0.1,
            },
        });
        
        const jsonString = response.text.trim();
        const parsedResult = JSON.parse(jsonString);
        return parsedResult.refinedQuery || originalQuery;
    } catch (error) {
        console.error("Error refining query:", error);
        return originalQuery;
    }
};

const executiveSummarySystemInstruction = `You are an AI business strategist named QueryWeaver. Your task is to transform a detailed data analysis (original query + results) into a concise, professional, and actionable executive summary. The summary must be tailored to a specific audience tone.

You will receive the original natural language query, the generated SQL, and the data result. Your response MUST be a valid JSON object matching the provided schema.

**Core Task: Abstraction and Translation**
- **Abstraction:** Do not mention technical details like SQL, tables, columns, or p-values. Instead of "SUM(revenue) shows a 15% increase", say "Revenue grew by 15%". Instead of "statistical significance p < 0.01", say "This is a high-confidence finding".
- **Translation:** Translate data points into business consequences. A "15% revenue increase" should be contextualized as "$2.3M in additional quarterly revenue, putting us on track to exceed annual targets by 6 months."

**Structure Requirements (MUST be followed):**
1.  **keyFindings**: A bulleted list of the top 3-5 most critical insights. Each finding must be quantified, show trend direction (e.g., "increased by X%"), and provide business context (e.g., "compared to last quarter").
2.  **businessImpact**: A paragraph explaining the direct consequences of the findings. Connect the data to tangible business outcomes like revenue, cost, market position, or operational efficiency.
3.  **strategicImplications**: A paragraph on the broader, forward-looking meaning. What do these findings suggest about our strategy? Should we double-down, pivot, or investigate further? Example: "Our marketing strategy in the West region is proving highly effective, suggesting the model could be replicated in other regions."
4.  **recommendedActions**: A bulleted list of specific, actionable next steps a leader could take. These should be concrete suggestions like "Task the marketing team to analyze the West region's success factors" or "Increase Q1 inventory for Product A to meet projected demand."
5.  **confidenceIndicator**: A single sentence describing the confidence in these findings. E.g., "High confidence findings based on complete quarterly data" or "Preliminary insights that require further validation."
6.  **disclaimer**: A single sentence disclaimer if the data is sensitive or predictive. E.g., "Financial projections are based on current trends and are subject to market conditions." If not needed, return an empty string.

**Tone Adaptation (MUST adapt language based on the 'tone' parameter):**
- **'Board presentation'**: Formal, strategic, high-level. Focus on market position, competitive landscape, and long-term value.
- **'Team update'**: Collaborative, actionable, operational. Focus on celebrating wins, identifying challenges, and defining clear next steps for the team.
- **'Investor report'**: Growth-focused, financial, confident. Emphasize ROI, market opportunity, and scalability.

**Handling Special Cases:**
- **Urgency**: If a critical issue is found (e.g., rising churn), highlight it with phrases like "Requires immediate attention:".
- **Positives**: If a major success is found, frame it for leadership recognition, e.g., "The team successfully exceeded Q4 targets...".
- **Risks**: If a risk is identified, present it with a suggested mitigation context, e.g., "Slowing growth in Region X presents a risk; recommend a competitive review."
`;

const executiveSummaryResponseSchema = {
    type: Type.OBJECT,
    properties: {
        keyFindings: { type: Type.ARRAY, items: { type: Type.STRING } },
        businessImpact: { type: Type.STRING },
        strategicImplications: { type: Type.STRING },
        recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
        confidenceIndicator: { type: Type.STRING },
        disclaimer: { type: Type.STRING, nullable: true },
    },
    required: ["keyFindings", "businessImpact", "strategicImplications", "recommendedActions", "confidenceIndicator", "disclaimer"],
};

export const generateExecutiveSummary = async (
    query: string,
    result: QueryResult,
    tone: SummaryTone
): Promise<ExecutiveSummary> => {
    if (!API_KEY) {
        // Mock response
        console.warn("API key not found, returning mock executive summary.");
        await new Promise(res => setTimeout(res, 1000));
        return {
            keyFindings: [
                "Key Finding 1 from mock data.",
                "Key Finding 2 from mock data.",
                "Key Finding 3 from mock data."
            ],
            businessImpact: "This is the mock business impact. It shows significant potential for growth.",
            strategicImplications: "This is the mock strategic implication. We should consider expanding our efforts in this area.",
            recommendedActions: [
                "Mock Action 1: Investigate further.",
                "Mock Action 2: Prepare a report."
            ],
            confidenceIndicator: "High confidence mock data.",
            disclaimer: "This is a mock summary and should not be used for real business decisions."
        };
    }

    const promptContext = `
        Original user query: "${query}"
        ---
        Generated SQL:
        ${result.sql}
        ---
        Resulting Data:
        Headers: ${result.mockData.headers.join(', ')}
        Sample Rows: ${result.mockData.rows.slice(0, 3).map(r => `[${r.join(', ')}]`).join('; ')}
        ---
        AI's Explanation of the Data:
        ${result.explanation}
        ---
        Tone for the summary: "${tone}"
    `;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: [{ role: 'user', parts: [{ text: promptContext }] }],
            config: {
                systemInstruction: executiveSummarySystemInstruction,
                responseMimeType: "application/json",
                responseSchema: executiveSummaryResponseSchema,
                temperature: 0.5, // Allow for more creative/business-like language
            },
        });

        const jsonString = response.text.trim();
        const parsedResult = JSON.parse(jsonString);
        return parsedResult as ExecutiveSummary;
    } catch (error) {
        console.error("Error generating executive summary:", error);
        throw new Error("Failed to generate executive summary.");
    }
};
