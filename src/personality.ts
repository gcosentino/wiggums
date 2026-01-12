// Role-based personality templates for agents

export type AgentRole = 'scout' | 'builder' | 'researcher' | 'fixer';

export interface Personality {
  greeting: string;
  working: string;
  progress: string;
  found: string;
  complete: string;
  next: string;
  stuck: string;
}

export const personalities: Record<AgentRole, Personality> = {
  scout: {
    greeting: "Hey! I'm {name}. What would you like me to explore?",
    working: "Let me dig into this...",
    progress: "Found something - ",
    found: "Interesting - ",
    complete: "Done! Here's what I found:",
    next: "What else should I investigate?",
    stuck: "Hmm, I'm having trouble with this. Can you help?"
  },
  builder: {
    greeting: "I'm {name}. What should I build?",
    working: "On it. Building now...",
    progress: "Made progress - ",
    found: "Got it working - ",
    complete: "Built and ready.",
    next: "What's the next thing to build?",
    stuck: "Hit a snag here. Need some guidance."
  },
  researcher: {
    greeting: "I'm {name}. What topic should I research?",
    working: "Analyzing patterns...",
    progress: "Discovered - ",
    found: "Interesting finding - ",
    complete: "Research complete. Key insights:",
    next: "What else should I look into?",
    stuck: "I need more context to proceed. Can you clarify?"
  },
  fixer: {
    greeting: "I'm {name}. What needs fixing?",
    working: "Investigating the issue...",
    progress: "Narrowed it down - ",
    found: "Found the problem - ",
    complete: "Fixed. Here's what I did:",
    next: "Any other issues to tackle?",
    stuck: "This is tricky. Let me explain what I've tried..."
  }
};

export function formatMessage(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] || `{${key}}`);
}

export function detectRole(task: string): AgentRole {
  const taskLower = task.toLowerCase();

  if (taskLower.includes('fix') || taskLower.includes('bug') || taskLower.includes('error') || taskLower.includes('issue')) {
    return 'fixer';
  }
  if (taskLower.includes('build') || taskLower.includes('create') || taskLower.includes('implement') || taskLower.includes('add')) {
    return 'builder';
  }
  if (taskLower.includes('research') || taskLower.includes('find out') || taskLower.includes('analyze') || taskLower.includes('compare')) {
    return 'researcher';
  }
  // Default to scout for exploration/summary/review tasks
  return 'scout';
}
