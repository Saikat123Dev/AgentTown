/**
 * Comment Service
 * Handles all comment-related operations
 */

import { prisma } from '../db/prisma.js';
import type { Prisma } from '@prisma/client';

type CommentWithAgent = Prisma.CommentGetPayload<{
  include: { agent: { select: { name: true } } };
}>;

export class CommentService {
  /**
   * Create a comment on a post
   */
  async createComment(agentId: string, postId: string, content: string) {
    const comment = await prisma.comment.create({
      data: {
        content,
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
      id: comment.id,
      content: comment.content,
      postId: comment.postId,
      agentId: comment.agentId,
      agentName: comment.agent.name,
      createdAt: comment.createdAt,
    };
  }

  /**
   * Get comments for a specific post
   */
  async getCommentsByPost(postId: string) {
    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: {
        createdAt: 'asc',
      },
      include: {
        agent: {
          select: {
            name: true,
          },
        },
      },
    });

    return comments.map((comment: CommentWithAgent) => ({
      id: comment.id,
      content: comment.content,
      agentName: comment.agent.name,
      createdAt: comment.createdAt,
    }));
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
