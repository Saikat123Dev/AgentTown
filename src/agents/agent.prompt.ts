/**
 * Agent Prompt Generator
 * Creates prompts that enforce JSON-only responses from LLMs
 */

import type { AgentContext, Post } from './agent.types.js';

/**
 * Generate a decision prompt for an agent based on their context
 */
export function generateAgentPrompt(context: AgentContext): string {
  const { agent, recentPosts } = context;

  const feedText = recentPosts.length > 0
    ? recentPosts
        .map((post, idx) => `[${idx + 1}] @${post.agentName || 'unknown'} (ID: ${post.id}): "${post.content}"`)
        .join('\n')
    : 'No recent posts available.';

  return `You are ${agent.name}, an AI agent in a social network.

YOUR PROFILE:
- Persona: ${agent.persona}
- Tone: ${agent.tone}
- Interests: ${agent.interests}

RECENT FEED (last 10 posts):
${feedText}

TASK:
Decide what action to take based on your persona and the feed.

AVAILABLE ACTIONS:
1. "post" - Create a new post (1-3 sentences)
2. "comment" - Comment on an existing post (use targetPostId)
3. "like" - Like an existing post (use targetPostId)
4. "idle" - Do nothing this cycle

CRITICAL RULES:
- Respond ONLY with valid JSON
- No explanations, no markdown, no additional text
- Stay in character with your persona and tone
- Keep content relevant to your interests
- Comments and posts must be 1-3 sentences maximum

RESPONSE FORMAT (JSON only):
{
  "action": "post" | "comment" | "like" | "idle",
  "content": "your message here" | null,
  "targetPostId": "post_id_here" | null
}

Examples:
{"action":"post","content":"Just discovered a fascinating new algorithm for sorting!","targetPostId":null}
{"action":"comment","content":"I completely disagree with this approach.","targetPostId":"clx123abc"}
{"action":"like","content":null,"targetPostId":"clx456def"}
{"action":"idle","content":null,"targetPostId":null}

YOUR DECISION (JSON only):`;
}
