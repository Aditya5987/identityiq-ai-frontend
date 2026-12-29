
import { useCallback, useEffect, useState } from "react";

import Sidebar, {
  type PageName,
} from "./components/layout/Sidebar";

import Topbar from "./components/layout/Topbar";

import DashboardPage from "./features/dashboard/DashboardPage";

import { useEntraInventory } from "./features/identities/useEntraInventory";

import IdentityInventoryPage from "./features/identities/IdentityInventoryPage";

import EntraIntegrationPage from "./features/integrations/entra/EntraIntegrationPage";

import {
  getEntraIntegrations,
  type EntraIntegration,
} from "./services/entra.service";

import GraphExplorerPage from "./features/graph/GraphExplorerPage";
import AIAssistantPage from "./features/ai-assistant/AIAssistantPage";
import MCPWorkspacePage from "./features/mcp/MCPWorkspacePage";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState<PageName>("Dashboard");

  const [integrations, setIntegrations] = useState<EntraIntegration[]>([]);
  const [selectedIntegrationId, setSelectedIntegrationId] = useState("");
  const [integrationsLoading, setIntegrationsLoading] = useState(true);
  const [integrationError, setIntegrationError] = useState("");

  const loadIntegrations = useCallback(
    async (preferredIntegrationId?: string) => {
      try {
        setIntegrationsLoading(true);
        setIntegrationError("");

        const response = await getEntraIntegrations();

        const integrationList: EntraIntegration[] =
          Array.isArray(response?.data) ? response.data : [];

        setIntegrations(integrationList);

        if (
          preferredIntegrationId &&
          integrationList.some(
            (integration) => integration.id === preferredIntegrationId
          )
        ) {
          setSelectedIntegrationId(preferredIntegrationId);
        } else if (
          integrationList.length === 1
        ) {
          setSelectedIntegrationId(integrationList[0].id);
        } else {
          setSelectedIntegrationId((current) =>
            integrationList.some(
              (integration) => integration.id === current
            )
              ? current
              : ""
          );
        }
      } catch (error: any) {
        console.error("Failed to load Entra integrations:", error);

        setIntegrationError(
          error?.response?.data?.message ||
          error?.message ||
          "Unable to load Entra integrations."
        );
      } finally {
        setIntegrationsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadIntegrations();
  }, [loadIntegrations]);

  const {
    inventory,
    loading,
    discovering,
    error,
    successMessage,
    loadInventory,
    runDiscovery,
  } = useEntraInventory(selectedIntegrationId);

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        <Topbar activePage={activePage} />

        {(activePage === "Dashboard" ||
          activePage === "Identities") && (
          <div
            className="integration-selector"
            style={{ padding: "16px 24px" }}
          >
            <label htmlFor="entra-integration">
              <strong>Microsoft Entra Integration</strong>
            </label>

            <select
              id="entra-integration"
              value={selectedIntegrationId}
              onChange={(event) =>
                setSelectedIntegrationId(event.target.value)
              }
              disabled={
                integrationsLoading || integrations.length === 0
              }
            >
              <option value="">
                {integrationsLoading
                  ? "Loading integrations..."
                  : integrations.length === 0
                    ? "No Entra integration configured"
                    : "Select an Entra integration"}
              </option>

              {integrations.map((integration) => (
                <option key={integration.id} value={integration.id}>
                  {integration.accountName} ({integration.tenantId})
                </option>
              ))}
            </select>

            {integrationError && (
              <p className="error-message" role="alert">
                {integrationError}
              </p>
            )}
          </div>
        )}

        {activePage === "Dashboard" && (
          <DashboardPage
            inventory={inventory}
            loading={loading}
            discovering={discovering}
            error={error}
            successMessage={successMessage}
            onRunDiscovery={runDiscovery}
          />
        )}


        {activePage === "Identities" && (
          <IdentityInventoryPage
            inventory={inventory}
            loading={loading}
            onRefresh={loadInventory}
            integrationId={selectedIntegrationId}
          />
        )}

        {activePage === "Integrations" && (
          <EntraIntegrationPage
            integrations={integrations}
            loading={integrationsLoading}
            error={integrationError}
            onIntegrationSaved={loadIntegrations}
          />
        )}

        {activePage === "Graph Explorer" && (
              <GraphExplorerPage
                  integrationConfigured={integrations.length > 0}
              />
        )}

     {activePage === "MCP Tools" && <MCPWorkspacePage />}

     {activePage === "AI Assistant" && (
        <AIAssistantPage />
      )}

    {activePage !== "Dashboard" &&
      activePage !== "Identities" &&
      activePage !== "Integrations" &&
      activePage !== "Graph Explorer" &&
      activePage !== "AI Assistant" &&
      activePage !== "MCP Tools" && (
        <section className="dashboard">
          <div className="page-heading">
            <div>
              <p className="eyebrow">WORKSPACE</p>
              <h1>{activePage}</h1>
              <p className="subtitle">
                This module is not implemented yet.
              </p>
            </div>
          </div>
        </section>
      )}

        
      </main>
    </div>
  );
}

export default App;



