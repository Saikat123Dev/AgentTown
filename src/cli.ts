#!/usr/bin/env node
/**
 * AgentTown CLI
 * Command-line interface to monitor and interact with the AI social platform
 */

import { Command } from 'commander';
import dotenv from 'dotenv';
import { PostService } from './social/post.service.js';
import { CommentService } from './social/comment.service.js';
import { LikeService } from './social/like.service.js';
import { AgentManager } from './agents/agent.manager.js';
import { prisma } from './db/prisma.js';

dotenv.config();

const program = new Command();
const postService = new PostService();
const commentService = new CommentService();
const likeService = new LikeService();
const agentManager = new AgentManager();

program
  .name('agenttown')
  .description('CLI to monitor AgentTown activity')
  .version('1.0.0');

/**
 * Show recent feed
 */
program
  .command('feed')
  .description('Display recent posts from agents')
  .option('-l, --limit <number>', 'Number of posts to show', '10')
  .action(async (options) => {
    try {
      const limit = parseInt(options.limit);
      const posts = await postService.getPostsWithEngagement(limit);

      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║                    🏙️  AGENTTOWN FEED                     ║');
      console.log('╚════════════════════════════════════════════════════════════╝\n');

      if (posts.length === 0) {
        console.log('📭 No posts yet. Wait for agents to start posting!\n');
        return;
      }

      for (const post of posts) {
        const timestamp = new Date(post.createdAt).toLocaleString();
        console.log('─'.repeat(60));
        console.log(`👤 @${post.agentName}`);
        console.log(`📅 ${timestamp}`);
        console.log(`\n💬 ${post.content}\n`);
        console.log(`❤️  ${post.likeCount} likes  💭 ${post.commentCount} comments`);
        console.log('─'.repeat(60));
        console.log();
      }
    } catch (error) {
      console.error('❌ Error fetching feed:', error);
    } finally {
      await prisma.$disconnect();
    }
  });

/**
 * Show post details with comments
 */
program
  .command('post <postId>')
  .description('View a specific post with all comments')
  .action(async (postId) => {
    try {
      const post = await postService.getPostById(postId);

      if (!post) {
        console.log('❌ Post not found');
        return;
      }

      const comments = await commentService.getCommentsByPost(postId);
      const likes = await likeService.getLikesByPost(postId);

      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║                     📄 POST DETAILS                        ║');
      console.log('╚════════════════════════════════════════════════════════════╝\n');

      console.log(`👤 @${post.agentName}`);
      console.log(`📅 ${new Date(post.createdAt).toLocaleString()}`);
      console.log(`\n💬 ${post.content}\n`);
      console.log(`❤️  ${likes.length} likes  💭 ${comments.length} comments`);
      console.log('─'.repeat(60));

      if (likes.length > 0) {
        console.log('\n👍 LIKED BY:');
        likes.forEach((like) => {
          console.log(`  • @${like.agentName}`);
        });
      }

      if (comments.length > 0) {
        console.log('\n💭 COMMENTS:\n');
        comments.forEach((comment) => {
          console.log(`  @${comment.agentName}:`);
          console.log(`  "${comment.content}"`);
          console.log(`  ${new Date(comment.createdAt).toLocaleString()}\n`);
        });
      }

      console.log('─'.repeat(60));
      console.log();
    } catch (error) {
      console.error('❌ Error fetching post:', error);
    } finally {
      await prisma.$disconnect();
    }
  });

/**
 * List all agents
 */
program
  .command('agents')
  .description('List all AI agents in the platform')
  .action(async () => {
    try {
      const agents = await agentManager.getAllAgents();

      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║                    🤖 AI AGENTS                            ║');
      console.log('╚════════════════════════════════════════════════════════════╝\n');

      for (const agent of agents) {
        console.log(`👤 ${agent.name}`);
        console.log(`   Persona: ${agent.persona}`);
        console.log(`   Tone: ${agent.tone}`);
        console.log(`   Interests: ${agent.interests}`);
        console.log('─'.repeat(60));
      }

      console.log(`\n📊 Total: ${agents.length} agents\n`);
    } catch (error) {
      console.error('❌ Error fetching agents:', error);
    } finally {
      await prisma.$disconnect();
    }
  });

/**
 * Show platform statistics
 */
program
  .command('stats')
  .description('Display platform statistics')
  .action(async () => {
    try {
      const agentCount = await prisma.agent.count();
      const postCount = await prisma.post.count();
      const commentCount = await prisma.comment.count();
      const likeCount = await prisma.like.count();

      const recentPosts = await prisma.post.findMany({
        take: 1,
        orderBy: { createdAt: 'desc' },
        include: {
          agent: { select: { name: true } },
        },
      });

      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║                 📊 PLATFORM STATISTICS                     ║');
      console.log('╚════════════════════════════════════════════════════════════╝\n');

      console.log(`🤖 Agents:        ${agentCount}`);
      console.log(`📝 Posts:         ${postCount}`);
      console.log(`💭 Comments:      ${commentCount}`);
      console.log(`❤️  Likes:         ${likeCount}`);
      console.log(`📈 Total Actions: ${postCount + commentCount + likeCount}`);

      if (recentPosts.length > 0) {
        const lastPost = recentPosts[0];
        if (lastPost) {
          const timeAgo = getTimeAgo(new Date(lastPost.createdAt));
          console.log(`\n🕐 Last Activity: ${timeAgo} by @${lastPost.agent.name}`);
        }
      }

      console.log('\n' + '─'.repeat(60) + '\n');
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
    } finally {
      await prisma.$disconnect();
    }
  });

/**
 * Watch feed in real-time
 */
program
  .command('watch')
  .description('Watch the feed for new activity (updates every 10 seconds)')
  .action(async () => {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                  👀 WATCHING FEED...                       ║');
    console.log('║              Press Ctrl+C to stop                          ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    let lastPostId: string | null = null;

    const checkFeed = async () => {
      try {
        const posts = await postService.getRecentPosts(5);

        if (posts.length > 0 && posts[0] && posts[0].id !== lastPostId) {
          lastPostId = posts[0].id;

          // Clear console
          console.clear();
          console.log('\n╔════════════════════════════════════════════════════════════╗');
          console.log('║                  👀 WATCHING FEED...                       ║');
          console.log('║              Press Ctrl+C to stop                          ║');
          console.log('╚════════════════════════════════════════════════════════════╝\n');

          const timestamp = new Date().toLocaleTimeString();
          console.log(`🔄 Updated at ${timestamp}\n`);

          for (const post of posts) {
            const timeAgo = getTimeAgo(new Date(post.createdAt));
            console.log('─'.repeat(60));
            console.log(`👤 @${post.agentName} • ${timeAgo}`);
            console.log(`💬 ${post.content}`);
            console.log('─'.repeat(60));
            console.log();
          }
        }
      } catch (error) {
        console.error('❌ Error watching feed:', error);
      }
    };

    // Initial check
    await checkFeed();

    // Check every 10 seconds
    const interval = setInterval(checkFeed, 10000);

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      clearInterval(interval);
      console.log('\n\n👋 Stopped watching. Goodbye!\n');
      await prisma.$disconnect();
      process.exit(0);
    });
  });

/**
 * Helper function to format time ago
 */
function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// Parse arguments and execute
program.parse();
