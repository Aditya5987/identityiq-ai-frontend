

import { useState } from "react";
import {
  ShieldCheck,
  Plus,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Cloud,
} from "lucide-react";

import {
  testEntraConnection,
  saveEntraIntegration,
  type EntraIntegration,
  type EntraIntegrationInput,
} from "../../../services/entra.service";

interface EntraIntegrationPageProps {
  integrations: EntraIntegration[];
  loading: boolean;
  error: string;
  onIntegrationSaved: (integrationId?: string) => Promise<void>;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  const apiError = error as ApiError;

  return (
    apiError?.response?.data?.message ||
    apiError?.message ||
    fallback
  );
}

export default function EntraIntegrationPage({
  integrations,
  loading,
  error: integrationError,
  onIntegrationSaved,
}: EntraIntegrationPageProps) {
  const [showForm, setShowForm] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const [form, setForm] = useState<EntraIntegrationInput>({
    integrationName: "",
    tenantId: "",
    clientId: "",
    clientSecret: "",
  });

  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);

  const [connectionMessage, setConnectionMessage] = useState("");
  const [connectionError, setConnectionError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");

  const updateField = (
    field: keyof EntraIntegrationInput,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setConnectionMessage("");
    setConnectionError("");
    setSaveError("");
    setSaveSuccess("");
  };

  const validateForm = (): boolean => {
    if (
      !form.integrationName.trim() ||
      !form.tenantId.trim() ||
      !form.clientId.trim() ||
      !form.clientSecret.trim()
    ) {
      setSaveError("Please fill in all required fields.");
      return false;
    }

    return true;
  };

  const handleTestConnection = async () => {
    if (!validateForm()) return;

    try {
      setTesting(true);
      setConnectionMessage("");
      setConnectionError("");
      setSaveError("");
      setSaveSuccess("");

      const response = await testEntraConnection(form);

      if (response?.success === false) {
        throw new Error(
          response?.message || "Microsoft Graph connection failed."
        );
      }

      setConnectionMessage(
        response?.message ||
        "Microsoft Graph connection successful."
      );
    } catch (error: unknown) {
      console.error("Entra connection test failed:", error);

      setConnectionError(
        getErrorMessage(
          error,
          "Unable to connect to Microsoft Entra ID."
        )
      );
    } finally {
      setTesting(false);
    }
  };

  const handleSaveIntegration = async () => {
    if (!validateForm()) return;

    try {
      setSaving(true);
      setSaveError("");
      setSaveSuccess("");
      setConnectionError("");

      const response = await saveEntraIntegration(form);

      if (response?.success === false) {
        throw new Error(
          response?.message || "Unable to save Entra integration."
        );
      }

      const savedIntegrationId =
        response?.data?.id || response?.id;

      setSaveSuccess("Microsoft Entra integration saved successfully.");

      // Clear the secret from the form after saving.
      setForm({
        integrationName: "",
        tenantId: "",
        clientId: "",
        clientSecret: "",
      });

      setShowSecret(false);
      setShowForm(false);
      setConnectionMessage("");

      await onIntegrationSaved(savedIntegrationId);
    } catch (error: unknown) {
      console.error("Entra integration save failed:", error);

      setSaveError(
        getErrorMessage(
          error,
          "Unable to save Microsoft Entra integration."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="dashboard">
      <div className="page-heading">
        <div>
          <p className="eyebrow">IDENTITY PROVIDER MANAGEMENT</p>
          <h1>Integrations</h1>
          <p className="subtitle">
            Connect and manage your organization's identity providers.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setShowForm((previous) => !previous);
            setSaveError("");
            setConnectionError("");
            setSaveSuccess("");
          }}
        >
          <Plus size={17} />
          {showForm ? "Close Form" : "Add Integration"}
        </button>
      </div>

      {integrationError && (
        <div className="error-message" role="alert">
          {integrationError}
        </div>
      )}

      {saveSuccess && (
        <div className="success-message" role="status">
          <CheckCircle size={17} />
          {saveSuccess}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Registered Integrations</span>
            <Cloud size={20} />
          </div>

          <h2>{loading ? "--" : integrations.length}</h2>
          <p>Connected identity provider configurations</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Identity Provider</span>
            <ShieldCheck size={20} />
          </div>

          <h2>Microsoft Entra</h2>
          <p>Cloud identity and access management</p>
        </div>
      </div>

      {showForm && (
        <section className="panel" style={{ marginBottom: "24px" }}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">NEW CONNECTION</p>
              <h3>Configure Microsoft Entra ID</h3>
              <p>
                Enter your Microsoft Entra application registration details.
              </p>
            </div>
          </div>

          <div className="integration-form">
            <div className="form-group">
              <label htmlFor="integrationName">
                Integration Name *
              </label>

              <input
                id="integrationName"
                type="text"
                value={form.integrationName}
                onChange={(event) =>
                  updateField("integrationName", event.target.value)
                }
                placeholder="Production Entra ID"
              />
            </div>

            <div className="form-group">
              <label htmlFor="tenantId">Tenant ID *</label>

              <input
                id="tenantId"
                type="text"
                value={form.tenantId}
                onChange={(event) =>
                  updateField("tenantId", event.target.value)
                }
                placeholder="Microsoft Entra Directory Tenant ID"
              />
            </div>

            <div className="form-group">
              <label htmlFor="clientId">Application Client ID *</label>

              <input
                id="clientId"
                type="text"
                value={form.clientId}
                onChange={(event) =>
                  updateField("clientId", event.target.value)
                }
                placeholder="Application (client) ID"
              />
            </div>

            <div className="form-group">
              <label htmlFor="clientSecret">Client Secret *</label>

              <div style={{ position: "relative" }}>
                <input
                  id="clientSecret"
                  type={showSecret ? "text" : "password"}
                  value={form.clientSecret}
                  onChange={(event) =>
                    updateField("clientSecret", event.target.value)
                  }
                  placeholder="Enter client secret value"
                  autoComplete="new-password"
                  style={{ paddingRight: "45px", width: "100%" }}
                />

                <button
                  type="button"
                  className="icon-button"
                  onClick={() =>
                    setShowSecret((previous) => !previous)
                  }
                  aria-label={
                    showSecret ? "Hide client secret" : "Show client secret"
                  }
                  style={{
                    position: "absolute",
                    right: "5px",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                >
                  {showSecret ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <small>
                The secret is sent to the backend and stored in Azure Key Vault.
                It will not be displayed again after saving.
              </small>
            </div>
          </div>

          {connectionMessage && (
            <div className="success-message" role="status">
              <CheckCircle size={17} />
              {connectionMessage}
            </div>
          )}

          {connectionError && (
            <div className="error-message" role="alert">
              <AlertCircle size={17} />
              {connectionError}
            </div>
          )}

          {saveError && (
            <div className="error-message" role="alert">
              <AlertCircle size={17} />
              {saveError}
            </div>
          )}

          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "20px",
            }}
          >
            <button
              className="secondary-button"
              onClick={handleTestConnection}
              disabled={testing || saving}
            >
              <RefreshCw size={16} />
              {testing ? "Testing..." : "Test Connection"}
            </button>

            <button
              className="primary-button"
              onClick={handleSaveIntegration}
              disabled={saving || testing}
            >
              <ShieldCheck size={16} />
              {saving ? "Saving..." : "Save Integration"}
            </button>
          </div>
        </section>
      )}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">CONFIGURED PROVIDERS</p>
            <h3>Microsoft Entra Integrations</h3>
          </div>
        </div>

        {loading ? (
          <div className="inventory-message">
            Loading integrations...
          </div>
        ) : integrations.length === 0 ? (
          <div className="inventory-message">
            <Cloud size={28} />
            <p>No Microsoft Entra integration configured.</p>
            <p>Add an integration to start discovering identities.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Integration Name</th>
                  <th>Tenant ID</th>
                  <th>Provider</th>
                  <th>Status</th>
                  <th>Credentials</th>
                </tr>
              </thead>

              <tbody>
                {integrations.map((integration) => (
                  <tr key={integration.id}>
                    <td className="finding-title">
                      {integration.accountName}
                    </td>

                    <td>{integration.tenantId}</td>

                    <td>Microsoft Entra ID</td>

                    <td>
                      <span className="status-badge">
                        {integration.status}
                      </span>
                    </td>

                    <td>
                      {integration.credentialStatus || "Configured"}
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
