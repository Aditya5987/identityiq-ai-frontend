
import { useState } from "react";
import { RefreshCw, Users, UserRound, X } from "lucide-react";

import UsersTable from "./UsersTable";
import GroupsTable from "./GroupsTable";

import { getEntraGroupMembers } from "../../services/entra.service";

import type {
  IdentityInventory,
  IdentityRecord,
} from "../../types/identity.types";

interface IdentityInventoryPageProps {
  inventory: IdentityInventory;
  loading: boolean;
  integrationId: string;
  onRefresh: () => Promise<void>;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

function extractMembers(payload: unknown): IdentityRecord[] {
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

export default function IdentityInventoryPage({
  inventory,
  loading,
  integrationId,
  onRefresh,
}: IdentityInventoryPageProps) {
  const [activeTab, setActiveTab] = useState<"users" | "groups">("users");
  const [search, setSearch] = useState("");

  const [selectedGroup, setSelectedGroup] =
    useState<IdentityRecord | null>(null);

  const [members, setMembers] = useState<IdentityRecord[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState("");

  const [refreshing, setRefreshing] = useState(false);

  // Refresh inventory.
  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  // Retrieve members using the selected Entra integration.
  const handleViewMembers = async (group: IdentityRecord) => {
    if (!integrationId) {
      setSelectedGroup(group);
      setMembers([]);
      setMembersError(
        "Please select a Microsoft Entra integration first."
      );
      return;
    }

    if (!group.sourceObjectId) {
      setSelectedGroup(group);
      setMembers([]);
      setMembersError(
        "The group does not have a source object ID."
      );
      return;
    }

    try {
      setSelectedGroup(group);
      setMembers([]);
      setMembersError("");
      setMembersLoading(true);

      const response = await getEntraGroupMembers(
        group.sourceObjectId,
        integrationId
      );

      setMembers(extractMembers(response));
    } catch (error: unknown) {
      console.error("Group members API error:", error);

      setMembersError(
        getErrorMessage(
          error,
          "Unable to load group members."
        )
      );
    } finally {
      setMembersLoading(false);
    }
  };

  // Close group members panel.
  const closeMembers = () => {
    setSelectedGroup(null);
    setMembers([]);
    setMembersError("");
  };

  return (
    <section className="dashboard">
      <div className="page-heading">
        <div>
          <p className="eyebrow">IDENTITY GOVERNANCE</p>
          <h1>Identity Inventory</h1>
          <p className="subtitle">
            View and manage identities discovered from Microsoft Entra ID.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={handleRefresh}
          disabled={refreshing || loading || !integrationId}
        >
          <RefreshCw size={16} />
          {refreshing ? "Refreshing..." : "Refresh Inventory"}
        </button>
      </div>

      {!integrationId && (
        <div className="inventory-message">
          Please select a Microsoft Entra integration to view its inventory.
        </div>
      )}

      <div className="stats-grid identity-stats">
        <div className="stat-card">
          <div className="stat-top">
            <span>Total Users</span>
            <UserRound size={20} />
          </div>

          <h2>{loading ? "--" : inventory.users.length}</h2>
          <p>Discovered user accounts</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Groups</span>
            <Users size={20} />
          </div>

          <h2>{loading ? "--" : inventory.groups.length}</h2>
          <p>Discovered security groups</p>
        </div>
      </div>

      <section className="panel inventory-panel">
        <div className="inventory-toolbar">
          <div className="inventory-tabs">
            <button
              className={`inventory-tab ${
                activeTab === "users" ? "active" : ""
              }`}
              onClick={() => {
                setActiveTab("users");
                setSearch("");
              }}
            >
              <UserRound size={16} />
              Users ({inventory.users.length})
            </button>

            <button
              className={`inventory-tab ${
                activeTab === "groups" ? "active" : ""
              }`}
              onClick={() => {
                setActiveTab("groups");
                setSearch("");
              }}
            >
              <Users size={16} />
              Groups ({inventory.groups.length})
            </button>
          </div>

          <div className="inventory-search">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                activeTab === "users"
                  ? "Search users..."
                  : "Search groups..."
              }
            />
          </div>
        </div>

        {activeTab === "users" ? (
          <UsersTable
            users={inventory.users}
            loading={loading}
            search={search}
          />
        ) : (
          <GroupsTable
            groups={inventory.groups}
            loading={loading}
            search={search}
            onViewMembers={handleViewMembers}
          />
        )}
      </section>

      {selectedGroup && (
        <section className="panel members-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">GROUP DETAILS</p>

              <h3>
                {selectedGroup.displayName ||
                  selectedGroup.name ||
                  "Group Members"}
              </h3>

              <p>Members retrieved from Microsoft Entra ID</p>
            </div>

            <button
              className="icon-button"
              onClick={closeMembers}
              aria-label="Close group members"
            >
              <X size={19} />
            </button>
          </div>

          {membersLoading && (
            <div className="inventory-message">
              Loading group members...
            </div>
          )}

          {membersError && (
            <div className="error-message" role="alert">
              {membersError}
            </div>
          )}

          {!membersLoading && !membersError && (
            <>
              <p className="members-count">
                {members.length} members
              </p>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email / Username</th>
                      <th>Provider</th>
                    </tr>
                  </thead>

                  <tbody>
                    {members.map((member, index) => (
                      <tr
                        key={
                          member.id ||
                          member.sourceObjectId ||
                          member.userPrincipalName ||
                          index
                        }
                      >
                        <td className="finding-title">
                          {member.displayName ||
                            member.name ||
                            "Unnamed member"}
                        </td>

                        <td>
                          {member.userPrincipalName || "—"}
                        </td>

                        <td>Microsoft Entra ID</td>
                      </tr>
                    ))}

                    {members.length === 0 && (
                      <tr>
                        <td colSpan={3}>No members found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}
    </section>
  );
}
