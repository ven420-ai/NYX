import api from './api';

export const NYX_AGENTS = [
  {
    id: 'revenue',
    name: 'Revenue Intelligence Agent',
    role: 'Financial Telemetry',
    description:
      'Monitors payment settlement totals, success rates, failed volume, and recoverable revenue across merchant channels.',
    endpoint: 'GET /analytics/revenue',
    pipelineOrder: 1,
    icon: 'DollarSign',
    capabilities: [
      'Gross settled revenue tracking',
      'Abandoned & failed exposure audit',
      'Payment conversion benchmarking',
    ],
  },
  {
    id: 'recovery',
    name: 'Recovery Agent',
    role: 'XGBoost Recovery Scoring',
    description:
      'Scores failed and abandoned transactions using historical success signals, retry counts, amount, and time-of-day patterns.',
    endpoint: 'GET /ml/recovery-opportunities',
    pipelineOrder: 2,
    icon: 'RefreshCw',
    capabilities: [
      'ML recovery probability scoring',
      'Prioritized retry candidate ranking',
      'High-probability payment link targeting',
    ],
  },
  {
    id: 'growth',
    name: 'Growth Agent',
    role: 'Revenue Expansion',
    description:
      'Detects payment rail conversion leaders, top decile customer concentration, average order value upside, and period trends.',
    endpoint: 'GET /ml/growth-opportunities',
    pipelineOrder: 3,
    icon: 'TrendingUp',
    capabilities: [
      'Top 10% customer revenue sizing',
      'Rail conversion leader analysis',
      'AOV & multi-period trend tracking',
    ],
  },
  {
    id: 'campaign',
    name: 'Campaign Agent',
    role: 'Lifecycle Orchestration',
    description:
      'Synthesizes prioritized retention, recovery, upsell, and preferred-rail campaigns grounded in live merchant metrics.',
    endpoint: 'GET /ml/campaigns-recommendations',
    pipelineOrder: 4,
    icon: 'Megaphone',
    capabilities: [
      'VIP loyalty campaign synthesis',
      'High-probability retry outreach',
      'Action Center queue generation',
    ],
  },
  {
    id: 'retention',
    name: 'Retention Agent',
    role: 'Cohort & Churn Defense',
    description:
      'Segments paying customers into Loyal, High-Value (90th percentile), and Churn-Risk cohorts based on recency and order frequency.',
    endpoint: 'GET /ml/retention-analysis',
    pipelineOrder: 5,
    icon: 'Users',
    capabilities: [
      '30+ day dormancy churn alerts',
      'Loyal cohort identification',
      '90th percentile spend thresholding',
    ],
  },
  {
    id: 'strategy',
    name: 'Strategy Agent',
    role: 'Executive Synthesis',
    description:
      'Transforms cross-agent telemetry and your merchant goal into margin-aware, prioritized strategic recommendations.',
    endpoint: 'POST /agents/run',
    pipelineOrder: 6,
    icon: 'Compass',
    capabilities: [
      'Goal-aligned strategic planning',
      'Margin-preserving prioritization',
      'Structured executive briefing',
    ],
  },
  {
    id: 'orchestrator',
    name: 'Orchestrator Agent',
    role: 'LangGraph Coordinator',
    description:
      'Coordinates the end-to-end stateful multi-agent graph from telemetry ingestion through final executive synthesis.',
    endpoint: 'POST /agents/run',
    pipelineOrder: 7,
    icon: 'Network',
    capabilities: [
      'Stateful multi-agent execution',
      'Cross-domain insight aggregation',
      'Unified intelligence report delivery',
    ],
  },
];

export async function runNyxAgents(merchantGoal) {
  const { data } = await api.post(
    '/agents/run',
    { merchant_goal: merchantGoal },
    { timeout: 120000 }
  );
  return data;
}
