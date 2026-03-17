import { runPlaywrightTool } from "./tools/runPlaywright.js";

const tools = {
  [runPlaywrightTool.name]: runPlaywrightTool
};

export async function callMcpTool(name, args) {
  if (!tools[name]) throw new Error("MCP tool not found");
  return await tools[name].run(args);
}

export function listMcpTools() {
  return Object.values(tools).map(t => ({
    name: t.name,
    description: t.description,
    inputSchema: t.inputSchema
  }));
}
