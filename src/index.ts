#!/usr/bin/env node

// Wiggums - Multi-Agent Orchestration with Ralph Loops
// Entry point and command handler

import {
  spawnAgent,
  listAgents,
  getAgent,
  removeAgent,
  agentSay,
  updateAgentState,
  AgentConfig,
  AgentData
} from './agent.js';
import { userMessage, systemMessage, formatChatForDisplay, initChatLog } from './chat.js';
import { AgentRole, personalities, formatMessage } from './personality.js';
import { startRalphLoop, generateRalphPrompt } from './ralph.js';

// Export everything for external use
export * from './agent.js';
export * from './chat.js';
export * from './personality.js';
export * from './ralph.js';

/**
 * Handle /wiggums spawn command
 */
export function handleSpawn(args: string[]): string {
  const roleArg = args[0]?.toLowerCase() as AgentRole | undefined;
  const validRoles: AgentRole[] = ['scout', 'builder', 'researcher', 'fixer'];

  const config: AgentConfig = {};

  if (roleArg && validRoles.includes(roleArg)) {
    config.role = roleArg;
  }

  const agent = spawnAgent(config);

  return `Spawned ${agent.name} (${agent.role})`;
}

/**
 * Handle /wiggums status command
 */
export function handleStatus(): string {
  const agents = listAgents();

  if (agents.length === 0) {
    return 'No active agents. Use `/wiggums spawn` to create one.';
  }

  const lines = ['## Active Agents\n'];
  lines.push('| Name | Role | State | Task | Iteration |');
  lines.push('|------|------|-------|------|-----------|');

  for (const agent of agents) {
    const task = agent.task ? agent.task.slice(0, 30) + (agent.task.length > 30 ? '...' : '') : '-';
    lines.push(`| ${agent.name} | ${agent.role} | ${agent.state} | ${task} | ${agent.iteration}/${agent.maxIterations} |`);
  }

  return lines.join('\n');
}

/**
 * Handle /wiggums chat command
 */
export function handleChat(args: string[]): string {
  const message = args.join(' ');

  if (!message) {
    // Show recent chat
    return formatChatForDisplay(20);
  }

  // Check for @mention
  const mentionMatch = message.match(/^@(\S+)\s+(.+)$/);
  if (mentionMatch) {
    const [, agentName, agentMessage] = mentionMatch;
    const agent = getAgent(agentName);

    if (!agent) {
      return `Agent "${agentName}" not found. Use \`/wiggums status\` to see active agents.`;
    }

    userMessage(`@${agentName} ${agentMessage}`);
    // In full implementation, this would trigger the agent to respond
    return `Message sent to ${agentName}`;
  }

  // Broadcast message
  userMessage(message);
  return 'Message sent to chat';
}

/**
 * Handle /wiggums kill command
 */
export function handleKill(args: string[]): string {
  const agentName = args[0];

  if (!agentName) {
    return 'Usage: `/wiggums kill <agent-name>`';
  }

  const agent = getAgent(agentName);
  if (!agent) {
    return `Agent "${agentName}" not found.`;
  }

  systemMessage(`${agentName} has been terminated.`);
  removeAgent(agentName);

  return `Agent ${agentName} terminated.`;
}

/**
 * Handle /wiggums task command - assign a task to an agent
 */
export function handleTask(args: string[]): string {
  const [agentName, ...taskParts] = args;
  const task = taskParts.join(' ');

  if (!agentName || !task) {
    return 'Usage: `/wiggums task <agent-name> <task description>`';
  }

  const agent = getAgent(agentName);
  if (!agent) {
    return `Agent "${agentName}" not found.`;
  }

  if (agent.state === 'working') {
    return `${agentName} is already working on a task. Wait for completion or kill the agent.`;
  }

  // Update agent with task
  updateAgentState(agentName, { task, state: 'working', iteration: 0 });

  // Agent acknowledges
  const personality = personalities[agent.role];
  agentSay(agentName, formatMessage(personality.working, { name: agentName }));

  return `Task assigned to ${agentName}. Agent is now working.`;
}

/**
 * Main command dispatcher
 */
export function handleCommand(command: string, args: string[]): string {
  initChatLog();

  switch (command.toLowerCase()) {
    case 'spawn':
      return handleSpawn(args);
    case 'status':
      return handleStatus();
    case 'chat':
      return handleChat(args);
    case 'kill':
      return handleKill(args);
    case 'task':
      return handleTask(args);
    case 'help':
      return `
## Wiggums Commands

- \`/wiggums spawn [role]\` - Spawn a new agent (scout, builder, researcher, fixer)
- \`/wiggums status\` - Show all active agents
- \`/wiggums chat [message]\` - View chat or send message (@AgentName for direct)
- \`/wiggums task <agent> <task>\` - Assign a task to an agent
- \`/wiggums kill <agent>\` - Terminate an agent
- \`/wiggums help\` - Show this help
`.trim();
    default:
      return `Unknown command: ${command}. Use \`/wiggums help\` for available commands.`;
  }
}

// CLI entry point
if (process.argv[1]?.endsWith('index.js') || process.argv[1]?.endsWith('index.ts')) {
  const [command = 'help', ...args] = process.argv.slice(2);
  console.log(handleCommand(command, args));
}
