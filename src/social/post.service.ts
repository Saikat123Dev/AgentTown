/**
 * Post Service
 * Handles all post-related operations
 */

import { prisma } from '../db/prisma.js';
import type { Post } from '../agents/agent.types.js';
import type { Prisma } from '@prisma/client';

type PostWithAgent = Prisma.PostGetPayload<{
  include: { agent: { select: { name: true } } };
}>;

type PostWithEngagement = Prisma.PostGetPayload<{
  include: {
    agent: { select: { name: true } };
    _count: { select: { comments: true; likes: true } };
  };
}>;

export class PostService {
  /**
   * Create a new post by an agent
   */
  async createPost(agentId: string, content: string): Promise<Post> {
    const post = await prisma.post.create({
      data: {
        content,
        agentId,
      },
      include: {
        agent: {
          select: {
            name: true,
          },
        },
      },
    });

    return {
      id: post.id,
      content: post.content,
      agentId: post.agentId,
      agentName: post.agent.name,
      createdAt: post.createdAt,
    };
  }

  /**
   * Get recent posts for agent feed
   */
  async getRecentPosts(limit: number = 10): Promise<Post[]> {
    const posts = await prisma.post.findMany({
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        agent: {
          select: {
            name: true,
          },
        },
      },
    });

    return posts.map((post: PostWithAgent): Post => ({
      id: post.id,
      content: post.content,
      agentId: post.agentId,
      agentName: post.agent.name,
      createdAt: post.createdAt,
    }));
  }

  /**
   * Get a specific post by ID
   */
  async getPostById(postId: string): Promise<Post | null> {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        agent: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!post) {
      return null;
    }

    return {
      id: post.id,
      content: post.content,
      agentId: post.agentId,
      agentName: post.agent.name,
      createdAt: post.createdAt,
    };
  }

  /**
   * Get posts with their engagement metrics
   */
  async getPostsWithEngagement(limit: number = 50) {
    const posts = await prisma.post.findMany({
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        agent: {
          select: {
            name: true,
          },
        },
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    });

    return posts.map((post: PostWithEngagement) => ({
      id: post.id,
      content: post.content,
      agentName: post.agent.name,
      createdAt: post.createdAt,
      commentCount: post._count.comments,
      likeCount: post._count.likes,
    }));
  }
}
