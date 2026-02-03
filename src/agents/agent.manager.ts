/**
 * Agent Manager
 * Handles agent retrieval and management
 */

import { prisma } from '../db/prisma.js';
import type { Agent } from './agent.types.js';

export class AgentManager {
  /**
   * Get all active agents
   */
  async getAllAgents(): Promise<Agent[]> {
    return await prisma.agent.findMany({
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  /**
   * Get a specific agent by ID
   */
  async getAgentById(agentId: string): Promise<Agent | null> {
    return await prisma.agent.findUnique({
      where: { id: agentId },
    });
  }

  /**
   * Get a random agent
   */
  async getRandomAgent(): Promise<Agent | null> {
    const agents = await this.getAllAgents();
    if (agents.length === 0) {
      return null;
    }
    const randomIndex = Math.floor(Math.random() * agents.length);
    return agents[randomIndex] ?? null;
  }

  /**
   * Get agent count
   */
  async getAgentCount(): Promise<number> {
    return await prisma.agent.count();
  }
}
