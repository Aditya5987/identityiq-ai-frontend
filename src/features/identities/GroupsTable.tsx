

import { Users } from "lucide-react";
import type { IdentityRecord } from "../../types/identity.types";

interface GroupsTableProps {
  groups: IdentityRecord[];
  loading: boolean;
  search: string;
  onViewMembers: (group: IdentityRecord) => void;
}

export default function GroupsTable({
  groups,
  loading,
  search,
  onViewMembers,
}: GroupsTableProps) {
  const filteredGroups = groups.filter((group) => {
    const searchText = search.toLowerCase();

    return (group.displayName || group.name || "")
      .toLowerCase()
      .includes(searchText);
  });

  if (loading) {
    return <div className="inventory-message">Loading groups...</div>;
  }

  if (filteredGroups.length === 0) {
    return <div className="inventory-message">No groups found.</div>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Group Name</th>
            <th>Provider</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredGroups.map((group) => (
            <tr key={group.id || group.sourceObjectId}>
              <td className="finding-title">
                {group.displayName || group.name || "Unnamed group"}
              </td>

              <td>Microsoft Entra ID</td>

              <td>
                <span
                  className={`inventory-status ${
                    group.isActive ? "active" : "inactive"
                  }`}
                >
                  {group.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td>
                <button
                  className="text-button"
                  disabled={!group.sourceObjectId}
                  onClick={() => onViewMembers(group)}
                >
                  <Users size={15} />
                  View members
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
