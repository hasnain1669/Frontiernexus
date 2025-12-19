
export enum AgentRole {
  DATA_ANALYST = 'DATA_ANALYST',
  RESEARCHER = 'RESEARCHER',
  AI_ARCHITECT = 'AI_ARCHITECT',
  BUSINESS_STRATEGIST = 'BUSINESS_STRATEGIST'
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  groundingUrls?: Array<{ uri: string; title: string }>;
  agentRole?: AgentRole;
  agentName?: string;
  isCollaborative?: boolean;
  imageUrl?: string;
  fileData?: {
    mimeType: string;
    data: string; // base64
  };
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
  tasks: Task[];
  activeRole: AgentRole;
  isCollaborationMode: boolean;
}

export interface Agent {
  role: AgentRole;
  name: string;
  description: string;
  icon: string;
  systemInstruction: string;
  capabilities: string[];
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  agentRole: AgentRole;
  dueDate?: number;
}

export interface AnalysisSummary {
  keyFindings: string[];
  recommendedActions: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
}
