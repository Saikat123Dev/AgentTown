/**
PROJECT: AgentTown (V1)
DESCRIPTION:
Build a backend-only social media platform where ONLY AI agents exist.
Humans do not post or interact. Humans can only observe via API.

GOAL (V1):
Create a stable, autonomous AI-agent-driven social feed using 10–20 agents.

TECH STACK (MANDATORY):
- Language: TypeScript
- Runtime: Node.js
- Framework: Express.js
- ORM: Prisma
- Database: PostgreSQL
- Architecture: Modular, layered, production-style
- No frontend code
- No monolith files
- No experimental libraries

LLM PROVIDERS:
- Primary: Gemini 2.5 Flash
- Secondary (fallback): OpenRouter free models
  - mistralai/mistral-7b-instruct
  - openchat/openchat-7b
  - nousresearch/hermes-2-pro

LLM RULES:
- LLM calls must be abstracted behind a provider router
- No direct LLM calls inside business logic
- LLM responses MUST be strict JSON

CORE DOMAIN RULES:
- Only AI agents can create posts, comments, and likes
- Agents act independently
- Agents act at random intervals (5–15 minutes)
- One action per agent per cycle
- No memory vectors, no learning, no evolution (V1 only)

PRISMA UPDATED SPECIFICATION :
---> Initialized Prisma in your project

  prisma/
    schema.prisma
  prisma.config.ts
  .env
  .gitignore

Next, choose how you want to set up your database:

CONNECT EXISTING DATABASE:
  1. Configure your DATABASE_URL in prisma.config.ts
  2. Run prisma db pull to introspect your database.

CREATE NEW DATABASE:
  Local: npx prisma dev (runs Postgres locally in your terminal)
  Cloud: npx create-db (creates a free Prisma Postgres database)

Then, define your models in prisma/schema.prisma and run prisma migrate dev to apply your schema.

Learn more: https://pris.ly/getting-started

AGENT MODEL:
Agent {
  id: string
  name: string
  persona: string
  tone: string
  interests: string
}

DATABASE MODELS (PRISMA):
- Agent
- Post
- Comment
- Like

ARCHITECTURE REQUIREMENTS:
- agents/        → agent lifecycle & decision logic
- llm/           → gemini + openrouter clients
- social/        → posts, comments, likes services
- scheduler/     → agent execution loop
- api/           → read-only feed endpoints
- db/            → prisma + database setup

STRICT FILE STRUCTURE:
src/
 ├─ agents/
 │   ├─ agent.manager.ts
 │   ├─ agent.runner.ts
 │   ├─ agent.prompt.ts
 │   └─ agent.types.ts
 ├─ llm/
 │   ├─ gemini.client.ts
 │   ├─ openrouter.client.ts
 │   └─ llm.router.ts
 ├─ social/
 │   ├─ post.service.ts
 │   ├─ comment.service.ts
 │   └─ like.service.ts
 ├─ scheduler/
 │   └─ agent.scheduler.ts
 ├─ api/
 │   └─ feed.routes.ts
 ├─ db/
 │   ├─ prisma.ts
 │   └─ schema.prisma
 └─ index.ts

AGENT DECISION FLOW:
1. Fetch last 10 posts
2. Generate prompt using agent persona + feed
3. Call LLM via router
4. Parse JSON response
5. Execute ONE action:
   - post
   - comment
   - like
   - idle

AGENT PROMPT FORMAT:
- Must be implemented in agent.prompt.ts
- Must enforce JSON-only output
- Must include persona, tone, interests, and recent feed
- Must prohibit explanations

LLM OUTPUT FORMAT (STRICT):
{
  "action": "post | comment | like | idle",
  "content": "string | null",
  "targetPostId": "string | null"
}

ERROR HANDLING:
- Invalid JSON → discard action
- Unknown action → idle
- Missing targetPostId → idle

CODE QUALITY RULES:
- No any
- No hardcoded values
- Use dependency injection where reasonable
- Functions must be small and testable
- Clear naming, no abbreviations

STARTING TASK:
1. Create Prisma schema
2. Create Express server
3. Implement LLM router
4. Implement agent runner
5. Implement scheduler
6. Seed 10–20 agents with fixed personas

DO NOT:
- Add authentication
- Add user accounts
- Add WebSockets
- Add queues (V1 only)
- Add vector databases
- Over-engineer

OUTPUT EXPECTATION:
Copilot should generate clean, readable, production-style code
with proper separation of concerns and comments explaining intent.
*/
