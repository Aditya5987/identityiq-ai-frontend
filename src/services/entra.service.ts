
import api from "../api/axios";

// Entra integration types
export interface EntraIntegrationInput {
  integrationName: string;
  tenantId: string;
  clientId: string;
  clientSecret: string;
}

export interface EntraIntegration {
  id: string;
  organizationId: string;
  provider: "azure";
  accountName: string;
  tenantId: string;
  clientId: string;
  keyVaultSecretName: string;
  status: string;
  credentialStatus: string;
  createdAt: string;
  updatedAt: string;
}

// Test Entra connection
export async function testEntraConnection(
  input: EntraIntegrationInput
) {
  const response = await api.post(
    "/api/integrations/entra/test-connection",
    input
  );

  return response.data;
}

// Save Entra integration
export async function saveEntraIntegration(
  input: EntraIntegrationInput
) {
  const response = await api.post(
    "/api/integrations/entra",
    input
  );

  return response.data;
}

// Get saved Entra integrations
export async function getEntraIntegrations() {
  const response = await api.get(
    "/api/integrations/entra"
  );

  return response.data;
}

// Get Entra users from Cosmos DB
export async function getEntraUsers() {
  const response = await api.get(
    "/api/discovery/entra/users"
  );

  return response.data;
}

// Get Entra groups from Cosmos DB
export async function getEntraGroups() {
  const response = await api.get(
    "/api/discovery/entra/groups"
  );

  return response.data;
}

// Get Entra collection history
export async function getEntraCollectionHistory() {
  const response = await api.get(
    "/api/discovery/entra/collection-history"
  );

  return response.data;
}

// Trigger discovery using selected integration
export async function collectEntraData(
  integrationId: string
) {
  if (!integrationId?.trim()) {
    throw new Error("Entra integration ID is required.");
  }

  const response = await api.post(
    "/api/discovery/entra/collect",
    {
      integrationId
    }
  );

  return response.data;
}

// Get group members using selected integration
export async function getEntraGroupMembers(
  groupId: string,
  integrationId: string
) {
  const response = await api.get(
    `/api/discovery/entra/groups/${encodeURIComponent(groupId)}/members`,
    {
      params: {
        integrationId
      }
    }
  );

  return response.data;
}
