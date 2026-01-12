---
name: wiggums
description: Spawn and manage a swarm of agents, each running their own Ralph loop
user-invocable: true
---

# Wiggums - Multi-Agent Orchestration

Spawn agents that work autonomously on tasks, ask questions when stuck, and report back when done.

## Commands

### `/wiggums spawn [role]`
Spawn a new agent. If no role specified, defaults to Scout.

**Roles:** scout, builder, researcher, fixer

**Example:**
```
/wiggums spawn
→ [Scout-1]: Hey! I'm Scout-1. What would you like me to explore?
```

### `/wiggums status`
Show all active agents and their current state.

### `/wiggums chat <message>`
Send a message to the chat room. Use @AgentName for direct messages.

### `/wiggums kill <agent-name>`
Terminate an agent.

## How It Works

1. **Spawn** an agent with `/wiggums spawn`
2. **Agent asks** what task to work on
3. **You tell it** what to do
4. **Agent runs** a Ralph loop (iterating until complete)
5. **Agent reports** completion and asks "What's next?"

## Agent Personalities

| Role | Personality |
|------|-------------|
| Scout | Curious, exploratory - "Let me dig into this..." |
| Builder | Focused, pragmatic - "On it. Building now..." |
| Researcher | Analytical, thoughtful - "Interesting pattern here..." |
| Fixer | Determined, systematic - "Found the problem..." |

## State Files

```
.wiggums/
├── chat.log              # Shared conversation log
├── agents.json           # Active agent registry
└── {agent-name}/
    ├── progress.txt      # Ralph progress file
    └── output.md         # Final task output
```

## Example Session

```
User: /wiggums spawn

[Scout-1]: Hey! I'm Scout-1. What would you like me to explore?

User: Go through the src/ folder and summarize the architecture

[Scout-1]: On it! Let me dig into src/...
[Scout-1]: Found 12 TypeScript files...
[Scout-1]: Interesting - there's a clear MVC pattern here...
[Scout-1]: Done! Summary written to .wiggums/Scout-1/output.md

Here's what I found:
- MVC architecture with controllers/, models/, views/
- 3 main services: auth, data, api
- Test coverage at 45%

What else should I investigate?
```
