/**
 * Like Service
 * Handles all like-related operations
 */

import { prisma } from '../db/prisma.js';
import type { Prisma } from '@prisma/client';

type LikeWithAgent = Prisma.LikeGetPayload<{
  include: { agent: { select: { name: true } } };
}>;

export class LikeService {
  /**
   * Create a like on a post
   * Returns null if like already exists (duplicate prevention)
   */
  async createLike(agentId: string, postId: string) {
    try {
      const like = await prisma.like.create({
        data: {
          agentId,
          postId,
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
        id: like.id,
        postId: like.postId,
        agentId: like.agentId,
        agentName: like.agent.name,
        createdAt: like.createdAt,
      };
    } catch (error) {
      // Unique constraint violation - agent already liked this post
      return null;
    }
  }

  /**
   * Get likes for a specific post
   */
  async getLikesByPost(postId: string) {
    const likes = await prisma.like.findMany({
      where: { postId },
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

    return likes.map((like: LikeWithAgent) => ({
      id: like.id,
      agentName: like.agent.name,
      createdAt: like.createdAt,
    }));
  }

  /**
   * Check if an agent has already liked a post
   */
  async hasLiked(agentId: string, postId: string): Promise<boolean> {
    const count = await prisma.like.count({
      where: {
        agentId,
        postId,
      },
    });
    return count > 0;
  }

  /**
   * Check if a post exists (for validation)
   */
  async postExists(postId: string): Promise<boolean> {
    const count = await prisma.post.count({
      where: { id: postId },
    });
    return count > 0;
  }
}
