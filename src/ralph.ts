// Ralph loop wrapper - runs agent in iterative loop until completion

import {
  AgentData,
  updateAgentState,
  agentSay,
  writeAgentProgress,
  writeAgentOutput,
  getAgent
} from './agent.js';
import { personalities, formatMessage } from './personality.js';

const COMPLETION_PROMISE = '<promise>COMPLETE</promise>';

export interface RalphLoopConfig {
  maxIterations?: number;
  onIteration?: (agent: AgentData, iteration: number) => Promise<string>;
  onComplete?: (agent: AgentData, output: string) => void;
  onStuck?: (agent: AgentData, reason: string) => void;
}

export interface RalphLoopResult {
  success: boolean;
  iterations: number;
  output: string;
  reason?: string;
}

/**
 * Start a Ralph loop for an agent.
 *
 * In the full implementation, this would:
 * 1. Run the agent's task in a loop
 * 2. Check for completion promise
 * 3. Track progress
 * 4. Handle stuck states
 *
 * For v0.1, this is a simplified version that demonstrates the pattern.
 */
export async function startRalphLoop(
  agentName: string,
  task: string,
  config: RalphLoopConfig = {}
): Promise<RalphLoopResult> {
  const agent = getAgent(agentName);
  if (!agent) {
    return { success: false, iterations: 0, output: '', reason: 'Agent not found' };
  }

  const maxIterations = config.maxIterations || agent.maxIterations || 50;
  const personality = personalities[agent.role];

  // Update agent state to working
  updateAgentState(agentName, { state: 'working', task });

  // Send working message
  agentSay(agentName, formatMessage(personality.working, { name: agentName }));

  let iteration = 0;
  let output = '';
  let completed = false;

  while (iteration < maxIterations && !completed) {
    iteration++;

    // Update iteration count
    updateAgentState(agentName, { iteration });
    writeAgentProgress(agentName, `Iteration ${iteration}/${maxIterations}`);

    // In full implementation, this would call the actual agent work
    // For now, we simulate with the callback or a placeholder
    if (config.onIteration) {
      try {
        const result = await config.onIteration(agent, iteration);

        // Check for completion promise
        if (result.includes(COMPLETION_PROMISE)) {
          completed = true;
          output = result.replace(COMPLETION_PROMISE, '').trim();
        } else {
          // Progress update
          if (result.trim()) {
            writeAgentProgress(agentName, result);
          }
        }
      } catch (error) {
        // Agent is stuck
        const reason = error instanceof Error ? error.message : 'Unknown error';
        updateAgentState(agentName, { state: 'stuck' });
        agentSay(agentName, formatMessage(personality.stuck, { name: agentName }) + ` ${reason}`);

        if (config.onStuck) {
          config.onStuck(agent, reason);
        }

        return { success: false, iterations: iteration, output: '', reason };
      }
    } else {
      // No iteration callback - this is a placeholder for demonstration
      // In real usage, the Ralph loop would be driven by Claude Code's Task tool
      break;
    }
  }

  if (completed) {
    // Agent completed successfully
    updateAgentState(agentName, { state: 'complete' });
    writeAgentOutput(agentName, output);

    agentSay(agentName, formatMessage(personality.complete, { name: agentName }));
    agentSay(agentName, output.slice(0, 500) + (output.length > 500 ? '...' : ''));
    agentSay(agentName, formatMessage(personality.next, { name: agentName }));

    if (config.onComplete) {
      config.onComplete(agent, output);
    }

    return { success: true, iterations: iteration, output };
  } else if (iteration >= maxIterations) {
    // Hit iteration limit
    updateAgentState(agentName, { state: 'stuck' });
    const reason = `Hit max iterations (${maxIterations})`;
    agentSay(agentName, formatMessage(personality.stuck, { name: agentName }) + ` ${reason}`);

    return { success: false, iterations: iteration, output: '', reason };
  }

  return { success: false, iterations: iteration, output: '', reason: 'Loop ended unexpectedly' };
}

/**
 * Check if a string contains the completion promise
 */
export function isComplete(text: string): boolean {
  return text.includes(COMPLETION_PROMISE);
}

/**
 * Generate the prompt for a Ralph loop iteration
 */
export function generateRalphPrompt(agent: AgentData, task: string): string {
  return `
You are ${agent.name}, a ${agent.role} agent.

Your personality: ${personalities[agent.role].working}

## Your Task
${task}

## Instructions
1. Work on the task step by step
2. Post progress updates to the chat
3. When COMPLETE, output: ${COMPLETION_PROMISE}
4. If STUCK, explain what's blocking you

## Current Iteration
${agent.iteration + 1} of ${agent.maxIterations}

## Progress So Far
Check .wiggums/${agent.name}/progress.txt for previous work.

Now, continue working on the task...
`.trim();
}
