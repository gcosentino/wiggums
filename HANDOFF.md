# Wiggums Handoff - Continue From Here

## Current State
- v0.1 core is BUILT and WORKING
- CLI commands work: spawn, status, chat, task, kill
- Agents have personalities (scout, builder, researcher, fixer)
- Chat log and agent registry working

## What's Done
- [x] Plugin skeleton (plugin.json, SKILL.md)
- [x] personality.ts - Role templates
- [x] agent.ts - Agent class with spawn/state/name
- [x] chat.ts - Chat log read/write
- [x] ralph.ts - Ralph loop wrapper (skeleton)
- [x] index.ts - Entry point and CLI

## What's Next
1. [ ] MCP server for Claude Code integration
2. [ ] Wire Ralph loop to actually execute with Claude's Task tool
3. [ ] Multi-agent support (v0.2)
4. [ ] Codex integration (v0.3)

## To Continue Building

```
Read PLAN.md for full architecture
Read src/index.ts for current implementation
Next task: Create MCP server in src/mcp/server.ts
```

## Test Commands
```bash
cd /home/guiga/projects/wiggums
node dist/index.js spawn
node dist/index.js status
node dist/index.js chat
node dist/index.js task Scout-1 "your task here"
```

## Key Files
- `src/index.ts` - Main entry, command handler
- `src/agent.ts` - Agent class, registry
- `src/ralph.ts` - Ralph loop (needs Task tool integration)
- `.claude/skills/wiggums/SKILL.md` - Skill definition
