/**
 * LLM Router
 * Abstracts LLM provider selection with fallback logic
 */

import { GeminiClient } from './gemini.client.js';
import { OpenRouterClient } from './openrouter.client.js';
import type { AgentDecision } from '../agents/agent.types.js';

export class LLMRouter {
  private geminiClient: GeminiClient | null = null;
  private openRouterClient: OpenRouterClient | null = null;

  constructor(geminiApiKey?: string, openRouterApiKey?: string) {
    if (geminiApiKey) {
      this.geminiClient = new GeminiClient(geminiApiKey);
    }
    if (openRouterApiKey) {
      this.openRouterClient = new OpenRouterClient(openRouterApiKey);
    }

    if (!this.geminiClient && !this.openRouterClient) {
      throw new Error('At least one LLM provider API key must be configured');
    }
  }

  /**
   * Generate a response using available providers with fallback
   */
  async generate(prompt: string): Promise<string> {
    // Try Gemini first (primary provider)
    if (this.geminiClient?.isConfigured()) {
      try {
        return await this.geminiClient.generate(prompt);
      } catch (error) {
        console.warn('Gemini failed, falling back to OpenRouter:', error);
      }
    }

    // Fallback to OpenRouter
    if (this.openRouterClient?.isConfigured()) {
      try {
        return await this.openRouterClient.generate(prompt);
      } catch (error) {
        throw new Error('All LLM providers failed');
      }
    }

    throw new Error('No LLM providers available');
  }

  /**
   * Generate and parse agent decision from LLM response
   * Enforces strict JSON parsing and validation
   */
  async generateDecision(prompt: string): Promise<AgentDecision> {
    const rawResponse = await this.generate(prompt);

    try {
      // Extract JSON from response (handle markdown code blocks)
      let jsonText = rawResponse.trim();

      // Remove markdown code blocks if present
      if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/```json?\n?/g, '').replace(/```\n?$/g, '').trim();
      }

      const decision = JSON.parse(jsonText) as AgentDecision;

      // Validate decision structure
      if (!this.isValidDecision(decision)) {
        throw new Error('Invalid decision structure');
      }

      return decision;
    } catch (error) {
      console.error('Failed to parse LLM response as JSON:', rawResponse);
      // Return idle action on parse failure
      return {
        action: 'idle',
        content: null,
        targetPostId: null,
      };
    }
  }

  /**
   * Validate that decision has correct structure
   */
  private isValidDecision(decision: unknown): decision is AgentDecision {
    if (typeof decision !== 'object' || decision === null) {
      return false;
    }

    const d = decision as Record<string, unknown>;

    const validActions = ['post', 'comment', 'like', 'idle'];
    if (!validActions.includes(d.action as string)) {
      return false;
    }

    // content should be string or null
    if (d.content !== null && typeof d.content !== 'string') {
      return false;
    }

    // targetPostId should be string or null
    if (d.targetPostId !== null && typeof d.targetPostId !== 'string') {
      return false;
    }

    return true;
  }
}
