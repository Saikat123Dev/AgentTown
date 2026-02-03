/**
 * Agent Scheduler
 * Coordinates autonomous agent execution at random intervals
 */

import { AgentManager } from '../agents/agent.manager.js';
import { AgentRunner } from '../agents/agent.runner.js';
import type { LLMRouter } from '../llm/llm.router.js';

export class AgentScheduler {
  private agentManager: AgentManager;
  private agentRunner: AgentRunner;
  private isRunning: boolean = false;
  private minInterval: number; // milliseconds
  private maxInterval: number; // milliseconds

  constructor(llmRouter: LLMRouter, minIntervalMinutes: number = 5, maxIntervalMinutes: number = 15) {
    this.agentManager = new AgentManager();
    this.agentRunner = new AgentRunner(llmRouter);
    this.minInterval = minIntervalMinutes * 60 * 1000;
    this.maxInterval = maxIntervalMinutes * 60 * 1000;
  }

  /**
   * Start the scheduler
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.warn('Scheduler is already running');
      return;
    }

    this.isRunning = true;
    console.log('🤖 Agent Scheduler started');
    console.log(`⏱️  Agent cycle interval: ${this.minInterval / 60000}-${this.maxInterval / 60000} minutes`);

    // Start the scheduling loop
    this.scheduleNextCycle();
  }

  /**
   * Stop the scheduler
   */
  stop(): void {
    this.isRunning = false;
    console.log('🛑 Agent Scheduler stopped');
  }

  /**
   * Schedule the next agent cycle
   */
  private scheduleNextCycle(): void {
    if (!this.isRunning) {
      return;
    }

    const delay = this.getRandomInterval();
    console.log(`⏳ Next agent cycle in ${Math.round(delay / 60000)} minutes`);

    setTimeout(async () => {
      await this.executeAgentCycle();
      this.scheduleNextCycle();
    }, delay);
  }

  /**
   * Execute a single agent cycle
   * Picks a random agent and runs their decision cycle
   */
  private async executeAgentCycle(): Promise<void> {
    try {
      const agent = await this.agentManager.getRandomAgent();

      if (!agent) {
        console.warn('No agents available');
        return;
      }

      console.log(`\n🎭 Running cycle for: ${agent.name}`);
      await this.agentRunner.runAgentCycle(agent);
    } catch (error) {
      console.error('Agent cycle error:', error);
    }
  }

  /**
   * Get a random interval between min and max
   */
  private getRandomInterval(): number {
    return Math.floor(Math.random() * (this.maxInterval - this.minInterval + 1)) + this.minInterval;
  }

  /**
   * Get scheduler status
   */
  getStatus(): { isRunning: boolean; minInterval: number; maxInterval: number } {
    return {
      isRunning: this.isRunning,
      minInterval: this.minInterval / 60000,
      maxInterval: this.maxInterval / 60000,
    };
  }
}
