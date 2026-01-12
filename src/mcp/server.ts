// Wiggums MCP Server - Integrates with Claude Code

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import {
  handleSpawn,
  handleStatus,
  handleChat,
  handleKill,
  handleTask,
  handleCommand
} from '../index.js';

// Create MCP server
const server = new Server(
  {
    name: 'wiggums',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'wiggums_spawn',
        description: 'Spawn a new agent. Roles: scout, builder, researcher, fixer',
        inputSchema: {
          type: 'object',
          properties: {
            role: {
              type: 'string',
              description: 'Agent role (scout, builder, researcher, fixer)',
              enum: ['scout', 'builder', 'researcher', 'fixer']
            }
          }
        }
      },
      {
        name: 'wiggums_status',
        description: 'Show all active agents and their current state',
        inputSchema: {
          type: 'object',
          properties: {}
        }
      },
      {
        name: 'wiggums_chat',
        description: 'View chat log or send a message. Use @AgentName for direct messages.',
        inputSchema: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Message to send (optional, shows chat if empty)'
            }
          }
        }
      },
      {
        name: 'wiggums_task',
        description: 'Assign a task to an agent',
        inputSchema: {
          type: 'object',
          properties: {
            agent: {
              type: 'string',
              description: 'Agent name (e.g., Scout-1)'
            },
            task: {
              type: 'string',
              description: 'Task description'
            }
          },
          required: ['agent', 'task']
        }
      },
      {
        name: 'wiggums_kill',
        description: 'Terminate an agent',
        inputSchema: {
          type: 'object',
          properties: {
            agent: {
              type: 'string',
              description: 'Agent name to terminate'
            }
          },
          required: ['agent']
        }
      }
    ]
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result: string;

    switch (name) {
      case 'wiggums_spawn':
        result = handleSpawn(args?.role ? [args.role as string] : []);
        break;

      case 'wiggums_status':
        result = handleStatus();
        break;

      case 'wiggums_chat':
        result = handleChat(args?.message ? [args.message as string] : []);
        break;

      case 'wiggums_task':
        if (!args?.agent || !args?.task) {
          result = 'Error: agent and task are required';
        } else {
          result = handleTask([args.agent as string, args.task as string]);
        }
        break;

      case 'wiggums_kill':
        if (!args?.agent) {
          result = 'Error: agent name is required';
        } else {
          result = handleKill([args.agent as string]);
        }
        break;

      default:
        result = `Unknown tool: ${name}`;
    }

    return {
      content: [{ type: 'text', text: result }]
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Wiggums MCP server running');
}

main().catch(console.error);
