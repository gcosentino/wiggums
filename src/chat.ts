// Chat log system - file-based conversation history

import * as fs from 'fs';
import * as path from 'path';
import { AgentRole } from './personality.js';

export interface ChatMessage {
  timestamp: string;
  sender: string;
  role: AgentRole | 'user' | 'system';
  message: string;
}

function getChatLogPath(): string {
  return path.join(process.cwd(), '.wiggums', 'chat.log');
}

export function initChatLog(): void {
  const dir = path.join(process.cwd(), '.wiggums');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const chatPath = getChatLogPath();
  if (!fs.existsSync(chatPath)) {
    const header = `# Wiggums Chat Log\n# Started: ${new Date().toISOString()}\n\n`;
    fs.writeFileSync(chatPath, header);
  }
}

export function appendToChat(sender: string, role: AgentRole | 'user' | 'system', message: string): void {
  initChatLog();
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const roleLabel = role === 'user' ? 'You' : role === 'system' ? 'System' : role;
  const line = `[${timestamp}] [${sender}/${roleLabel}]: ${message}\n`;
  fs.appendFileSync(getChatLogPath(), line);
}

export function readChatLog(lines: number = 50): string[] {
  const chatPath = getChatLogPath();
  if (!fs.existsSync(chatPath)) {
    return [];
  }

  const content = fs.readFileSync(chatPath, 'utf-8');
  const allLines = content.split('\n').filter(l => l.trim() && !l.startsWith('#'));

  if (lines <= 0) {
    return allLines;
  }

  return allLines.slice(-lines);
}

export function parseChatLine(line: string): ChatMessage | null {
  // Format: [YYYY-MM-DD HH:MM:SS] [Sender/Role]: Message
  const match = line.match(/^\[([^\]]+)\] \[([^\/]+)\/([^\]]+)\]: (.+)$/);
  if (!match) return null;

  return {
    timestamp: match[1],
    sender: match[2],
    role: match[3].toLowerCase() as ChatMessage['role'],
    message: match[4]
  };
}

export function getMessagesForAgent(agentName: string, count: number = 10): ChatMessage[] {
  const lines = readChatLog(count * 3); // Read more to filter
  const messages: ChatMessage[] = [];

  for (const line of lines) {
    const parsed = parseChatLine(line);
    if (parsed && (parsed.sender === agentName || parsed.sender === 'You' || parsed.role === 'system')) {
      messages.push(parsed);
    }
  }

  return messages.slice(-count);
}

export function userMessage(message: string): void {
  appendToChat('You', 'user', message);
}

export function systemMessage(message: string): void {
  appendToChat('System', 'system', message);
}

export function formatChatForDisplay(lines: number = 20): string {
  const messages = readChatLog(lines);
  return messages.join('\n');
}
