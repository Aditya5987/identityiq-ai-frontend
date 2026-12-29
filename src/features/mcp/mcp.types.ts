export interface MCPServer {
  id: string;
  name: string;
  provider: string;
  url: string;
  transport: string;
  status: "connected" | "disconnected" | string;
  toolCount: number;
}

export interface MCPServersResponse {
  success: boolean;
  servers: MCPServer[];
}

export interface MCPToolSchema {
  type?: string;
  title?: string;
  properties?: Record<
    string,
    {
      type?: string;
      title?: string;
      description?: string;
      default?: string | number | boolean;
    }
  >;
  required?: string[];
}

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    json: MCPToolSchema;
  };
}

export interface MCPToolsResponse {
  success: boolean;
  total: number;
  tools: MCPTool[];
}

export interface MCPToolExecuteRequest {
  tool_name: string;
  arguments: Record<string, string | number | boolean>;
}

export interface MCPToolExecuteResponse {
  success: boolean;
  toolName: string;
  durationMs: number;
  result?: unknown;
  message?: string;
}

export interface MCPExecutionLog {
  id: string;
  toolName: string;
  status: string;
  timestamp: string;
  durationMs: number;
}

export interface MCPLogsResponse {
  success: boolean;
  total: number;
  logs: MCPExecutionLog[];
}
