
import { useCallback, useEffect, useState } from "react";

import {
  getEntraUsers,
  getEntraGroups,
  collectEntraData,
} from "../../services/entra.service";

import type {
  IdentityInventory,
  IdentityRecord,
} from "../../types/identity.types";

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

function extractRecords(payload: unknown): IdentityRecord[] {
  if (Array.isArray(payload)) {
    return payload as IdentityRecord[];
  }

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    Array.isArray(payload.data)
  ) {
    return payload.data as IdentityRecord[];
  }

  return [];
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

export function useEntraInventory(integrationId: string) {
  const [inventory, setInventory] = useState<IdentityInventory>({
    users: [],
    groups: [],
  });

  const [loading, setLoading] = useState(true);
  const [discovering, setDiscovering] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load users and groups for the selected integration.
  const loadInventory = useCallback(async () => {
    if (!integrationId) {
      setInventory({
        users: [],
        groups: [],
      });
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [usersResponse, groupsResponse] = await Promise.all([
        getEntraUsers(),
        getEntraGroups(),
      ]);

      setInventory({
        users: extractRecords(usersResponse),
        groups: extractRecords(groupsResponse),
      });
    } catch (err: unknown) {
      console.error("Identity inventory API error:", err);

      setError(
        getErrorMessage(
          err,
          "Unable to load identity inventory."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [integrationId]);

  // Reload inventory whenever the selected integration changes.
  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  // Run discovery for the selected Entra integration.
  const runDiscovery = useCallback(async () => {
    if (!integrationId) {
      setError("Please select a Microsoft Entra integration first.");
      return;
    }

    try {
      setDiscovering(true);
      setError("");
      setSuccessMessage("");

      await collectEntraData(integrationId);

      await loadInventory();

      setSuccessMessage(
        "Microsoft Entra discovery completed successfully."
      );
    } catch (err: unknown) {
      console.error("Entra discovery error:", err);

      setError(
        getErrorMessage(
          err,
          "Discovery failed. Please try again."
        )
      );
    } finally {
      setDiscovering(false);
    }
  }, [integrationId, loadInventory]);

  return {
    inventory,
    loading,
    discovering,
    error,
    successMessage,
    loadInventory,
    runDiscovery,
  };
}
