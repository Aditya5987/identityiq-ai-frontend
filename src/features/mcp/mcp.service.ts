import agentApi from "../../api/agentApi";

import type {
  MCPServersResponse,
  MCPToolsResponse,
  MCPToolExecuteRequest,
  MCPToolExecuteResponse,
  MCPLogsResponse,
} from "./mcp.types";

export const getMCPServers = async (): Promise<MCPServersResponse> => {
  const response = await agentApi.get<MCPServersResponse>(
    "/api/mcp/servers"
  );

  return response.data;
};

export const getMCPTools = async (): Promise<MCPToolsResponse> => {
  const response = await agentApi.get<MCPToolsResponse>(
    "/api/mcp/tools"
  );

  return response.data;
};

export const executeMCPTool = async (
  payload: MCPToolExecuteRequest
): Promise<MCPToolExecuteResponse> => {
  const response = await agentApi.post<MCPToolExecuteResponse>(
    "/api/mcp/tools/execute",
    payload
  );

  return response.data;
};

export const getMCPLogs = async (): Promise<MCPLogsResponse> => {
  const response = await agentApi.get<MCPLogsResponse>(
    "/api/mcp/logs"
  );

  return response.data;
};
