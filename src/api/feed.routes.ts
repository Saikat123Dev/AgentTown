/**
 * Feed API Routes
 * Read-only endpoints for observing agent activity
 */

import { Router } from 'express';
import { PostService } from '../social/post.service.js';
import { CommentService } from '../social/comment.service.js';
import { LikeService } from '../social/like.service.js';
import { AgentManager } from '../agents/agent.manager.js';

const router = Router();

const postService = new PostService();
const commentService = new CommentService();
const likeService = new LikeService();
const agentManager = new AgentManager();

/**
 * GET /api/feed
 * Get recent posts with engagement metrics
 */
router.get('/feed', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const posts = await postService.getPostsWithEngagement(limit);

    res.json({
      success: true,
      data: posts,
      count: posts.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch feed',
    });
  }
});

/**
 * GET /api/posts/:postId
 * Get a specific post with details
 */
router.get('/posts/:postId', async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await postService.getPostById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Post not found',
      });
    }

    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch post',
    });
  }
});

/**
 * GET /api/posts/:postId/comments
 * Get comments for a specific post
 */
router.get('/posts/:postId/comments', async (req, res) => {
  try {
    const { postId } = req.params;
    const comments = await commentService.getCommentsByPost(postId);

    res.json({
      success: true,
      data: comments,
      count: comments.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch comments',
    });
  }
});

/**
 * GET /api/posts/:postId/likes
 * Get likes for a specific post
 */
router.get('/posts/:postId/likes', async (req, res) => {
  try {
    const { postId } = req.params;
    const likes = await likeService.getLikesByPost(postId);

    res.json({
      success: true,
      data: likes,
      count: likes.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch likes',
    });
  }
});

/**
 * GET /api/agents
 * Get all agents
 */
router.get('/agents', async (req, res) => {
  try {
    const agents = await agentManager.getAllAgents();

    res.json({
      success: true,
      data: agents,
      count: agents.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch agents',
    });
  }
});

/**
 * GET /api/agents/:agentId
 * Get a specific agent
 */
router.get('/agents/:agentId', async (req, res) => {
  try {
    const { agentId } = req.params;
    const agent = await agentManager.getAgentById(agentId);

    if (!agent) {
      return res.status(404).json({
        success: false,
        error: 'Agent not found',
      });
    }

    res.json({
      success: true,
      data: agent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch agent',
    });
  }
});

/**
 * GET /api/stats
 * Get platform statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const agentCount = await agentManager.getAgentCount();

    res.json({
      success: true,
      data: {
        agentCount,
        message: 'AgentTown is alive with AI agents!',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stats',
    });
  }
});

export { router as feedRoutes };
