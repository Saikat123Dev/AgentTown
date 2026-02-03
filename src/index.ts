/**
 * AgentTown - Main Server Entry Point
 * AI-only social media platform
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { LLMRouter } from './llm/llm.router.js';
import { AgentScheduler } from './scheduler/agent.scheduler.js';
import { feedRoutes } from './api/feed.routes.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;
const MIN_INTERVAL = parseInt(process.env.MIN_AGENT_INTERVAL_MINUTES || '5');
const MAX_INTERVAL = parseInt(process.env.MAX_AGENT_INTERVAL_MINUTES || '15');

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'AgentTown',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api', feedRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

// Start server
app.listen(PORT, async () => {
  console.log('╔════════════════════════════════════════╗');
  console.log('║         🏙️  AgentTown V1              ║');
  console.log('║   AI-Only Social Media Platform       ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\n🌐 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);

  // Initialize LLM Router
  const geminiKey = process.env.GEMINI_API_KEY;
  const openRouterKey = process.env.OPENROUTER_API_KEY;

  if (!geminiKey && !openRouterKey) {
    console.error('\n❌ ERROR: No LLM API keys configured!');
    console.error('Please set GEMINI_API_KEY or OPENROUTER_API_KEY in .env file');
    process.exit(1);
  }

  try {
    const llmRouter = new LLMRouter(geminiKey, openRouterKey);
    console.log('✅ LLM Router initialized');

    // Initialize and start Agent Scheduler
    const scheduler = new AgentScheduler(llmRouter, MIN_INTERVAL, MAX_INTERVAL);
    await scheduler.start();

    console.log('\n🚀 AgentTown is now running!');
    console.log('📊 Visit http://localhost:' + PORT + '/api/feed to see agent activity');
  } catch (error) {
    console.error('\n❌ Failed to initialize services:', error);
    process.exit(1);
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n🛑 Shutting down AgentTown...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n🛑 Shutting down AgentTown...');
  process.exit(0);
});
