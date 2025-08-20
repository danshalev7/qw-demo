

export enum AppState {
  Authentication,
  ConnectionSetup,
  Demo,
}

export enum QueryStatus {
  Success,
  Error,
  Running,
}

export enum DataFreshnessStatus {
  RealTime = 'RealTime', // < 1 min, green pulse
  Fresh = 'Fresh',       // < 1 hour, green
  Recent = 'Recent',     // < 24 hours, yellow
  Stale = 'Stale',       // < 7 days, orange
  VeryStale = 'VeryStale', // > 7 days, red
  Updating = 'Updating',   // In progress, blue spinner
  Offline = 'Offline',     // Unavailable, gray
}

export interface DataFreshnessInfo {
  sourceName: string;
  lastUpdated: string; // e.g. "30 seconds ago", "March 15, 2024 at 3:47 PM EST"
  updateFrequency: string; // e.g. "Real-time", "Every 4 hours"
  status: DataFreshnessStatus;
  nextUpdate?: string; // e.g. "7:47 PM EST"
  updateProgress?: number; // e.g. 45 for 45%
}

export interface DataStory {
  title: string;
  summary: string;
  detailedNarrative: string[];
  implications: string[];
  nextSteps: string[];
  confidence: number;
}

// New types for Insight Highlighting
export enum InsightType {
  Anomaly = 'Anomaly',
  Trend = 'Trend',
  Decline = 'Decline',
  PositivePerformance = 'PositivePerformance',
  SeasonalVariance = 'SeasonalVariance',
  Correlation = 'Correlation',
  DataQuality = 'DataQuality',
  Benchmark = 'Benchmark',
}

export enum InsightSeverity {
  High = 'High', // red
  Medium = 'Medium', // yellow
  Low = 'Low', // green
}

export interface InsightDetails {
  statisticalSignificance?: string;
  confidenceLevel?: number;
  suggestedInvestigation?: string[];
  relatedDataPoints?: string[];
}

export interface Insight {
  id: string;
  type: InsightType;
  severity: InsightSeverity;
  title: string;
  description: string;
  details: InsightDetails;
  suggestedQueries?: string[];
}


export interface QueryResult {
  sql: string;
  explanation: string;
  confidence: number;
  mockData: { headers: string[]; rows: (string | number)[][] };
  dataSource: string;
  executionTime: number;
  suggestedChartType?: 'line' | 'bar' | 'pie' | 'table';
  dataFreshness?: DataFreshnessInfo[];
  dataStory?: DataStory;
  insights?: Insight[];
}

export interface QueryHistoryItem {
  id: string;
  query: string;
  status: QueryStatus;
  timestamp: Date;
  result?: QueryResult;
}

export interface User {
  name: string;
  email: string;
  avatar: string;
  provider: 'google' | 'github';
}

export enum DatabaseConnectionStatus {
  Connected = 'Connected',
  Warning = 'Warning',
  Disconnected = 'Disconnected',
}

export interface Database {
  id: string;

  name: string;
  type: string;
  status: DatabaseConnectionStatus;
}

export interface TourStep {
  target: string;
  title:string;
  content: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
}

export enum GuidanceType {
  LargeDatasetWarning = 'LargeDatasetWarning',
  AmbiguousTerm = 'AmbiguousTerm',
  MissingJoin = 'MissingJoin',
  SyntaxCorrection = 'SyntaxCorrection',
  ImpossibleQuery = 'ImpossibleQuery',
  OptimizationSuggestion = 'OptimizationSuggestion',
}

export interface QueryGuidance {
  type: GuidanceType;
  message: string;
  options?: string[];
  correction?: string;
}

export interface SmartSuggestion {
  id: string;
  triggers: string[];
  suggestionText: string;
  context: {
    sampleQuery: string;
    estimatedResults: string;
    requiredTables: string;
    outputFormat: string;
  };
}

// New types for Query Refinement
export enum AmbiguityType {
  Revenue = 'REVENUE',
  TimePeriod = 'TIME_PERIOD',
  CustomerSegment = 'CUSTOMER_SEGMENT',
  TopNCriteria = 'TOP_N_CRITERIA',
  DataSource = 'DATA_SOURCE',
}

export interface ClarificationRequest {
  ambiguityType: AmbiguityType;
  originalTerm: string;
  question: string;
  options: string[];
}

export type UserSelections = { [key in AmbiguityType]?: string };

// New type for Relationship Discovery Engine
export interface DiscoveredRelationship {
  id: string;
  title: string;
  summary: string;
  strength: 'Strong' | 'Moderate' | 'Weak';
  strengthColor: 'text-success-green' | 'text-yellow-500' | 'text-gray-500';
  confidence: number;
  statisticalSignificance: string;
  sampleSize: string;
  businessInterpretation: string;
  suggestedActions: string[];
  seasonalComponent?: string;
  caution?: string;
  suggestedQuery?: string;
}

// New types for Business Logic Documentation Generator
export enum KnowledgeEntryType {
  Metric = 'Metric',
  BusinessRule = 'Business Rule',
  DataDefinition = 'Data Definition',
}

export interface KnowledgeBaseEntry {
  id: string;
  type: KnowledgeEntryType;
  title: string;
  description: string; // Could be a formula or a rule definition
  context?: string;
  dataSources: string[];
  lastUpdated: string; // e.g., "March 15, 2024"
  isVerified: boolean;
  verifiedBy?: string; // e.g., "Sarah Johnson (VP Sales)"
  confidence?: 'High' | 'Medium' | 'Preliminary';
  changeHistory?: { date: string; change: string }[];
  variations?: { name: string; description: string }[];
}

// New types for Simplified Mode
export interface SimplifiedModeOption {
    id: string;
    label: string;
    options: string[];
}

export interface SimplifiedModeQuestion {
    id: string;
    text: string;
    options?: SimplifiedModeOption[];
    nextSteps?: { text: string, query: string }[];
}

export interface SimplifiedModeCategory {
    id: string;
    name: string;
    icon: React.FC<{ className?: string }>;
    questions: SimplifiedModeQuestion[];
}

// New types for Executive Summary
export enum SummaryTone {
  Board = 'Board presentation',
  Team = 'Team update',
  Investor = 'Investor report',
}

export interface ExecutiveSummary {
  keyFindings: string[];
  businessImpact: string;
  strategicImplications: string;
  recommendedActions: string[];
  confidenceIndicator: string;
  disclaimer: string;
}

// New types for Dynamic Dashboard Generation
export enum WidgetType {
  KPI = 'KPI',
  LineChart = 'LineChart',
  BarChart = 'BarChart',
  Table = 'Table',
  PieChart = 'PieChart',
}

export interface KPIWidgetData {
  title: string;
  value: string;
  change?: string;
  changeDirection?: 'up' | 'down';
  description: string;
}

export interface ChartWidgetData {
  data: any[];
  nameKey: string;
  dataKeys: string[];
  forecast?: any[]; // for line charts
}

export interface TableWidgetData {
  headers: string[];
  rows: (string | number)[][];
}

export interface DashboardWidget {
  id: string;
  title: string;
  type: WidgetType;
  gridPosition: { x: number; y: number; w: number; h: number };
  data: KPIWidgetData | ChartWidgetData | TableWidgetData;
  lastUpdated: string;
  alert?: string;
}

export interface Dashboard {
  id: string;
  name: string;
  widgets: DashboardWidget[];
  refreshInterval: '5m' | '1h' | '24h';
}

// New types for What-If Scenario Builder
export enum ScenarioType {
    ChangePricing = 'ChangePricing',
    ModifyProductMix = 'ModifyProductMix',
    AdjustMarketingSpend = 'AdjustMarketingSpend',
    AlterOperations = 'AlterOperations',
    Custom = 'CustomScenario',
}

export interface ImpactedMetric {
    name: string;
    changePercentage: number;
    confidenceRange: [number, number];
    valueChange: string;
    trend: 'up' | 'down' | 'neutral';
}

export interface ScenarioResult {
    summary: string;
    keyImpacts: ImpactedMetric[];
    timeline: { period: string; impact: string }[];
    assumptions: string[];
    relationshipMap: { from: string; to: string; label: string }[];
}

// New types for Intelligent System Status Header
export enum HealthStatus {
  Healthy = 'Healthy',
  Degraded = 'Degraded',
  Offline = 'Offline',
}

export enum PerformanceStatus {
  Optimal = 'Optimal',
  Busy = 'Busy',
  Overloaded = 'Overloaded',
}

export interface DatabaseHealth extends Database {
  latency: number; // in ms
  lastSync: string; // e.g., "2 minutes ago"
  healthStatus: HealthStatus;
  statusMessage: string;
  dataFreshnessWarning?: string; // e.g., "Customer data last updated 4 hours ago"
}

export interface SystemPerformance {
  status: PerformanceStatus;
  avgQueryTime: number; // in seconds
  queueLength: number;
  resourceUtilization: number; // percentage
  preExecutionWarning?: string;
  peakTimeWarning?: string;
}

export interface BreadcrumbSegment {
  label: string;
  isClickable: boolean;
  options?: string[]; // e.g., "Change time period"
}

export interface AnalysisContext {
  id: string; // To differentiate threads
  name: string; // e.g., "Customer Analysis"
  breadcrumbs: BreadcrumbSegment[];
  activeDatabases: string[]; // array of database IDs
}
