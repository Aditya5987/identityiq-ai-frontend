import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Code2,
  Database,
  Play,
  RefreshCw,
  Server,
  Terminal,
  Workflow,
  XCircle,
} from "lucide-react";

import {
  executeMCPTool,
  getMCPLogs,
  getMCPServers,
  getMCPTools,
} from "./mcp.service";

import type {
  MCPExecutionLog,
  MCPServer,
  MCPTool,
} from "./mcp.types";

import "./MCPWorkspacePage.css";

function getErrorMessage(error: unknown): string {
  const err = error as {
    response?: { data?: { detail?: string; message?: string } };
    message?: string;
  };

  return (
    err?.response?.data?.detail ||
    err?.response?.data?.message ||
    err?.message ||
    "Something went wrong."
  );
}

type MCPRecord = Record<string, unknown>;

function parseMCPResult(response: unknown): {
  data: MCPRecord[];
  summary: Record<string, unknown>;
} {
  const outer = response as {
    result?: {
      content?: Array<{ text?: string }>;
    };
  };

  const resultText = outer?.result?.content?.find(
    (item) => typeof item.text === "string"
  )?.text;

  if (!resultText) {
    return { data: [], summary: {} };
  }

  try {
    const parsed = JSON.parse(resultText) as Record<string, unknown>;

    return {
      data: Array.isArray(parsed.data)
        ? (parsed.data as MCPRecord[])
        : [],
      summary: parsed,
    };
  } catch {
    return { data: [], summary: { message: resultText } };
  }
}

function formatColumnName(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (character) => character.toUpperCase());
}

function formatCellValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function MCPWorkspacePage() {
  const [servers, setServers] = useState<MCPServer[]>([]);
  const [tools, setTools] = useState<MCPTool[]>([]);
  const [logs, setLogs] = useState<MCPExecutionLog[]>([]);

  const [selectedToolName, setSelectedToolName] = useState("");
  const [argumentsValue, setArgumentsValue] = useState<
    Record<string, string>
  >({});

  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [pageError, setPageError] = useState("");
  const [executionError, setExecutionError] = useState("");
  const [executionResult, setExecutionResult] = useState<unknown>(null);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const [serverResponse, toolResponse, logResponse] =
        await Promise.all([
          getMCPServers(),
          getMCPTools(),
          getMCPLogs(),
        ]);

      setServers(serverResponse.servers || []);
      setTools(toolResponse.tools || []);
      setLogs(logResponse.logs || []);
    } catch (error) {
      console.error("Failed to load MCP workspace:", error);
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const selectedTool = useMemo(
    () => tools.find((tool) => tool.name === selectedToolName),
    [tools, selectedToolName]
  );

  const properties = selectedTool?.inputSchema?.json?.properties || {};
  const requiredFields = selectedTool?.inputSchema?.json?.required || [];

  const handleToolSelection = (toolName: string) => {
    setSelectedToolName(toolName);
    setArgumentsValue({});
    setExecutionResult(null);
    setExecutionError("");
  };

  const handleArgumentChange = (name: string, value: string) => {
    setArgumentsValue((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleExecute = async () => {
    if (!selectedTool) return;

    const missingFields = requiredFields.filter(
      (field) => !String(argumentsValue[field] ?? "").trim()
    );

    if (missingFields.length > 0) {
      setExecutionError(
        `Please provide required fields: ${missingFields.join(", ")}`
      );
      return;
    }

    const parsedArguments: Record<string, string | number | boolean> = {};

    for (const [name, definition] of Object.entries(properties)) {
      const value = argumentsValue[name];

      if (value === undefined || value === "") continue;

      if (definition.type === "integer" || definition.type === "number") {
        const numericValue = Number(value);

        if (!Number.isFinite(numericValue)) {
          setExecutionError(`${name} must be a valid number.`);
          return;
        }

        parsedArguments[name] = numericValue;
      } else if (definition.type === "boolean") {
        parsedArguments[name] = value === "true";
      } else {
        parsedArguments[name] = value;
      }
    }

    setExecuting(true);
    setExecutionError("");
    setExecutionResult(null);

    try {
      const response = await executeMCPTool({
        tool_name: selectedTool.name,
        arguments: parsedArguments,
      });

      setExecutionResult(response);
      await refreshLogs();
    } catch (error) {
      console.error("MCP tool execution failed:", error);
      setExecutionError(getErrorMessage(error));
    } finally {
      setExecuting(false);
    }
  };

  const refreshLogs = async () => {
    try {
      const response = await getMCPLogs();
      setLogs(response.logs || []);
    } catch (error) {
      console.error("Failed to refresh MCP logs:", error);
    }
  };

  const connectedServers = servers.filter(
    (server) => server.status === "connected"
  ).length;

  const totalServerTools = servers.reduce(
    (total, server) => total + server.toolCount,
    0
  );

  return (
    <section className="dashboard mcp-workspace">
      <div className="page-heading mcp-heading">
        <div>
          <p className="eyebrow">IDENTITYIQ PLATFORM</p>
          <h1>MCP Workspace</h1>
          <p className="subtitle">
            Manage Model Context Protocol servers, discover tools and execute
            identity operations.
          </p>
        </div>

        <button
          className="mcp-refresh-button"
          onClick={() => void loadWorkspace()}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "mcp-spin" : ""} />
          Refresh
        </button>
      </div>

      {pageError && (
        <div className="mcp-alert mcp-alert-error" role="alert">
          <CircleAlert size={18} />
          <span>{pageError}</span>
        </div>
      )}

      <div className="mcp-overview-grid">
        <div className="mcp-stat-card">
          <div className="mcp-stat-icon">
            <Server size={20} />
          </div>
          <div>
            <span>Registered Servers</span>
            <strong>{loading ? "—" : servers.length}</strong>
          </div>
        </div>

        <div className="mcp-stat-card">
          <div className="mcp-stat-icon mcp-icon-green">
            <Activity size={20} />
          </div>
          <div>
            <span>Connected Servers</span>
            <strong>{loading ? "—" : connectedServers}</strong>
          </div>
        </div>

        <div className="mcp-stat-card">
          <div className="mcp-stat-icon mcp-icon-purple">
            <Workflow size={20} />
          </div>
          <div>
            <span>Discovered Tools</span>
            <strong>{loading ? "—" : tools.length}</strong>
          </div>
        </div>

        <div className="mcp-stat-card">
          <div className="mcp-stat-icon mcp-icon-orange">
            <Terminal size={20} />
          </div>
          <div>
            <span>Total Server Tools</span>
            <strong>{loading ? "—" : totalServerTools}</strong>
          </div>
        </div>
      </div>

      <div className="mcp-section-heading">
        <div>
          <h2>MCP Server Registry</h2>
          <p>Live server connection information from the MCP gateway.</p>
        </div>
      </div>

      {loading && servers.length === 0 ? (
        <div className="mcp-empty-state">Loading MCP servers...</div>
      ) : servers.length === 0 ? (
        <div className="mcp-empty-state">No MCP servers registered.</div>
      ) : (
        <div className="mcp-server-grid">
          {servers.map((server) => (
            <article className="mcp-server-card" key={server.id}>
              <div className="mcp-server-card-header">
                <div className="mcp-server-icon">
                  <Database size={22} />
                </div>

                <span
                  className={`mcp-status ${
                    server.status === "connected"
                      ? "mcp-status-connected"
                      : "mcp-status-disconnected"
                  }`}
                >
                  {server.status === "connected" ? (
                    <CheckCircle2 size={14} />
                  ) : (
                    <XCircle size={14} />
                  )}
                  {server.status}
                </span>
              </div>

              <h3>{server.name}</h3>
              <p className="mcp-server-provider">{server.provider}</p>

              <div className="mcp-server-details">
                <div>
                  <span>Endpoint</span>
                  <strong>{server.url}</strong>
                </div>
                <div>
                  <span>Transport</span>
                  <strong>{server.transport}</strong>
                </div>
                <div>
                  <span>Available tools</span>
                  <strong>{server.toolCount}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mcp-content-grid">
        <section className="mcp-panel">
          <div className="mcp-panel-heading">
            <div>
              <h2>Tool Registry</h2>
              <p>Tools discovered from connected MCP servers.</p>
            </div>
            <span className="mcp-count">{tools.length} tools</span>
          </div>

          {loading && tools.length === 0 ? (
            <div className="mcp-empty-state">Loading tools...</div>
          ) : tools.length === 0 ? (
            <div className="mcp-empty-state">No tools discovered.</div>
          ) : (
            <div className="mcp-tool-list">
              {tools.map((tool) => (
                <button
                  key={tool.name}
                  className={`mcp-tool-item ${
                    selectedToolName === tool.name ? "selected" : ""
                  }`}
                  onClick={() => handleToolSelection(tool.name)}
                >
                  <div className="mcp-tool-icon">
                    <Code2 size={17} />
                  </div>
                  <div className="mcp-tool-info">
                    <strong>{tool.name}</strong>
                    <span>{tool.description}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="mcp-panel mcp-playground">
          <div className="mcp-panel-heading">
            <div>
              <h2>Tool Playground</h2>
              <p>Test and execute discovered MCP tools.</p>
            </div>
            <Play size={19} />
          </div>

          <label className="mcp-field-label" htmlFor="mcp-tool-select">
            Select MCP Tool
          </label>

          <select
            id="mcp-tool-select"
            className="mcp-input"
            value={selectedToolName}
            onChange={(event) => handleToolSelection(event.target.value)}
          >
            <option value="">Choose a tool</option>
            {tools.map((tool) => (
              <option key={tool.name} value={tool.name}>
                {tool.name}
              </option>
            ))}
          </select>

          {selectedTool && (
            <>
              <div className="mcp-selected-tool-description">
                {selectedTool.description}
              </div>

              <div className="mcp-arguments-heading">Tool Arguments</div>

              {Object.keys(properties).length === 0 ? (
                <p className="mcp-no-arguments">
                  This tool does not require any arguments.
                </p>
              ) : (
                Object.entries(properties).map(([name, definition]) => (
                  <div className="mcp-form-field" key={name}>
                    <label htmlFor={`mcp-arg-${name}`}>
                      {definition.title || name}
                      {requiredFields.includes(name) && (
                        <span className="mcp-required"> *</span>
                      )}
                    </label>

                    <input
                      id={`mcp-arg-${name}`}
                      className="mcp-input"
                      type={
                        definition.type === "integer" ||
                        definition.type === "number"
                          ? "number"
                          : definition.type === "boolean"
                            ? "text"
                            : "text"
                      }
                      placeholder={
                        definition.description ||
                        `Enter ${definition.title || name}`
                      }
                      value={
                        argumentsValue[name] ??
                        (definition.default !== undefined
                          ? String(definition.default)
                          : "")
                      }
                      onChange={(event) =>
                        handleArgumentChange(name, event.target.value)
                      }
                    />
                  </div>
                ))
              )}

              <button
                className="mcp-execute-button"
                onClick={() => void handleExecute()}
                disabled={executing}
              >
                <Play size={16} />
                {executing ? "Executing..." : "Execute Tool"}
              </button>
            </>
          )}

          {!selectedTool && (
            <div className="mcp-playground-empty">
              Select a tool from the registry to inspect its arguments and
              execute it.
            </div>
          )}

          {executionError && (
            <div className="mcp-alert mcp-alert-error" role="alert">
              <CircleAlert size={17} />
              {executionError}
            </div>
          )}

          {executionResult !== null && (() => {
            const parsed = parseMCPResult(executionResult);
            const response = executionResult as {
              durationMs?: number;
            };

            const hiddenColumns = [
              "_rid",
              "_self",
              "_etag",
              "_attachments",
              "_ts",
              "organizationId",
              "lastSeenCollectionId",
              "sourceObjectId",
            ];

            const columns = parsed.data.length > 0
              ? Object.keys(parsed.data[0]).filter(
                  (key) => !hiddenColumns.includes(key)
                )
              : [];

            const isSuccessful = parsed.summary.success !== false;

            return (
              <div className="mcp-result-section">
                <div className="mcp-result-heading">Execution Response</div>

                <div className="mcp-result-summary">
                  <div>
                    <span>Status</span>
                    <strong className={isSuccessful ? "mcp-result-success" : "mcp-result-failed"}>
                      {isSuccessful ? "Success" : "Failed"}
                    </strong>
                  </div>

                  <div>
                    <span>Records returned</span>
                    <strong>
                      {parsed.data.length > 0
                        ? parsed.data.length
                        : Number(
                            parsed.summary.memberCount ??
                            parsed.summary.count ??
                            0
                          )}
                    </strong>
                  </div>

                  {typeof response.durationMs === "number" && (
                    <div>
                      <span>Execution time</span>
                      <strong>{response.durationMs.toFixed(2)} ms</strong>
                    </div>
                  )}
                </div>

                {parsed.data.length > 0 ? (
                  <div className="mcp-result-table-wrapper">
                    <table className="mcp-result-table">
                      <thead>
                        <tr>
                          {columns.map((column) => (
                            <th key={column}>{formatColumnName(column)}</th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {parsed.data.map((record, index) => (
                          <tr key={String(record.id ?? index)}>
                            {columns.map((column) => (
                              <td key={column}>
                                {formatCellValue(record[column])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="mcp-no-arguments">
                    {typeof parsed.summary.message === "string"
                      ? parsed.summary.message
                      : "No records returned by this tool."}
                  </p>
                )}

                <details className="mcp-json-details">
                  <summary>View raw JSON response</summary>
                  <pre>{JSON.stringify(executionResult, null, 2)}</pre>
                </details>
              </div>
            );
          })()}
        </section>
      </div>

      <section className="mcp-panel mcp-logs-panel">
        <div className="mcp-panel-heading">
          <div>
            <h2>Execution History</h2>
            <p>Recent MCP tool execution activity.</p>
          </div>
          <button
            className="mcp-icon-button"
            onClick={() => void refreshLogs()}
            title="Refresh execution logs"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {logs.length === 0 ? (
          <div className="mcp-empty-state">
            No tool execution history available.
          </div>
        ) : (
          <div className="mcp-table-wrapper">
            <table className="mcp-table">
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Status</th>
                  <th>Duration</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <strong>{log.toolName}</strong>
                    </td>
                    <td>
                      <span
                        className={`mcp-log-status ${
                          log.status === "success"
                            ? "success"
                            : "failed"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td>{Number(log.durationMs).toFixed(2)} ms</td>
                    <td>
                      <span className="mcp-log-time">
                        <Clock3 size={14} />
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default MCPWorkspacePage;
