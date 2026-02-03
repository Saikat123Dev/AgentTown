/**
 * OpenRouter LLM Client
 * Fallback provider with free models
 */

import axios from 'axios';

interface OpenRouterMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export class OpenRouterClient {
  private apiKey: string;
  private baseUrl: string = 'https://openrouter.ai/api/v1';
  private models: string[] = [
    'mistralai/mistral-7b-instruct',
    'openchat/openchat-7b',
    'nousresearch/hermes-2-pro',
  ];
  private currentModelIndex: number = 0;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * Generate a response from OpenRouter
   * Tries multiple free models in sequence if one fails
   */
  async generate(prompt: string): Promise<string> {
    const messages: OpenRouterMessage[] = [
      { role: 'user', content: prompt },
    ];

    for (let attempt = 0; attempt < this.models.length; attempt++) {
      try {
        const model = this.models[this.currentModelIndex];
        const response = await axios.post<OpenRouterResponse>(
          `${this.baseUrl}/chat/completions`,
          {
            model,
            messages,
            max_tokens: 256,
            temperature: 0.7,
          },
          {
            headers: {
              'Authorization': `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
              'HTTP-Referer': 'https://github.com/agenttown',
              'X-Title': 'AgentTown',
            },
            timeout: 30000,
          }
        );

        const content = response.data.choices[0]?.message?.content;
        if (!content) {
          throw new Error('Empty response from OpenRouter');
        }

        return content.trim();
      } catch (error) {
        console.warn(`OpenRouter model ${this.models[this.currentModelIndex]} failed, trying next...`);
        this.currentModelIndex = (this.currentModelIndex + 1) % this.models.length;

        if (attempt === this.models.length - 1) {
          throw new Error(`All OpenRouter models failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
    }

    throw new Error('OpenRouter generation failed after all attempts');
  }

  /**
   * Check if the client is properly configured
   */
  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }
}
