

import {
  Activity,
  AlertTriangle,
  Cloud,
  ShieldAlert,
  ShieldCheck,
  Users,
  Workflow,
  Bot,
} from "lucide-react";

import StatCard from "../../components/common/StatCard";
import CloudIntegrations from "./CloudIntegrations";
import RiskOverview from "./RiskOverview";
import RecentFindings from "./RecentFindings";

import type { IdentityInventory } from "../../types/identity.types";

interface DashboardPageProps {
  inventory: IdentityInventory;
  loading: boolean;
  discovering: boolean;
  error: string;
  successMessage: string;
  onRunDiscovery: () => void;
}

export default function DashboardPage({
  inventory,
  loading,
  discovering,
  error,
  successMessage,
  onRunDiscovery,
}: DashboardPageProps) {
  const totalUsers = inventory.users.length;
  const totalGroups = inventory.groups.length;

  return (
    <section className="dashboard">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SECURITY OVERVIEW</p>
          <h1>Security Dashboard</h1>
          <p className="subtitle">
            Monitor identities, cloud access and security risks.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={onRunDiscovery}
          disabled={discovering}
        >
          <Activity size={17} />
          {discovering ? "Running Discovery..." : "Run Discovery"}
        </button>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="success-message" role="status">
          {successMessage}
        </div>
      )}

      <CloudIntegrations />

      <div className="stats-grid">
        <StatCard
          title="Total Identities"
          value={loading ? "--" : totalUsers}
          description={
            loading
              ? "Loading inventory..."
              : `${totalGroups} groups discovered`
          }
          icon={<Users size={20} />}
        />

        <StatCard
          title="Cloud Accounts"
          value={2}
          description="Configured integrations"
          icon={<Cloud size={20} />}
        />

        <StatCard
          title="Security Findings"
          value={8}
          description="Demo GCP findings"
          icon={<ShieldAlert size={20} />}
        />

        <StatCard
          title="Critical Risks"
          value={1}
          description="Demo finding count"
          icon={<AlertTriangle size={20} />}
          critical
        />
      </div>

      <div className="content-grid">
        <RiskOverview />

        <section className="panel integration-panel">
          <div className="panel-heading">
            <div>
              <h3>Platform Status</h3>
              <p>IdentityIQ components</p>
            </div>
          </div>

          <div className="status-row">
            <div className="status-icon">
              <Cloud size={18} />
            </div>
            <div>
              <strong>Cloud Discovery</strong>
              <span>Microsoft Entra integration</span>
            </div>
            <span className="status-label">Active</span>
          </div>

          <div className="status-row">
            <div className="status-icon">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong>Risk Engine</strong>
              <span>IAM risk analysis</span>
            </div>
            <span className="status-label">Active</span>
          </div>

          <div className="status-row">
            <div className="status-icon">
              <Workflow size={18} />
            </div>
            <div>
              <strong>MCP Server</strong>
              <span>Tool integration</span>
            </div>
            <span className="status-label planned">Planned</span>
          </div>

          <div className="status-row">
            <div className="status-icon">
              <Bot size={18} />
            </div>
            <div>
              <strong>AI Assistant</strong>
              <span>Agentic investigation</span>
            </div>
            <span className="status-label planned">Planned</span>
          </div>
        </section>
      </div>

      <RecentFindings />

      <footer className="footer">
        IdentityIQ AI <span>•</span> Multi-Cloud Identity Security Platform
      </footer>
    </section>
  );
}
