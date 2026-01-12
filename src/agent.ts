// Agent class - represents a single agent in the swarm

import { AgentRole, personalities, formatMessage, detectRole } from './personality.js';
import { appendToChat, initChatLog } from './chat.js';
import * as fs from 'fs';
import * as path from 'path';

export type AgentState = 'idle' | 'waiting' | 'working' | 'complete' | 'stuck';

export interface AgentConfig {
  name?: string;
  role?: AgentRole;
  task?: string;
  maxIterations?: number;
}

export interface AgentData {
  name: string;
  role: AgentRole;
  state: AgentState;
  task: string | null;
  iteration: number;
  maxIterations: number;
  createdAt: string;
  lastActivity: string;
}

// Track agent counts per role for naming
const agentCounts: Record<AgentRole, number> = {
  scout: 0,
  builder: 0,
  researcher: 0,
  fixer: 0
};

export function getWiggumsDir(): string {
  return path.join(process.cwd(), '.wiggums');
}

export function ensureWiggumsDir(): void {
  const dir = getWiggumsDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getAgentDir(agentName: string): string {
  return path.join(getWiggumsDir(), agentName);
}

export function ensureAgentDir(agentName: string): void {
  const dir = getAgentDir(agentName);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function generateAgentName(role: AgentRole): string {
  agentCounts[role]++;
  const roleName = role.charAt(0).toUpperCase() + role.slice(1);
  return `${roleName}-${agentCounts[role]}`;
}

export function loadAgentsRegistry(): AgentData[] {
  const registryPath = path.join(getWiggumsDir(), 'agents.json');
  if (fs.existsSync(registryPath)) {
    const content = fs.readFileSync(registryPath, 'utf-8');
    return JSON.parse(content);
  }
  return [];
}

export function saveAgentsRegistry(agents: AgentData[]): void {
  ensureWiggumsDir();
  const registryPath = path.join(getWiggumsDir(), 'agents.json');
  fs.writeFileSync(registryPath, JSON.stringify(agents, null, 2));
}

export function spawnAgent(config: AgentConfig = {}): AgentData {
  ensureWiggumsDir();
  initChatLog();

  // Detect role from task if provided, otherwise default to scout
  const role = config.role || (config.task ? detectRole(config.task) : 'scout');
  const name = config.name || generateAgentName(role);

  const agent: AgentData = {
    name,
    role,
    state: config.task ? 'working' : 'waiting',
    task: config.task || null,
    iteration: 0,
    maxIterations: config.maxIterations || 50,
    createdAt: new Date().toISOString(),
    lastActivity: new Date().toISOString()
  };

  // Create agent directory
  ensureAgentDir(name);

  // Add to registry
  const agents = loadAgentsRegistry();
  agents.push(agent);
  saveAgentsRegistry(agents);

  // Send greeting to chat
  const personality = personalities[role];
  const greeting = formatMessage(personality.greeting, { name });
  appendToChat(name, role, greeting);

  return agent;
}

export function updateAgentState(agentName: string, updates: Partial<AgentData>): AgentData | null {
  const agents = loadAgentsRegistry();
  const index = agents.findIndex(a => a.name === agentName);

  if (index === -1) return null;

  agents[index] = {
    ...agents[index],
    ...updates,
    lastActivity: new Date().toISOString()
  };

  saveAgentsRegistry(agents);
  return agents[index];
}

export function getAgent(agentName: string): AgentData | null {
  const agents = loadAgentsRegistry();
  return agents.find(a => a.name === agentName) || null;
}

export function removeAgent(agentName: string): boolean {
  const agents = loadAgentsRegistry();
  const index = agents.findIndex(a => a.name === agentName);

  if (index === -1) return false;

  agents.splice(index, 1);
  saveAgentsRegistry(agents);
  return true;
}

export function listAgents(): AgentData[] {
  return loadAgentsRegistry();
}

export function agentSay(agentName: string, message: string): void {
  const agent = getAgent(agentName);
  if (agent) {
    appendToChat(agentName, agent.role, message);
  }
}

export function writeAgentOutput(agentName: string, content: string): void {
  ensureAgentDir(agentName);
  const outputPath = path.join(getAgentDir(agentName), 'output.md');
  fs.writeFileSync(outputPath, content);
}

export function writeAgentProgress(agentName: string, progress: string): void {
  ensureAgentDir(agentName);
  const progressPath = path.join(getAgentDir(agentName), 'progress.txt');
  const timestamp = new Date().toISOString();
  fs.appendFileSync(progressPath, `[${timestamp}] ${progress}\n`);
}
