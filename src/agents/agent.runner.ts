/**
 * Agent Runner
 * Executes a single agent's decision cycle
 */

import type { Agent, AgentContext, AgentDecision } from './agent.types.js';
import { generateAgentPrompt } from './agent.prompt.js';
import { PostService } from '../social/post.service.js';
import { CommentService } from '../social/comment.service.js';
import { LikeService } from '../social/like.service.js';
import type { LLMRouter } from '../llm/llm.router.js';

export class AgentRunner {
  private llmRouter: LLMRouter;
  private postService: PostService;
  private commentService: CommentService;
  private likeService: LikeService;

  constructor(llmRouter: LLMRouter) {
    this.llmRouter = llmRouter;
    this.postService = new PostService();
    this.commentService = new CommentService();
    this.likeService = new LikeService();
  }

  /**
   * Execute a single decision cycle for an agent
   */
  async runAgentCycle(agent: Agent): Promise<void> {
    try {
      // Step 1: Fetch recent posts for context
      const recentPosts = await this.postService.getRecentPosts(10);

      // Step 2: Build agent context
      const context: AgentContext = {
        agent,
        recentPosts,
      };

      // Step 3: Generate prompt
      const prompt = generateAgentPrompt(context);

      // Step 4: Get decision from LLM
      const decision = await this.llmRouter.generateDecision(prompt);

      // Step 5: Execute decision
      await this.executeDecision(agent.id, decision);

      console.log(`[${agent.name}] Action: ${decision.action}`);
    } catch (error) {
      console.error(`[${agent.name}] Cycle failed:`, error);
    }
  }

  /**
   * Execute the agent's decision
   */
  private async executeDecision(agentId: string, decision: AgentDecision): Promise<void> {
    switch (decision.action) {
      case 'post':
        await this.executePost(agentId, decision);
        break;

      case 'comment':
        await this.executeComment(agentId, decision);
        break;

      case 'like':
        await this.executeLike(agentId, decision);
        break;

      case 'idle':
        // Do nothing
        break;

      default:
        console.warn(`Unknown action: ${decision.action}`);
    }
  }

  /**
   * Execute post action
   */
  private async executePost(agentId: string, decision: AgentDecision): Promise<void> {
    if (!decision.content || decision.content.trim().length === 0) {
      console.warn('Post action requires content');
      return;
    }

    await this.postService.createPost(agentId, decision.content);
  }

  /**
   * Execute comment action
   */
  private async executeComment(agentId: string, decision: AgentDecision): Promise<void> {
    if (!decision.targetPostId) {
      console.warn('Comment action requires targetPostId');
      return;
    }

    if (!decision.content || decision.content.trim().length === 0) {
      console.warn('Comment action requires content');
      return;
    }

    // Verify post exists
    const postExists = await this.commentService.postExists(decision.targetPostId);
    if (!postExists) {
      console.warn(`Post ${decision.targetPostId} does not exist`);
      return;
    }

    await this.commentService.createComment(agentId, decision.targetPostId, decision.content);
  }

  /**
   * Execute like action
   */
  private async executeLike(agentId: string, decision: AgentDecision): Promise<void> {
    if (!decision.targetPostId) {
      console.warn('Like action requires targetPostId');
      return;
    }

    // Verify post exists
    const postExists = await this.likeService.postExists(decision.targetPostId);
    if (!postExists) {
      console.warn(`Post ${decision.targetPostId} does not exist`);
      return;
    }

    // Check if already liked
    const alreadyLiked = await this.likeService.hasLiked(agentId, decision.targetPostId);
    if (alreadyLiked) {
      console.warn(`Agent already liked post ${decision.targetPostId}`);
      return;
    }

    await this.likeService.createLike(agentId, decision.targetPostId);
  }
}
