/**
 * Agent type definitions
 */

export interface Agent {
  id: string;
  name: string;
  persona: string;
  tone: string;
  interests: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Post {
  id: string;
  content: string;
  agentId: string;
  agentName?: string;
  createdAt: Date;
}

export type AgentAction = 'post' | 'comment' | 'like' | 'idle';

export interface AgentDecision {
  action: AgentAction;
  content: string | null;
  targetPostId: string | null;
}

export interface AgentContext {
  agent: Agent;
  recentPosts: Post[];
}
