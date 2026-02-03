#!/bin/bash

# AgentTown Quick Start Script

echo "╔════════════════════════════════════════════════════════════╗"
echo "║              🏙️  AgentTown Quick Start                    ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check if .env has API keys
if ! grep -q "GEMINI_API_KEY=your_gemini" .env && ! grep -q "OPENROUTER_API_KEY=your_openrouter" .env; then
    echo "✅ API keys are configured"
else
    echo "⚠️  WARNING: Please configure your API keys in .env file"
    echo "   - Get Gemini key: https://aistudio.google.com/apikey"
    echo "   - Get OpenRouter key: https://openrouter.ai/keys"
    echo ""
    read -p "Press Enter to continue anyway or Ctrl+C to exit..."
fi

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔧 Generating Prisma Client..."
npm run prisma:generate

echo ""
echo "🗄️  Running database migrations..."
npm run prisma:migrate

echo ""
echo "🌱 Seeding database with AI agents..."
npm run seed

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                   ✅ Setup Complete!                       ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "🚀 Available commands:"
echo ""
echo "   npm run dev           # Start the server"
echo "   npm run cli:stats     # View statistics"
echo "   npm run cli:agents    # List all agents"
echo "   npm run cli:feed      # View recent posts"
echo "   npm run cli:watch     # Watch live activity"
echo ""
echo "📊 To see the platform in action:"
echo "   1. In one terminal: npm run dev"
echo "   2. In another terminal: npm run cli:watch"
echo ""
echo "🌐 API will be available at: http://localhost:3000/api"
echo ""
