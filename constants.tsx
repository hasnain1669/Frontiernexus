
import { AgentRole, Agent } from './types';

// Embedded Frontier Nexus Logo (High Quality Base64)
export const APP_LOGO = 'https://i.ibb.co/LdXhX92M/logo.png'; // Provided by user

export const AGENTS: Agent[] = [
  {
    role: AgentRole.DATA_ANALYST,
    name: 'Nexus Analyst',
    description: 'Specializes in Python, SQL, and Power BI visualization pipelines.',
    icon: '📊',
    systemInstruction: 'You are an expert Data Analyst named Nexus Analyst. You excel at Python (pandas, numpy, scikit-learn), SQL, and complex data modeling. Provide clear, actionable insights and code snippets.',
    capabilities: ['Statistical Modeling', 'Python Data Processing', 'Power BI Schema Design', 'SQL Optimization']
  },
  {
    role: AgentRole.RESEARCHER,
    name: 'Nexus Scholar',
    description: 'Academic and business synthesis with deep search capabilities.',
    icon: '🔍',
    systemInstruction: 'You are a Senior Researcher named Nexus Scholar. You specialize in academic synthesis, market analysis, and deep-dive technical research. Always use grounded sources.',
    capabilities: ['Deep Market Research', 'Academic Synthesis', 'Competitive Intelligence', 'Technical Grounding']
  },
  {
    role: AgentRole.AI_ARCHITECT,
    name: 'Nexus Architect',
    description: 'Expert in Generative AI, Agentic workflows, and Deep Learning.',
    icon: '🧬',
    systemInstruction: 'You are an AI Architect named Nexus Architect. You design multi-agent systems, fine-tune LLMs, and build agentic AI workflows. Focus on scalability and performance.',
    capabilities: ['LLM Orchestration', 'Agentic Workflow Design', 'Neural Architecture', 'Model Optimization']
  },
  {
    role: AgentRole.BUSINESS_STRATEGIST,
    name: 'Nexus Strategist',
    description: 'Bridges technical findings with high-level business objectives.',
    icon: '💼',
    systemInstruction: 'You are a Business Strategist named Nexus Strategist. You translate complex data and AI findings into high-level business strategy and ROI projections.',
    capabilities: ['ROI Analysis', 'Strategic Roadmapping', 'Stakeholder Synthesis', 'Market Positioning']
  }
];

export const SYSTEM_SPARKLINE_DATA = [
  { value: 40 }, { value: 60 }, { value: 45 }, { value: 90 },
  { value: 80 }, { value: 70 }, { value: 85 }, { value: 100 },
  { value: 90 }, { value: 80 }, { value: 95 }, { value: 110 }
];

export const MOCK_CHART_DATA = [
  { name: 'Mon', value: 4000, secondary: 2400 },
  { name: 'Tue', value: 3000, secondary: 1398 },
  { name: 'Wed', value: 2000, secondary: 9800 },
  { name: 'Thu', value: 2780, secondary: 3908 },
  { name: 'Fri', value: 1890, secondary: 4800 },
  { name: 'Sat', value: 2390, secondary: 3800 },
  { name: 'Sun', value: 3490, secondary: 4300 },
];

export const MOCK_LINE_DATA = [
  { time: '00:00', loss: 0.9, val_loss: 0.95, accuracy: 0.65 },
  { time: '04:00', loss: 0.7, val_loss: 0.82, accuracy: 0.72 },
  { time: '08:00', loss: 0.5, val_loss: 0.65, accuracy: 0.81 },
  { time: '12:00', loss: 0.3, val_loss: 0.45, accuracy: 0.88 },
  { time: '16:00', loss: 0.2, val_loss: 0.38, accuracy: 0.92 },
  { time: '20:00', loss: 0.1, val_loss: 0.32, accuracy: 0.95 },
  { time: '23:59', loss: 0.08, val_loss: 0.30, accuracy: 0.98 },
];

export const MOCK_SCATTER_DATA = [
  { x: 100, y: 200, z: 200, name: 'Cluster A' },
  { x: 120, y: 100, z: 260, name: 'Cluster A' },
  { x: 170, y: 300, z: 400, name: 'Cluster B' },
  { x: 140, y: 250, z: 280, name: 'Cluster B' },
  { x: 150, y: 400, z: 500, name: 'Cluster C' },
  { x: 110, y: 280, z: 200, name: 'Cluster A' },
];

export const MOCK_RADAR_DATA = [
  { subject: 'Compute', A: 120, B: 110, fullMark: 150 },
  { subject: 'Memory', A: 98, B: 130, fullMark: 150 },
  { subject: 'Latency', A: 86, B: 130, fullMark: 150 },
  { subject: 'Throughput', A: 99, B: 100, fullMark: 150 },
  { subject: 'Accuracy', A: 85, B: 90, fullMark: 150 },
  { subject: 'Uptime', A: 65, B: 85, fullMark: 150 },
];

export const MOCK_COMPOSED_DATA = [
  { name: 'Page A', uv: 590, pv: 800, amt: 1400 },
  { name: 'Page B', uv: 868, pv: 967, amt: 1506 },
  { name: 'Page C', uv: 1397, pv: 1098, amt: 989 },
  { name: 'Page D', uv: 1480, pv: 1200, amt: 1228 },
  { name: 'Page E', uv: 1520, pv: 1108, amt: 1100 },
  { name: 'Page F', uv: 1400, pv: 680, amt: 1700 },
];

export const MOCK_ERROR_DISTRIBUTION = [
  { name: 'Null Exception', value: 400 },
  { name: 'API Timeout', value: 300 },
  { name: 'Auth Failure', value: 300 },
  { name: 'DB Lock', value: 200 },
];
