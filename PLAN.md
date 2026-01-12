# Wiggums - Multi-Agent Orchestration with Ralph Loops

## Vision
A Claude Code plugin that runs multiple agents in parallel, each in their own Ralph loop, with a chat room interface where you can communicate with agents directly and a kanban board showing task progress.

---

## What We're Reusing from Continuous-Claude-v3

### Direct Copy (Adapt as needed)
| Component | Source | Purpose |
|-----------|--------|---------|
| **Maestro agent** | `.claude/agents/maestro.md` | Orchestration patterns (hierarchical, swarm, pipeline) |
| **Kraken agent** | `.claude/agents/kraken.md` | TDD implementation with checkpoints |
| **Settings.json hooks structure** | `.claude/settings.json` | Hook registration format |
| **Agent output pattern** | `.claude/cache/agents/*/` | File-based agent communication |
| **Checkpoint format** | Kraken's Phase Status | Resume capability per agent |

### Concepts to Adapt
| Concept | How We'll Use It |
|---------|------------------|
| **File-based handoff** | Agents write to shared chat log + their own output files |
| **run_in_background=true** | All ralph-looped agents run in background |
| **Progress polling** | Watch output files for agent progress |
| **Validation gates** | Tests must pass before agent marks task complete |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         WIGGUMS PLUGIN                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐    ┌──────────────┐    ┌─────────────────┐   │
│  │ COORDINATOR │───▶│  MESSAGE BUS │◀───│ TUI (Chat+Kanban)│   │
│  │  (Maestro)  │    │  (EventEmitter)│   │    (Ink/React)  │   │
│  └──────┬──────┘    └───────┬──────┘    └─────────────────┘   │
│         │                   │                                   │
│         │    ┌──────────────┼──────────────┐                   │
│         │    │              │              │                   │
│         ▼    ▼              ▼              ▼                   │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐      │
│  │  Agent-1      │  │  Agent-2      │  │  Agent-3      │      │
│  │  (Claude)     │  │  (Codex)      │  │  (Claude)     │      │
│  │  ┌─────────┐  │  │  ┌─────────┐  │  │  ┌─────────┐  │      │
│  │  │Ralph    │  │  │  │Ralph    │  │  │  │Ralph    │  │      │
│  │  │Loop     │  │  │  │Loop     │  │  │  │Loop     │  │      │
│  │  └─────────┘  │  │  └─────────┘  │  │  └─────────┘  │      │
│  └───────────────┘  └───────────────┘  └───────────────┘      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

File System:
.wiggums/
├── state/
│   ├── tasks.json          # Kanban state (PRD items)
│   ├── agents.json         # Active agent registry
│   └── chat.log            # Shared chat transcript
├── agents/
│   ├── agent-1/
│   │   ├── progress.txt    # Agent's ralph progress file
│   │   └── output.md       # Agent's latest output
│   ├── agent-2/
│   │   └── ...
└── config.json             # Plugin configuration
```

---

## Subtasks

### Phase 1: Core Infrastructure (Reuse Heavy)

#### 1.1 Plugin Skeleton
- [ ] Create `.claude-plugin/plugin.json` manifest
- [ ] Create skill definitions in `.claude/skills/`
- [ ] Set up hooks in `settings.json` format

#### 1.2 Agent Definitions (Copy from Continuous-Claude)
- [ ] Copy and adapt `maestro.md` → our coordinator
- [ ] Copy and adapt `kraken.md` → our implementation agent
- [ ] Create `codex-worker.md` → Codex/GPT sub-agent definition
- [ ] Create agent registry system

#### 1.3 State Management
- [ ] Create `tasks.json` schema (PRD items with `passes` field)
- [ ] Create `agents.json` schema (active agents, status, model)
- [ ] Create `chat.log` format (timestamped messages with agent IDs)

### Phase 2: Ralph Loop Integration

#### 2.1 Agent Wrapper
- [ ] Create `ralph-agent.ts` - wraps any agent in a ralph loop
- [ ] Implement `--max-iterations` limit
- [ ] Implement `--completion-promise` detection
- [ ] Implement progress file updates

#### 2.2 Model Routing
- [ ] Claude agent spawning (via Task tool)
- [ ] Codex agent spawning (via `codex mcp-server`)
- [ ] Model selection logic (cheap tasks → Codex, complex → Claude)

#### 2.3 Coordinator
- [ ] Implement task assignment from `tasks.json`
- [ ] Implement parallel agent spawning
- [ ] Implement agent health monitoring (stuck detection)

### Phase 3: Message Bus

#### 3.1 Event System
- [ ] Create `MessageBus` class (EventEmitter-based)
- [ ] Events: `agent:spawn`, `agent:message`, `agent:complete`, `agent:error`
- [ ] Human message injection

#### 3.2 Chat Log
- [ ] Write to `chat.log` on every message
- [ ] Format: `[timestamp] [Agent-1/Claude]: message`
- [ ] Support @mentions for directed messages

### Phase 4: TUI Dashboard

#### 4.1 Chat Panel
- [ ] Real-time chat display (tail chat.log)
- [ ] Input field for human messages
- [ ] @agent-name autocomplete

#### 4.2 Kanban Panel
- [ ] Read from `tasks.json`
- [ ] Columns: TODO, IN_PROGRESS, DONE
- [ ] Show which agent owns each task

#### 4.3 Agent Status Panel
- [ ] List active agents
- [ ] Show current task, iteration count, model
- [ ] Health indicator (active/stuck/complete)

### Phase 5: Skills & Commands

#### 5.1 Core Skills
- [ ] `/wiggums spawn <task> --model claude|codex --name Agent-1`
- [ ] `/wiggums status` - show all agents and tasks
- [ ] `/wiggums chat <message>` - broadcast or @mention
- [ ] `/wiggums kill <agent-name>` - terminate agent
- [ ] `/wiggums dashboard` - launch TUI

#### 5.2 Setup Skill
- [ ] `/wiggums:setup` - configure plugin, install dependencies
- [ ] `/wiggums:uninstall` - remove configuration

---

## File Structure

```
wiggums/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts                 # Main entry
│   ├── cli.ts                   # CLI commands
│   ├── coordinator/
│   │   ├── index.ts             # Coordinator logic
│   │   ├── task-manager.ts      # PRD/task management
│   │   └── agent-registry.ts    # Active agent tracking
│   ├── agents/
│   │   ├── ralph-agent.ts       # Ralph loop wrapper
│   │   ├── claude-agent.ts      # Claude spawning
│   │   └── codex-agent.ts       # Codex spawning
│   ├── bus/
│   │   ├── message-bus.ts       # Event emitter
│   │   └── chat-log.ts          # File-based chat
│   ├── tui/
│   │   ├── App.tsx              # Main Ink app
│   │   ├── ChatPanel.tsx        # Chat display
│   │   ├── KanbanPanel.tsx      # Task board
│   │   └── AgentStatus.tsx      # Agent list
│   ├── mcp/
│   │   └── server.ts            # MCP server for Claude Code
│   └── hooks/
│       ├── stop-hook.ts         # Ralph loop continue/stop
│       └── agent-monitor.ts     # Health monitoring
├── plugin/
│   └── .claude-plugin/
│       └── plugin.json          # Plugin manifest
├── .claude/
│   ├── skills/
│   │   ├── spawn/SKILL.md
│   │   ├── status/SKILL.md
│   │   ├── chat/SKILL.md
│   │   ├── kill/SKILL.md
│   │   └── dashboard/SKILL.md
│   └── agents/
│       ├── coordinator.md       # Adapted from maestro
│       ├── implementer.md       # Adapted from kraken
│       └── codex-worker.md      # New for Codex
└── examples/
    └── multi-task-prd.json      # Example PRD
```

---

## Implementation Order

1. **Start simple**: Get one Claude agent running in a ralph loop
2. **Add Codex**: Get Codex agent working via MCP
3. **Add coordination**: Multiple agents with task assignment
4. **Add chat**: Message bus + chat log
5. **Add TUI**: Visual dashboard
6. **Polish**: Kanban, health monitoring, stuck detection

---

## Dependencies

| Package | Purpose |
|---------|---------|
| `ink` + `react` | Terminal UI framework |
| `blessed` | Alternative TUI (fallback) |
| `commander` | CLI parsing |
| `eventemitter3` | Message bus |
| `chalk` | Terminal colors |

---

## Configuration

```json
// .wiggums/config.json
{
  "defaultModel": "claude",
  "maxAgents": 5,
  "maxIterationsPerAgent": 50,
  "codexModel": "gpt-5.2-codex",
  "claudeModel": "sonnet",
  "checkpointInterval": 5,
  "stuckThresholdMinutes": 10
}
```

---

## Success Criteria

- [ ] Can spawn 3+ agents in parallel, each on their own task
- [ ] Agents communicate via chat log, visible in TUI
- [ ] Human can @mention agents and they respond
- [ ] Kanban shows real-time task progress
- [ ] Mix of Claude and Codex agents works
- [ ] Agents can resume from checkpoints after crash
